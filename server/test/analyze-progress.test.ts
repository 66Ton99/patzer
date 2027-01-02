import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Chess } from 'chess.js';
import type { EngineMultiEval, SearchWatch } from '../src/chess/stockfish.js';

const dir = mkdtempSync(join(tmpdir(), 'patzer-analyze-progress-'));
process.env.DB_PATH = join(dir, 'analyze-progress.db');

interface DeferredEval {
  fen: string;
  depth: number;
  watch: SearchWatch | undefined;
  resolve: (v: EngineMultiEval) => void;
  reject: (err: Error) => void;
}

const pendingEvals: DeferredEval[] = [];
const waiters: Array<() => void> = [];
let shouldFail = false;
// Every analysis run creates exactly one engine, so this counts runs.
let enginesCreated = 0;
// stop() on an engine answers its pending search at once, like Stockfish's
// `stop` — with a shallower result, marked by this depth.
const STOPPED_DEPTH = 3;
let stopsCalled = 0;

function makeEval(fen: string): EngineMultiEval {
  const first = new Chess(fen).moves({ verbose: true })[0]!;
  const uci = first.from + first.to + (first.promotion ?? '');
  return {
    cp: 20,
    mate: null,
    bestMoveUci: uci,
    pv: [uci],
    depth: 12,
    candidates: [{ cp: 20, mate: null, pv: [uci], multipv: 1 }],
  };
}

async function nextPendingEval(): Promise<DeferredEval> {
  if (pendingEvals.length === 0) {
    await new Promise<void>((resolve) => waiters.push(resolve));
  }
  return pendingEvals.shift()!;
}

// engineResources is the real scaling math the route uses; only the engine
// factory is stood in for.
vi.mock('../src/chess/engine.js', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../src/chess/engine.js')>()),
  createAnalysisEngine: () => {
    enginesCreated++;
    let current: DeferredEval | null = null;
    return {
      kind: 'local',
      start: async () => {},
      setOption: async () => {},
      newGame: async () => {},
      quit: async () => {},
      stop: () => {
        stopsCalled++;
        if (!current) return;
        const i = pendingEvals.indexOf(current);
        if (i >= 0) pendingEvals.splice(i, 1);
        current.resolve({ ...makeEval(current.fen), depth: STOPPED_DEPTH });
      },
      evaluateMulti: (fen: string, depth: number, _n: number, watch?: SearchWatch) => {
        if (shouldFail) return Promise.reject(new Error('engine_crashed'));
        return new Promise<EngineMultiEval>((resolve, reject) => {
          const ev: DeferredEval = {
            fen, depth, watch,
            resolve: (v) => { current = null; resolve(v); },
            reject: (e) => { current = null; reject(e); },
          };
          current = ev;
          pendingEvals.push(ev);
          const notify = waiters.shift();
          if (notify) notify();
        });
      },
    };
  },
}));

// The Chess.com sync's network fetch, stood in for by a row insert — the same
// row the real importer writes for one finished game.
vi.mock('../src/chess/chesscomImport.js', () => ({
  importChessComGames: async (userId: number) => {
    const { db: database } = await import('../src/db.js');
    const r = database.prepare(`
      INSERT INTO games (user_id, source, external_id, pgn, white, black, result, end_time, user_color, rated)
      VALUES (?, 'chesscom', 'https://www.chess.com/game/live/1', '1. e4 e5 2. Nf3 Nc6', 'dadplays', 'rival', 'win', '2026-12-05T10:00:00.000Z', 'white', 0)
      ON CONFLICT(user_id, source, external_id) DO NOTHING
    `).run(userId);
    return { imported: r.changes, total: 1 };
  },
}));

// The written review needs an LLM; not what these tests are about.
vi.mock('../src/autoReview.js', () => ({ kickAutoReview: () => {} }));

type DbModule = typeof import('../src/db.js');
type Router = { request: (path: string, init?: RequestInit) => Response | Promise<Response> };

let db: DbModule['db'];
let analyzeRouter: Router;
let user1Cookie: string;
let user2Cookie: string;
let gameId: number;

