import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const dir = mkdtempSync(join(tmpdir(), 'patzer-settings-'));
process.env.DB_PATH = join(dir, 'settings.db');

type DbModule = typeof import('../src/db.js');
type Router = { request: (path: string, init?: RequestInit) => Response | Promise<Response> };

let db: DbModule['db'];
let settingsRouter: Router;
let userCookie: string;

beforeAll(async () => {
  ({ db } = await import('../src/db.js'));
  settingsRouter = (await import('../src/routes/settings.js')).default;
  const { createSession, SESSION_COOKIE_NAME } = await import('../src/auth/sessions.js');
  db.prepare(`INSERT INTO users (id, username, password_hash, role) VALUES (1, 'tester', 'x', 'user')`).run();
  db.prepare(`INSERT INTO profiles (user_id, display_name) VALUES (1, 'Tester')`).run();
  userCookie = `${SESSION_COOKIE_NAME}=${encodeURIComponent(createSession(1))}`;
});

afterAll(() => {
  rmSync(dir, { recursive: true, force: true });
});

describe('/api/settings/profile - layout settings', () => {
  it('returns default patzer board_layout for a fresh profile', async () => {
    const res = await settingsRouter.request('/profile', {
      headers: { Cookie: userCookie },
    });
    expect(res.status).toBe(200);
    const body = (await res.json()) as { profile: { board_layout: string } };
    expect(body.profile.board_layout).toBe('patzer');
  });

  it('updates board_layout to chesscom', async () => {
    const res = await settingsRouter.request('/profile', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Cookie: userCookie },
      body: JSON.stringify({ board_layout: 'chesscom' }),
    });
    expect(res.status).toBe(200);
    const body = (await res.json()) as { profile: { board_layout: string } };
    expect(body.profile.board_layout).toBe('chesscom');

    // Verify persisted directly in the DB
    const row = db.prepare(`SELECT board_layout FROM profiles WHERE user_id = 1`).get() as { board_layout: string };
    expect(row.board_layout).toBe('chesscom');
  });

  it('updates board_layout to lichess', async () => {
    const res = await settingsRouter.request('/profile', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Cookie: userCookie },
      body: JSON.stringify({ board_layout: 'lichess' }),
    });
    expect(res.status).toBe(200);
    const body = (await res.json()) as { profile: { board_layout: string } };
    expect(body.profile.board_layout).toBe('lichess');

    const row = db.prepare(`SELECT board_layout FROM profiles WHERE user_id = 1`).get() as { board_layout: string };
    expect(row.board_layout).toBe('lichess');
  });

  it('updates board_layout back to patzer', async () => {
    const res = await settingsRouter.request('/profile', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Cookie: userCookie },
      body: JSON.stringify({ board_layout: 'patzer' }),
    });
    expect(res.status).toBe(200);
    const body = (await res.json()) as { profile: { board_layout: string } };
    expect(body.profile.board_layout).toBe('patzer');
  });

  it('rejects unknown layout values with 400', async () => {
    const res = await settingsRouter.request('/profile', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Cookie: userCookie },
      body: JSON.stringify({ board_layout: 'random-layout' }),
    });
    expect(res.status).toBe(400);
    const body = (await res.json()) as { error: string };
    expect(body.error).toBe('invalid_input');
  });
});