beforeAll(async () => {
  ({ db } = await import('../src/db.js'));
  analyzeRouter = (await import('../src/routes/analyze.js')).default;
  const { createSession, SESSION_COOKIE_NAME } = await import('../src/auth/sessions.js');
  db.prepare(`INSERT INTO users (id, username, password_hash, role) VALUES (1, 'dad', 'x', 'user'), (2, 'other', 'x', 'user')`).run();
  db.prepare(`INSERT INTO profiles (user_id, display_name) VALUES (1, 'Dad'), (2, 'Other')`).run();
  const res = db.prepare(`INSERT INTO games (user_id, source, pgn, user_color, result) VALUES (1, 'imported', '1. e4 e5 2. Nf3 Nc6', 'white', '1-0')`).run();
  gameId = Number(res.lastInsertRowid);
  user1Cookie = `${SESSION_COOKIE_NAME}=${encodeURIComponent(createSession(1))}`;
  user2Cookie = `${SESSION_COOKIE_NAME}=${encodeURIComponent(createSession(2))}`;
});

afterAll(() => {
  try { db.close(); } catch { /* ignore */ }
  rmSync(dir, { recursive: true, force: true });
});

beforeEach(() => {
  pendingEvals.length = 0;
  waiters.length = 0;
  shouldFail = false;
  db.prepare('DELETE FROM analyses WHERE game_id = ?').run(gameId);
});

async function getStatus(cookie?: string, query = '') {
  const headers: Record<string, string> = {};
  if (cookie) headers.Cookie = cookie;
  const res = await analyzeRouter.request(`/status${query}`, { method: 'GET', headers });
  return { status: res.status, json: (await res.json()) as Record<string, unknown> };
}

describe('GET /api/analyze/status', () => {
  it('requires authentication', async () => {
    const res = await getStatus(undefined);
    expect(res.status).toBe(401);
  });

  it('returns analyzing: false when idle', async () => {
    const res = await getStatus(user1Cookie);
    expect(res.status).toBe(200);
    expect(res.json).toEqual({ analyzing: false });
  });

  it('tracks live ply progress, isolates users/games, and clears on completion', async () => {
    const analyzePromise = analyzeRouter.request('/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: user1Cookie },
      body: JSON.stringify({ game_id: gameId, depth: 12 }),
    });

    const initialEval = await nextPendingEval();
    const atStart = await getStatus(user1Cookie, `?game_id=${gameId}`);
    expect(atStart.status).toBe(200);
    expect(atStart.json).toEqual({
      analyzing: true,
      game_id: gameId,
      done: 0,
      total: 4,
      percent: 0,
    });

    // Other user and other game_id must not see user1's in-flight progress
    expect((await getStatus(user2Cookie)).json).toEqual({ analyzing: false });
    expect((await getStatus(user1Cookie, `?game_id=${gameId + 99}`)).json).toEqual({ analyzing: false });

    initialEval.resolve(makeEval(initialEval.fen));

    for (let ply = 1; ply <= 4; ply++) {
      const plyEval = await nextPendingEval();
      plyEval.resolve(makeEval(plyEval.fen));
      await new Promise((r) => setTimeout(r, 0));

      const mid = await getStatus(user1Cookie, `?game_id=${gameId}`);
      if (ply < 4) {
        expect(mid.json).toEqual({
          analyzing: true,
          game_id: gameId,
          done: ply,
          total: 4,
          percent: Math.round((ply / 4) * 100),
        });
      } else {
        expect(mid.json).toEqual({ analyzing: false });
      }
    }

    const doneRes = await analyzePromise;
    expect(doneRes.status).toBe(200);
    expect((await getStatus(user1Cookie, `?game_id=${gameId}`)).json).toEqual({ analyzing: false });
  });

  it('clears progress state if analysis fails mid-flight', async () => {
    shouldFail = true;
    const res = await analyzeRouter.request('/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: user1Cookie },
      body: JSON.stringify({ game_id: gameId, depth: 12 }),
    });
    expect(res.status).toBe(500);
    expect((await getStatus(user1Cookie)).json).toEqual({ analyzing: false });
  });
});

describe('background analysis of an auto-imported Chess.com game', () => {
  it('lists the game before it is analyzed, reports the running analysis and lets Analyze join it', async () => {
    db.prepare(`UPDATE profiles SET chesscom_username = 'dadplays' WHERE user_id = 1`).run();
    const { syncOnce } = await import('../src/autoImport.js');
    const gamesRouter = (await import('../src/routes/games.js')).default as Router;
    const listGames = async () => {
      const res = await gamesRouter.request('/?limit=50', { headers: { Cookie: user1Cookie } });
      return ((await res.json()) as { games: Array<Record<string, unknown>> }).games;
    };
    const enginesBefore = enginesCreated;

    const sync = syncOnce();
    // The sync has imported the game and its analysis is waiting on the engine.
    const initialEval = await nextPendingEval();
    expect(enginesCreated).toBe(enginesBefore + 1);
    const { id: importedId } = db.prepare(`SELECT id FROM games WHERE source = 'chesscom'`).get() as { id: number };

    // Listed straight away, marked as being analyzed rather than hidden.
    expect((await listGames()).find((g) => g.id === importedId)).toMatchObject({
      analyzed: 0,
      analyzing: 1,
      analysis_percent: 0,
    });

    const detailRes = await gamesRouter.request(`/${importedId}`, { headers: { Cookie: user1Cookie } });
    const detail = (await detailRes.json()) as { analysis?: unknown; analysis_progress: unknown };
    expect(detail.analysis ?? null).toBeNull();
    expect(detail.analysis_progress).toEqual({ done: 0, total: 4, percent: 0 });

    expect((await getStatus(user1Cookie, `?game_id=${importedId}`)).json).toEqual({
      analyzing: true,
      game_id: importedId,
      done: 0,
      total: 4,
      percent: 0,
    });
    // Somebody else's game: nothing to see.
    expect((await getStatus(user2Cookie, `?game_id=${importedId}`)).json).toEqual({ analyzing: false });

    // Analyze clicked at the sync's own depth while the background run is
    // going: it joins that run.
    const joined = analyzeRouter.request('/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: user1Cookie },
      body: JSON.stringify({ game_id: importedId, depth: 14 }),
    });
    await new Promise((r) => setTimeout(r, 0));
    expect(enginesCreated).toBe(enginesBefore + 1);

    initialEval.resolve(makeEval(initialEval.fen));
    for (let ply = 1; ply <= 4; ply++) {
      const plyEval = await nextPendingEval();
      plyEval.resolve(makeEval(plyEval.fen));
      await new Promise((r) => setTimeout(r, 0));
      if (ply < 4) {
        expect((await listGames()).find((g) => g.id === importedId)).toMatchObject({
          analyzing: 1,
          analysis_percent: Math.round((ply / 4) * 100),
        });
      }
    }

    const joinedRes = await joined;
    expect(joinedRes.status).toBe(200);
    const body = (await joinedRes.json()) as { analysis: { moves: unknown[] } };
    expect(body.analysis.moves).toHaveLength(4);
    await sync;
    expect(enginesCreated).toBe(enginesBefore + 1);

    expect((await getStatus(user1Cookie, `?game_id=${importedId}`)).json).toEqual({ analyzing: false });
    expect((await listGames()).find((g) => g.id === importedId)).toMatchObject({
      analyzed: 1,
      analyzing: 0,
      analysis_percent: null,
    });

    db.prepare('DELETE FROM games WHERE id = ?').run(importedId);
    db.prepare(`UPDATE profiles SET chesscom_username = NULL WHERE user_id = 1`).run();
  });

  it('waits out a shallower background run, then analyzes at the depth it was asked for', async () => {
    db.prepare(`UPDATE profiles SET chesscom_username = 'dadplays' WHERE user_id = 1`).run();
    const { syncOnce } = await import('../src/autoImport.js');
    const enginesBefore = enginesCreated;

    // The sync analyzes the imported game at depth 14; its first eval is waiting.
    const sync = syncOnce();
    const backgroundInitial = await nextPendingEval();
    expect(enginesCreated).toBe(enginesBefore + 1);
    const { id: importedId } = db.prepare(`SELECT id FROM games WHERE source = 'chesscom'`).get() as { id: number };

    // Analyze at depth 16 meanwhile: it must not take the depth-14 result, and
    // it must not start a second engine while the depth-14 run is going.
    const deeper = analyzeRouter.request('/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: user1Cookie },
      body: JSON.stringify({ game_id: importedId, depth: 16 }),
    });
    await new Promise((r) => setTimeout(r, 0));
    expect(enginesCreated).toBe(enginesBefore + 1);

    // Finish the depth-14 run (initial position + 4 plies).
    backgroundInitial.resolve(makeEval(backgroundInitial.fen));
    for (let ply = 1; ply <= 4; ply++) {
      const plyEval = await nextPendingEval();
      plyEval.resolve(makeEval(plyEval.fen));
      await new Promise((r) => setTimeout(r, 0));
    }
    await sync;

    // Then the request's own depth-16 run starts on a new engine.
    const deepInitial = await nextPendingEval();
    expect(enginesCreated).toBe(enginesBefore + 2);
    deepInitial.resolve(makeEval(deepInitial.fen));
    for (let ply = 1; ply <= 4; ply++) {
      const plyEval = await nextPendingEval();
      plyEval.resolve(makeEval(plyEval.fen));
      await new Promise((r) => setTimeout(r, 0));
    }

    const res = await deeper;
    expect(res.status).toBe(200);
    expect(db.prepare('SELECT depth FROM analyses WHERE game_id = ?').get(importedId)).toEqual({ depth: 16 });

    db.prepare('DELETE FROM games WHERE id = ?').run(importedId);
    db.prepare(`UPDATE profiles SET chesscom_username = NULL WHERE user_id = 1`).run();
  });
});

describe('POST /api/analyze/position — depth beyond the slider', () => {
  // The Lab's engine panel has a custom-depth field for anything above 22.
  const STUDY = '8/3p4/1p6/pk1P4/Rr6/p3K3/PN1P4/8 w - - 0 1';
  const askPosition = (depth: number, init: RequestInit = {}) => analyzeRouter.request('/position', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: user1Cookie },
    body: JSON.stringify({ fen: STUDY, depth, lines: 1 }),
    ...init,
  });
  const depthOf = async (res: Response) => ((await res.json()) as { depth: number }).depth;

  beforeEach(() => { stopsCalled = 0; });

  it('searches past 22 without the idle deadline; up to 22 keeps it', async () => {
    const deep = askPosition(999999);
    const deepEval = await nextPendingEval();
    expect(deepEval.depth).toBe(999999);
    expect(deepEval.watch).toEqual({ idle: false });
    deepEval.resolve({ ...makeEval(deepEval.fen), depth: 52 });
    const deepRes = await deep;
    expect(deepRes.status).toBe(200);
    // The depth it got to, not the one asked for.
    expect(await depthOf(deepRes)).toBe(52);

    const usual = askPosition(22);
    const usualEval = await nextPendingEval();
    expect(usualEval.watch).toEqual({ idle: true });
    usualEval.resolve(makeEval(usualEval.fen));
    expect((await usual).status).toBe(200);
  });

  it('a new request stops a deep search in flight, which answers with what it has', async () => {
    const deep = askPosition(999999);
    await nextPendingEval();

    const next = askPosition(16);
    // The deep one is stopped and answers first, at the depth it reached.
    const deepRes = await deep;
    expect(stopsCalled).toBe(1);
    expect(deepRes.status).toBe(200);
    expect(await depthOf(deepRes)).toBe(STOPPED_DEPTH);

    // Then the new request gets the engine, instead of a 429.
    const nextEval = await nextPendingEval();
    expect(nextEval.depth).toBe(16);
    nextEval.resolve(makeEval(nextEval.fen));
    expect((await next).status).toBe(200);
  });

  it('a usual search in flight still turns a second request away', async () => {
    const first = askPosition(18);
    const firstEval = await nextPendingEval();
    const second = await askPosition(18);
    expect(second.status).toBe(429);
    expect(stopsCalled).toBe(0);
    firstEval.resolve(makeEval(firstEval.fen));
    expect((await first).status).toBe(200);
  });

  it('stops the search when the client goes away, freeing the engine', async () => {
    const client = new AbortController();
    const deep = Promise.resolve(askPosition(999999, { signal: client.signal })).catch(() => null);
    await nextPendingEval();
    client.abort();
    await deep;
    expect(stopsCalled).toBe(1);

    const next = askPosition(16);
    const nextEval = await nextPendingEval();
    nextEval.resolve(makeEval(nextEval.fen));
    expect((await next).status).toBe(200);
  });
});

describe('POST /api/analyze — depth beyond the slider', () => {
  // The slider tops out at 22, but the route takes any depth: the UI offers a
  // custom field for depths above it, with no upper limit.
  it('accepts a depth above 22 and records it', async () => {
    const promise = analyzeRouter.request('/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: user1Cookie },
      body: JSON.stringify({ game_id: gameId, depth: 30 }),
    });

    const initial = await nextPendingEval();
    initial.resolve(makeEval(initial.fen));
    for (let ply = 1; ply <= 4; ply++) {
      const plyEval = await nextPendingEval();
      plyEval.resolve(makeEval(plyEval.fen));
      await new Promise((r) => setTimeout(r, 0));
    }

    const res = await promise;
    expect(res.status).toBe(200);
    const body = (await res.json()) as { analysis: { depth: number } };
    expect(body.analysis.depth).toBe(30);
    expect(db.prepare('SELECT depth FROM analyses WHERE game_id = ?').get(gameId)).toEqual({ depth: 30 });
  });

  it('still rejects a depth below the minimum', async () => {
    const res = await analyzeRouter.request('/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: user1Cookie },
      body: JSON.stringify({ game_id: gameId, depth: 7 }),
    });
    expect(res.status).toBe(400);
    const body = (await res.json()) as { error: string };
    expect(body.error).toBe('invalid_input');
  });
});
