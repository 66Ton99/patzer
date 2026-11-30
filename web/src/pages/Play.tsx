import type React from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useDragControls, useReducedMotion } from 'framer-motion';
import { Chess } from 'chess.js';
import {
  PlayLayoutTemplate,
  type Move,
  type Position,
  type Premove,
} from '../templates/PlayLayoutTemplate';
import {
  PlaySetupTemplate,
  PlayConnectingTemplate,
} from '../templates/PlaySetupTemplate';
import { useAuth } from '../state/auth';
import { useLobby, useLobbyRefresh } from '../state/lobby';
import { api } from '../api';
import { ReconnectingSocket, type SocketLike } from '../lib/reconnectingSocket';
import { soundForMove, inferMoveFlagsFromSan, playSound } from '../lib/sounds';
import type { Difficulty, Classification } from '../types';
import { parseFromPosition } from '../lib/fromPosition';

export const DIFFICULTIES: Difficulty[] = ['kid', 'beginner', 'easy', 'medium', 'hard', 'master', 'stockfish'];
export const TIME_CONTROLS = ['untimed', 'bullet', 'blitz', 'rapid', 'classical'] as const;

const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

// Generous, but not unbounded: past this the queue is fantasy rather than a
// plan, and every queued move multiplies the chance the whole thing is
// discarded when the opponent does something unexpected.
const MAX_PREMOVES = 6;
// Resign takes two taps: the first arms the button for this long, the second resigns.
const RESIGN_CONFIRM_MS = 3000;

/** Hand the turn back to us without a move, so the next premove can be picked
 *  from the same side. En passant can't survive a pass, so it's cleared. */
function passTurn(fen: string): string {
  const parts = fen.split(' ');
  if (parts.length < 4) return fen;
  parts[1] = parts[1] === 'w' ? 'b' : 'w';
  parts[3] = '-';
  return parts.join(' ');
}

/** The position as it would be with every queued move played, always with
 *  `me` to move so the board offers our own pieces. Premoving means acting on
 *  the opponent's clock, so the first thing it does is pass their turn: we are
 *  deliberately planning as if they had done nothing. Stops early if a queued
 *  move stopped being playable — the caller then simply can't queue more. */
function applyPremoves(baseFen: string, list: Premove[], me: 'white' | 'black'): string {
  let fen = baseFen;
  if ((fen.split(' ')[1] === 'w' ? 'white' : 'black') !== me) {
    const passed = passTurn(fen);
    try { new Chess(passed); fen = passed; } catch { return fen; }
  }
  for (const p of list) {
    try {
      const c = new Chess(fen);
      const m = c.move({ from: p.from, to: p.to, promotion: p.uci.slice(4) || undefined });
      if (!m) return fen;
      fen = passTurn(c.fen());
      // A premove that gives check leaves an illegal "and now it's my turn
      // again" position; chess.js rejects it, which ends the queue here.
      new Chess(fen);
    } catch {
      return fen;
    }
  }
  return fen;
}

/** Is this queued move still playable in the position that actually arrived? */
function isLegalIn(fen: string, p: Premove): boolean {
  try {
    const c = new Chess(fen);
    return !!c.move({ from: p.from, to: p.to, promotion: p.uci.slice(4) || undefined });
  } catch {
    return false;
  }
}

interface ServerMsg {
  type: string;
  fen?: string;
  san?: string;
  uci?: string;
  by?: 'user' | 'engine' | 'opponent' | 'white' | 'black';
  // pvp offers
  draw_offer?: 'white' | 'black' | null;
  takeback_request?: 'white' | 'black' | null;
  whiteTimeMs?: number;
  blackTimeMs?: number;
  result?: '1-0' | '0-1' | '1/2-1/2';
  reason?: string;
  game_id?: number;
  best_uci?: string;
  message?: string;
  ply?: number;
  classification?: Classification;
  cp_loss?: number;
  best_san?: string;
  // pvp_hello fields
  your_color?: 'white' | 'black';
  opponent?: { user_id: number; display_name: string; online: boolean };
  you?: { user_id: number; display_name: string };
  time_control?: string;
  history?: string[];
  /** Bot game from a position: the FEN it started from. */
  start_fen?: string | null;
  turn?: 'w' | 'b';
  // preview_result fields
  ok?: boolean;
  eval_after_cp?: number;
  // opponent_status
  online?: boolean;
}

interface ResumableBot {
  difficulty: Difficulty;
  user_color: 'white' | 'black';
  time_control: string;
  ply: number;
  updated_at: string;
}
interface ResumablePvp {
  game_id: number;
  opponent: string;
  user_color: 'white' | 'black';
  time_control: string;
  ply: number;
  updated_at: string;
}
interface LiveGames { bot: ResumableBot | null; pvp: ResumablePvp[] }

interface GameResult { result: string; reason: string; gameId?: number }

interface BlunderPreview { uci: string; classification: Classification; cp_loss: number; best_uci: string | null; best_san: string | null; eval_after_cp: number }

export default function Play() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const nav = useNavigate();
  const [params] = useSearchParams();
  const pvpGameId = Number(params.get('game') ?? 0) || null;
  const fromPos = useMemo(() => parseFromPosition(params.get('fen'), params.get('moves'), params.get('color')), [params]);

  const [phase, setPhase] = useState<'setup' | 'playing' | 'over'>('setup');
  const [setupTab, setSetupTab] = useState<'bot' | 'friend'>('bot');

  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [color, setColor] = useState<'white' | 'black' | 'random'>('white');
  // From a position the link suggests your colour; you can still switch it.
  const [fromColor, setFromColor] = useState<'white' | 'black'>('white');
  useEffect(() => { if (fromPos) setFromColor(fromPos.color); }, [fromPos]);
  const [tc, setTc] = useState<typeof TIME_CONTROLS[number]>('untimed');

  const [fen, setFen] = useState(START_FEN);
  const [moves, setMoves] = useState<Move[]>([]);
  // Per-ply positions, used both for the last-move highlight and the rewind UI.
  const [positions, setPositions] = useState<Position[]>([{ fen: START_FEN }]);
  // null = at the live position; otherwise an index into `positions` (read-only browse mode).
  const [browseIndex, setBrowseIndex] = useState<number | null>(null);
  const [userColor, setUserColor] = useState<'white' | 'black'>('white');
  // Board flip + the phone-only moves sheet (see the sticky bottom bar).
  const [flipped, setFlipped] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  // True between the first and second tap on Resign, so one stray tap can't end the game.
  const [resignArmed, setResignArmed] = useState(false);
  const reduceMotion = useReducedMotion();
  const sheetDragControls = useDragControls();
  const movesTouchStartY = useRef<number | null>(null);
  // PvP negotiation state: who has a standing offer, from my point of view.
  type Offer = 'me' | 'them' | null;
  const [drawOffer, setDrawOffer] = useState<Offer>(null);
  const [takeback, setTakeback] = useState<Offer>(null);
  const [rematch, setRematch] = useState<Offer>(null);
  const [rematchDeclined, setRematchDeclined] = useState(false);
  const userColorRef = useRef<'white' | 'black'>('white');
  useEffect(() => { userColorRef.current = userColor; }, [userColor]);
  const orientation: 'white' | 'black' = flipped ? (userColor === 'white' ? 'black' : 'white') : userColor;
  const [whiteMs, setWhiteMs] = useState(0);
  const [blackMs, setBlackMs] = useState(0);
  const [result, setResult] = useState<GameResult | null>(null);
  const [coachConfigured, setCoachConfigured] = useState(false);
  const [hint, setHint] = useState<{ from: string; to: string } | null>(null);
  const [hintLoading, setHintLoading] = useState(false);
  const [opponent, setOpponent] = useState<{ display_name: string; online: boolean } | null>(null);
  const [blunder, setBlunder] = useState<BlunderPreview | null>(null);
  const [previewing, setPreviewing] = useState(false);
  const [gameOverDismissed, setGameOverDismissed] = useState(false);
  const [lastClassifiedMove, setLastClassifiedMove] = useState<{ ply: number; san: string; uci: string; classification: Classification; cp_loss: number; best_san: string | null; fen_before: string } | null>(null);
  const [boardArrows, setBoardArrows] = useState<{ orig: string; dest: string; brush: string }[]>([]);
  // Queued premoves, in the order they'll be played. chessground has its own
  // premove but it holds exactly one, so the queue is ours: the board shows the
  // position as if every queued move had been played, with an arrow per move,
  // and each one is validated against reality the moment the opponent moves.
  const [premoves, setPremoves] = useState<Premove[]>([]);
  // handleMessage is installed on the socket once, so it closes over the first
  // render's state. Anything it touches has to come from a ref.
  const premovesRef = useRef<Premove[]>([]);
  premovesRef.current = premoves;
  const [boardKey, setBoardKey] = useState(0);
  const forceBoardSync = () => setBoardKey((k) => k + 1);
  // The move we just played, shown on the board before the server confirms
  // it. Without it the board's position stayed the pre-move one for a round
  // trip, and the next drag (a premove, in bullet) was offered from a
  // position where it was still our turn.
  const [pending, setPending] = useState<{ fen: string; from: string; to: string } | null>(null);
  // uci of our move whose sound already played on the drop; its echo stays quiet.
  const soundedRef = useRef<string | null>(null);

  const tickRef = useRef<number | null>(null);
  const fenBeforeMoveRef = useRef<string>(fen);

  // Connection state. `connected` drives the UI; `connectedRef` is read from
  // the clock tick, which outlives the render it was created in.
  const [connected, setConnected] = useState(true);
  const connectedRef = useRef(true);
  const [live, setLive] = useState<LiveGames | null>(null);
  const resultRef = useRef<GameResult | null>(null);
  const socketRef = useRef<ReconnectingSocket | null>(null);
  function socket(): ReconnectingSocket {
    if (!socketRef.current) {
      socketRef.current = new ReconnectingSocket({
        open: (url) => new WebSocket(url) as unknown as SocketLike,
        // Via refs, so a message arriving after a reconnect never lands in the
        // closure from the render that happened to open the socket.
        onMessage: (ev) => handleMessageRef.current(ev),
        onStatusChange: (up) => { setConnected(up); connectedRef.current = up; },
      });
    }
    return socketRef.current;
  }

  useEffect(() => {
    api.get<{ configured: boolean }>('/api/coach/status')
      .then((s) => setCoachConfigured(s.configured))
      .catch(() => setCoachConfigured(false));
  }, []);

  // Once a bot game is over and saved there is nothing left to hold a socket
  // open for — and the server has already deleted the snapshot, so a
  // reconnect would only find nothing. Not before it's saved, though: closing
  // on the result alone dropped the `game_saved` that used to follow
  // `game_over`, and the card spun on "Saving game…" forever. A PvP socket
  // stays up: rematch is negotiated over it.
  useEffect(() => {
    resultRef.current = result;
    if (result?.gameId && !pvpGameId) socketRef.current?.disconnect();
  }, [result, pvpGameId]);

  // What can I walk back into? Asked on the setup screen, and again whenever we
  // land back on it, so finishing a game doesn't leave a stale "resume" card.
  useEffect(() => {
    if (phase !== 'setup' || pvpGameId) return;
    let alive = true;
    api.get<LiveGames>('/api/games/live')
      .then((l) => { if (alive) setLive(l); })
      .catch(() => { if (alive) setLive(null); });
    return () => { alive = false; };
  }, [phase, pvpGameId]);

  // A phone doesn't tell the page it went to sleep — it just stops running it,
  // and the socket is dead by the time you look again. These three events are
  // what actually fire on the way back, so each one gets an immediate retry
  // rather than waiting out the backoff.
  useEffect(() => {
    function wake() {
      if (document.visibilityState !== 'visible') return;
      socketRef.current?.wake();
    }
    document.addEventListener('visibilitychange', wake);
    window.addEventListener('online', wake);
    window.addEventListener('pageshow', wake);
    return () => {
      document.removeEventListener('visibilitychange', wake);
      window.removeEventListener('online', wake);
      window.removeEventListener('pageshow', wake);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Leaving the page must not leave a reconnect loop running behind it.
  useEffect(() => () => { socketRef.current?.disconnect(); }, []);

  // PvP: auto-connect when arriving with ?game=ID
  useEffect(() => {
    if (pvpGameId && phase === 'setup') connectPvp(pvpGameId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pvpGameId]);

  // Refresh users + challenges when entering friend tab
  useLobbyRefresh(setupTab === 'friend');

  const lobby = useLobby();
  const [friendColor, setFriendColor] = useState<'white' | 'black' | 'random'>('random');
  const [friendTc, setFriendTc] = useState<typeof TIME_CONTROLS[number]>('rapid');
  const [friendTarget, setFriendTarget] = useState<number | null>(null);
  const [challengeBusy, setChallengeBusy] = useState(false);

  const friendUsers = useMemo(() => {
    const onlineSet = lobby.online;
    return [...lobby.users].sort((a, b) => {
      const ao = onlineSet.has(a.id) ? 1 : 0;
      const bo = onlineSet.has(b.id) ? 1 : 0;
      if (ao !== bo) return bo - ao;
      return a.display_name.localeCompare(b.display_name);
    });
  }, [lobby.users, lobby.online]);

  async function sendChallenge() {
    if (!friendTarget) return;
    setChallengeBusy(true);
    try {
      await api.post('/api/challenges', { to_user_id: friendTarget, color: friendColor, time_control: friendTc });
      await lobby.refreshChallenges();
    } finally {
      setChallengeBusy(false);
    }
  }

  async function cancelChallenge(id: number) {
    await api.del(`/api/challenges/${id}`);
    await lobby.refreshChallenges();
  }

  async function acceptChallenge(id: number) {
    const r = await api.post<{ game_id: number }>(`/api/challenges/${id}/accept`);
    await lobby.refreshChallenges();
    connectPvp(r.game_id);
  }

  async function declineChallenge(id: number) {
    await api.post(`/api/challenges/${id}/decline`);
    await lobby.refreshChallenges();
  }

  // Local clock tick during play.
  //
  // Counts real elapsed time instead of assuming the interval fired on
  // schedule. A backgrounded tab throttles timers to once a second or stops
  // them altogether, so "subtract 100ms per tick" drifted badly on exactly the
  // phone case this release is about. The clock also freezes while the socket
  // is down: we have no idea what it's really doing until the server says so,
  // and a display that keeps counting a game you aren't connected to is a lie.
  useEffect(() => {
    if (phase !== 'playing' || tc === 'untimed') return;
    const turn = fen.split(' ')[1] === 'w' ? 'white' : 'black';
    let last = Date.now();
    const id = window.setInterval(() => {
      const now = Date.now();
      const dt = now - last;
      last = now;
      if (!connectedRef.current) return;
      if (turn === 'white') setWhiteMs((m) => Math.max(0, m - dt));
      else setBlackMs((m) => Math.max(0, m - dt));
    }, 100);
    tickRef.current = id;
    return () => { if (tickRef.current) clearInterval(tickRef.current); };
  }, [phase, fen, tc]);

  // Show suggested-move arrow when hint arrives
  useEffect(() => {
    setBoardArrows(hint ? [{ orig: hint.from, dest: hint.to, brush: 'green' }] : []);
  }, [hint]);

  // ---- CONNECTION ----
  //
  // The socket dies whenever a phone sleeps, the browser backgrounds the tab,
  // or the network blinks. Until v7.14.0 `onclose` was literally
  // `/* ignore */`: the game went on looking alive, the clock kept counting
  // down, and nothing you did reached the server ever again. Now the socket
  // reconnects, and the server keeps the game so there is something to
  // reconnect *to*.
  const wsUrl = (gameId: number | null) => {
    const proto = location.protocol === 'https:' ? 'wss' : 'ws';
    return gameId === null
      ? `${proto}://${location.host}/ws/play`
      : `${proto}://${location.host}/ws/play?game=${gameId}`;
  };

  function startBot() {
    const finalColor = fromPos ? fromColor : color === 'random' ? (Math.random() < 0.5 ? 'white' : 'black') : color;
    setUserColor(finalColor);
    userColorRef.current = finalColor;
    resetGameState();
    setPhase('playing');
    if (fromPos) {
      socket().connect(
        wsUrl(null),
        { type: 'new_game', difficulty, time_control: tc, fen: fromPos.fen, moves: fromPos.moves, color: fromColor },
        { type: 'resume' },
      );
      return;
    }
    // Opening means "new game"; every reconnection after it means "resume" —
    // otherwise coming back from a locked phone would wipe the game and deal a
    // fresh one, which is the bug with extra steps.
    socket().connect(
      wsUrl(null),
      { type: 'new_game', difficulty, color: finalColor, time_control: tc },
      { type: 'resume' },
    );
  }

  /** Walk back into the bot game the server kept for us. */
  function resumeBot(from: ResumableBot) {
    setUserColor(from.user_color);
    userColorRef.current = from.user_color;
    resetGameState();
    setPhase('playing');
    socket().connect(wsUrl(null), { type: 'resume' });
  }

  function connectPvp(gameId: number) {
    resetGameState();
    setPhase('playing');
    // PvP needs no opening message: the server hands the socket its whole
    // state in `pvp_hello`, on the first connection and on every one after.
    socket().connect(wsUrl(gameId), null);
  }

  async function discardBotGame() {
    try { await api.del('/api/games/live/bot'); } catch { /* ignore */ }
    setLive((l) => l ? { ...l, bot: null } : l);
  }

  function clearPremoves() {
    premovesRef.current = [];
    setPremoves([]);
  }

  function resetGameState() {
    resultRef.current = null;
    setFen(START_FEN);
    setMoves([]); setResult(null); setHint(null); setLastClassifiedMove(null);
    setOpponent(null); setBoardArrows([]);
    setPositions([{ fen: START_FEN }]);
    setBrowseIndex(null);
    setGameOverDismissed(false);
    setDrawOffer(null); setTakeback(null); setRematch(null); setRematchDeclined(false);
    setMoreOpen(false); setSheetOpen(false);
    setPending(null);
    clearPremoves();
  }

  /** Rebuild the per-ply position list + move list from a SAN history. Used
   *  on (re)connect and after an accepted takeback. */
  function loadHistory(history: string[] | undefined, startFen: string, from?: string | null) {
    if (history && history.length > 0) {
      // A game from a position replays from where it started.
      const replay = new Chess(from ?? undefined);
      const positionsFromHistory: Position[] = [{ fen: replay.fen() }];
      const movesFromHistory: Move[] = [];
      for (let i = 0; i < history.length; i++) {
        const san = history[i]!;
        const m = replay.move(san, { strict: false });
        if (!m) break;
        positionsFromHistory.push({ fen: replay.fen(), lastFrom: m.from, lastTo: m.to });
        movesFromHistory.push({ ply: i + 1, san: m.san, uci: m.from + m.to + (m.promotion ?? '') });
      }
      setPositions(positionsFromHistory);
      setMoves(movesFromHistory);
    } else {
      setPositions([{ fen: startFen }]);
      setMoves([]);
    }
    setBrowseIndex(null);
  }

  const mine = (by: string | undefined): Offer => (by ? (by === userColorRef.current ? 'me' : 'them') : null);

  function handleMessage(ev: MessageEvent) {
    const msg = JSON.parse(ev.data) as ServerMsg;
    switch (msg.type) {
      case 'game_started':
      case 'pvp_hello': {
        // A reconnect that lands on a game we already saw finish must not put
        // the result away and hand the board back — the server replays the
        // position either way, and a checkmate is still a checkmate.
        const alreadyOver = !!resultRef.current;
        setPhase(alreadyOver ? 'over' : 'playing');
        const startFen = msg.fen ?? START_FEN;
        setPending(null);
        if (msg.fen) setFen(msg.fen);
        if (msg.your_color) setUserColor(msg.your_color);
        if (msg.opponent) setOpponent({ display_name: msg.opponent.display_name, online: msg.opponent.online });
        if (msg.whiteTimeMs !== undefined) setWhiteMs(msg.whiteTimeMs);
        if (msg.blackTimeMs !== undefined) setBlackMs(msg.blackTimeMs);
        if (msg.time_control) setTc(msg.time_control as typeof TIME_CONTROLS[number]);
        if (msg.your_color) userColorRef.current = msg.your_color;
        // Rebuild the position list from the SAN history (PvP reconnect can land mid-game).
        loadHistory(msg.history, startFen, msg.start_fen);
        setDrawOffer(mine(msg.draw_offer ?? undefined));
        setTakeback(mine(msg.takeback_request ?? undefined));
        if (!alreadyOver) playSound('game_start');
        break;
      }
      // ---- PvP negotiation ----
      case 'draw_offered':
        setDrawOffer(mine(msg.by));
        if (msg.by !== userColorRef.current) playSound('game_start');
        break;
      case 'draw_declined':
        setDrawOffer(null);
        break;
      case 'takeback_requested':
        setTakeback(mine(msg.by));
        if (msg.by !== userColorRef.current) playSound('game_start');
        break;
      case 'takeback_declined':
        setTakeback(null);
        break;
      case 'takeback_applied': {
        setTakeback(null); setDrawOffer(null); clearPremoves(); setPending(null);
        if (msg.fen) setFen(msg.fen);
        loadHistory(msg.history, msg.fen ?? START_FEN);
        if (msg.whiteTimeMs !== undefined) setWhiteMs(msg.whiteTimeMs);
        if (msg.blackTimeMs !== undefined) setBlackMs(msg.blackTimeMs);
        setHint(null); setLastClassifiedMove(null); setBlunder(null); setPreviewing(false);
        forceBoardSync();
        break;
      }
      case 'rematch_offered':
        setRematch(mine(msg.by));
        setRematchDeclined(false);
        if (msg.by !== userColorRef.current) { setGameOverDismissed(false); playSound('game_start'); }
        break;
      case 'rematch_declined':
        setRematch(null);
        setRematchDeclined(true);
        break;
      case 'rematch_start':
        if (msg.game_id) {
          socketRef.current?.disconnect();
          setPhase('setup');
          resetGameState();
          nav(`/play?game=${msg.game_id}`);
        }
        break;
      case 'opponent_status':
        setOpponent((o) => o ? { ...o, online: !!msg.online } : o);
        break;
      case 'move_made': {
        setPending(null);
        if (msg.fen) setFen(msg.fen);
        if (msg.san && msg.uci) {
          // Our own move already made its sound when it was dropped.
          if (soundedRef.current === msg.uci) soundedRef.current = null;
          else soundForMove(inferMoveFlagsFromSan(msg.san));
          setMoves((m) => [...m, { ply: m.length + 1, san: msg.san!, uci: msg.uci! }]);
        }
        if (msg.fen && msg.uci) {
          const from = msg.uci.slice(0, 2);
          const to = msg.uci.slice(2, 4);
          setPositions((p) => [...p, { fen: msg.fen!, lastFrom: from, lastTo: to }]);
        }
        if (msg.whiteTimeMs !== undefined) setWhiteMs(msg.whiteTimeMs);
        if (msg.blackTimeMs !== undefined) setBlackMs(msg.blackTimeMs);
        setHint(null);
        setDrawOffer(null); setTakeback(null);
        // A move landed — if it's now our turn and we have moves queued, play
        // the next one. It has to be re-checked against the real position:
        // the opponent may have captured the piece, blocked the square, or
        // given check. If it no longer works, the whole queue is dropped —
        // silently keeping some of it is how you lose a game you thought you
        // had planned.
        if (msg.fen && premovesRef.current.length > 0) {
          const nowTurn = msg.fen.split(' ')[1] === 'w' ? 'white' : 'black';
          if (nowTurn === userColorRef.current) {
            const [next, ...rest] = premovesRef.current;
            if (next && isLegalIn(msg.fen, next)) {
              premovesRef.current = rest;
              setPremoves(rest);
              playLocally(msg.fen, next.uci, true);
              commitMove(next.uci);
            } else {
              clearPremoves();
              forceBoardSync();
            }
          }
        }
        break;
      }
      case 'move_classified': {
        if (msg.ply !== undefined && msg.classification) {
          setMoves((m) => m.map((x) => x.ply === msg.ply ? { ...x, classification: msg.classification } : x));
          // For coach: only set lastClassifiedMove if THIS was the user's move (in bot mode, by:'user')
          if (msg.by === 'user') {
            setMoves((m) => {
              const target = m[msg.ply! - 1];
              if (target) {
                setLastClassifiedMove({
                  ply: msg.ply!,
                  san: target.san,
                  uci: target.uci,
                  classification: msg.classification!,
                  cp_loss: msg.cp_loss ?? 0,
                  best_san: msg.best_san ?? null,
                  fen_before: fenBeforeMoveRef.current,
                });
              }
              return m;
            });
          }
        }
        break;
      }
      case 'preview_result': {
        setPreviewing(false);
        if (!msg.ok) { setBlunder(null); setPending(null); forceBoardSync(); break; }
        const cls = msg.classification!;
        // If kid mode AND it's a mistake/blunder/miss, prompt
        if ((cls === 'mistake' || cls === 'blunder' || cls === 'miss') && user?.profile.blunder_warning) {
          setBlunder({
            uci: msg.uci!,
            classification: cls,
            cp_loss: msg.cp_loss ?? 0,
            best_uci: msg.best_uci ?? null,
            best_san: msg.best_san ?? null,
            eval_after_cp: msg.eval_after_cp ?? 0,
          });
        } else {
          // No warning needed — commit the move
          commitMove(msg.uci!);
        }
        break;
      }
      case 'game_over':
        clearPremoves();
        setPending(null);
        setPhase('over');
        playSound('game_end');
        if (msg.result) setResult({ result: msg.result, reason: msg.reason ?? '', gameId: msg.game_id });
        break;
      case 'game_saved':
        if (msg.game_id) setResult((r) => r ? { ...r, gameId: msg.game_id } : { result: '?', reason: '?', gameId: msg.game_id });
        break;
      case 'hint':
        setHintLoading(false);
        if (msg.best_uci) setHint({ from: msg.best_uci.slice(0, 2), to: msg.best_uci.slice(2, 4) });
        break;
      case 'analysis_ready':
        // PvP analysis is ready — could refresh UI; for now just no-op
        break;
      case 'resume_failed':
        // The stored game is gone or unplayable. Say so and go back to setup
        // rather than leaving someone staring at an empty board.
        socketRef.current?.disconnect();
        setPhase('setup');
        resetGameState();
        setLive((l) => l ? { ...l, bot: null } : l);
        break;
      case 'error':
        // Server rejected something (illegal move etc) — re-sync the board and
        // drop the queue: whatever we thought the position was, it isn't.
        clearPremoves();
        setPending(null); soundedRef.current = null;
        forceBoardSync();
        setPreviewing(false);
        break;
    }
  }

  // The socket is opened once but the handler is rebuilt every render; route
  // messages through a ref so a reconnect never lands in a stale closure.
  const handleMessageRef = useRef(handleMessage);
  useEffect(() => { handleMessageRef.current = handleMessage; });

  /** Board move handler. Plays immediately when it's our turn and nothing is
   *  queued; otherwise adds to the premove queue. */
  function onBoardMove(uci: string) {
    const myTurnNow = boardTurn === userColor && premoves.length === 0;
    if (myTurnNow) { attemptMove(uci); return; }
    if (phase !== 'playing' || isBrowsing || blunder || previewing) return;
    const from = uci.slice(0, 2), to = uci.slice(2, 4);
    const promotion = uci.slice(4) || undefined;
    let san = '';
    try {
      const c = new Chess(shadowFen);
      const m = c.move({ from, to, promotion });
      if (!m) return;
      san = m.san;
    } catch { return; }
    const next = [...premoves, { uci, from, to, san }];
    premovesRef.current = next;
    setPremoves(next);
  }

  function attemptMove(uci: string) {
    const enableWarning = !!user?.profile.blunder_warning;
    fenBeforeMoveRef.current = fen;
    if (enableWarning) {
      // Shown, but not sounded: the warning may still take it back.
      playLocally(fen, uci, false);
      setPreviewing(true);
      socket().send({ type: 'preview_move', uci });
    } else {
      playLocally(fen, uci, true);
      commitMove(uci);
    }
  }

  /** Put our move on the board (and play its sound) now, not when the server
   *  echoes it back — `move_made` then only confirms it. */
  function playLocally(baseFen: string, uci: string, sound: boolean) {
    try {
      const c = new Chess(baseFen);
      const m = c.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci.slice(4) || undefined });
      if (!m) return;
      setPending({ fen: c.fen(), from: m.from, to: m.to });
      if (sound) { soundForMove(inferMoveFlagsFromSan(m.san)); soundedRef.current = uci; }
    } catch { /* illegal here — the server will say so and the board re-syncs */ }
  }

  function commitMove(uci: string) {
    setBlunder(null);
    socket().send({ type: 'move', uci });
  }

  function tryAnotherMove() {
    setBlunder(null);
    setPending(null);
    forceBoardSync(); // roll back the chessground visual to the authoritative FEN
  }

  function resign() { socket().send({ type: 'resign' }); }
  /** First tap arms Resign, second tap (while armed) actually resigns. */
  function handleResignClick() {
    if (!resignArmed) { setResignArmed(true); return; }
    setResignArmed(false);
    resign();
  }
  useEffect(() => {
    if (!resignArmed) return;
    const id = window.setTimeout(() => setResignArmed(false), RESIGN_CONFIRM_MS);
    return () => window.clearTimeout(id);
  }, [resignArmed]);
  // A move or the game ending disarms it, so a stale first tap never carries over.
  useEffect(() => { setResignArmed(false); }, [phase, moves.length]);
  const resignLabel = resignArmed ? t('play.resignConfirm') : t('play.resign');
  const sendType = (type: string) => socket().send({ type });
  const offerDraw = () => sendType('offer_draw');
  const acceptDraw = () => sendType('accept_draw');
  const declineDraw = () => sendType('decline_draw');
  const requestTakeback = () => sendType('request_takeback');
  const acceptTakeback = () => sendType('accept_takeback');
  const declineTakeback = () => sendType('decline_takeback');
  const offerRematch = () => sendType('offer_rematch');
  const acceptRematch = () => sendType('accept_rematch');
  const declineRematch = () => sendType('decline_rematch');
  function requestHint() {
    setHintLoading(true);
    socket().send({ type: 'request_hint' });
  }

  function startSheetDrag(event: React.PointerEvent) {
    if (!reduceMotion) sheetDragControls.start(event);
  }

  function handleMovesPointerDown(event: React.PointerEvent) {
    if (reduceMotion || event.pointerType === 'mouse') return;
    movesTouchStartY.current = event.clientY;
  }

  function handleMovesPointerUp(event: React.PointerEvent) {
    const startY = movesTouchStartY.current;
    movesTouchStartY.current = null;
    if (reduceMotion || startY === null) return;
    if (startY - event.clientY > 48) setSheetOpen(true);
  }

  const turn = fen.split(' ')[1] === 'w' ? 'white' : 'black';
  // Browse / live state
  const liveIndex = positions.length - 1;
  const isBrowsing = browseIndex !== null && browseIndex !== liveIndex;
  const displayedPos = positions[browseIndex ?? liveIndex] ?? positions[0]!;
  // The board shows the queue already played, which is the "trace" — you see
  // where your pieces will be, not just arrows.
  // The board runs on our move already played; the clocks and the rest of the
  // page wait for the server's `fen`.
  const boardFen = pending?.fen ?? fen;
  const boardTurn = boardFen.split(' ')[1] === 'w' ? 'white' : 'black';
  const shadowFen = applyPremoves(boardFen, premoves, userColor);
  const displayedFen = isBrowsing ? displayedPos.fen : shadowFen;
  const displayedLastMove: [string, string] | undefined = pending && !isBrowsing
    ? [pending.from, pending.to]
    : displayedPos.lastFrom && displayedPos.lastTo
      ? [displayedPos.lastFrom, displayedPos.lastTo]
      : undefined;
  // Premoving means the board stays live on the opponent's clock. The shadow
  // position always has us to move, so chessground offers our own pieces.
  const premoveArrows = premoves.map((p) => ({ orig: p.from, dest: p.to, brush: 'yellow' }));
  const shadowTurn = shadowFen.split(' ')[1] === 'w' ? 'white' : 'black';
  // Only offer more premoves while the shadow still has us to move — a queued
  // move that gives check leaves a position chess.js won't continue from, and
  // guessing past that point is fiction.
  const canQueueMore = shadowTurn === userColor && premoves.length < MAX_PREMOVES;
  const movable = phase === 'playing' && !blunder && !previewing && !isBrowsing
    && (boardTurn === userColor ? true : canQueueMore);
  const goToLive = () => setBrowseIndex(null);
  const stepBack = () => setBrowseIndex((b) => Math.max(0, (b ?? liveIndex) - 1));
  const stepForward = () => setBrowseIndex((b) => {
    const next = (b ?? liveIndex) + 1;
    if (next >= liveIndex) return null;
    return next;
  });

  // Keyboard nav for the browse rewind (skip when typing in inputs)
  useEffect(() => {
    if (phase !== 'playing') return;
    function onKey(e: KeyboardEvent) {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowLeft') { e.preventDefault(); stepBack(); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); stepForward(); }
      else if (e.key === 'Home') { e.preventDefault(); setBrowseIndex(0); }
      else if (e.key === 'End') { e.preventDefault(); goToLive(); }
      else if (e.key === 'Escape' && premovesRef.current.length > 0) {
        e.preventDefault(); clearPremoves(); forceBoardSync();
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, liveIndex]);

  // ---- SETUP screen ----
  if (phase === 'setup' && !pvpGameId) {
    return (
      <PlaySetupTemplate
        live={live}
        setupTab={setupTab}
        setSetupTab={setSetupTab}
        fromPos={fromPos}
        fromColor={fromColor}
        setFromColor={setFromColor}
        difficulty={difficulty}
        setDifficulty={setDifficulty}
        color={color}
        setColor={setColor}
        tc={tc}
        setTc={setTc}
        userTheme={user?.profile.board_theme}
        onStartBot={startBot}
        onResumeBot={resumeBot}
        onDiscardBot={discardBotGame}
        onResumePvp={(gid) => nav(`/play?game=${gid}`)}
        onNormalGame={() => nav('/play')}
        incomingChallenges={lobby.incoming}
        outgoingChallenges={lobby.outgoing}
        friendUsers={friendUsers}
        friendColor={friendColor}
        setFriendColor={setFriendColor}
        friendTc={friendTc}
        setFriendTc={setFriendTc}
        friendTarget={friendTarget}
        setFriendTarget={setFriendTarget}
        challengeBusy={challengeBusy}
        onSendChallenge={sendChallenge}
        onCancelChallenge={cancelChallenge}
        onAcceptChallenge={acceptChallenge}
        onDeclineChallenge={declineChallenge}
      />
    );
  }

  if (phase === 'setup' && pvpGameId) {
    return <PlayConnectingTemplate />;
  }

  // ---- PLAYING / OVER ----
  const showAlwaysCoach = user?.profile.coach_behavior === 'always_on_pedagogical' && coachConfigured;
  const lastMoveOnBoard = moves.length > 0 ? moves[moves.length - 1] : null;
  const lastMoveDestSquare = lastMoveOnBoard?.uci?.slice(2, 4);

  // Coach context: explain user's last classified move if available, else give a hint
  const moveSans = moves.map((m) => m.san);
  const coachReq = lastClassifiedMove ? () => ({
    url: '/api/coach/explain',
    body: {
      fen: lastClassifiedMove.fen_before,
      player: ((lastClassifiedMove.ply % 2) === 1 ? 'White' : 'Black'),
      played_san: lastClassifiedMove.san,
      best_san: lastClassifiedMove.best_san,
      classification: lastClassifiedMove.classification,
      cp_loss: lastClassifiedMove.cp_loss,
      pv_san: [],
      history: moveSans.slice(0, lastClassifiedMove.ply - 1),
      user_perspective: true,
    },
  }) : (turn === userColor && coachConfigured ? () => ({
    url: '/api/coach/hint',
    body: { fen, history: moveSans },
  }) : null);

  const oppLabel = opponent ? opponent.display_name : (userColor === 'white' ? t('play.black') : t('play.white'));
  const isPvP = !!pvpGameId;
  const oppDisconnected = Boolean(isPvP && opponent && !opponent.online);

  return (
    <PlayLayoutTemplate
      phase={phase}
      userColor={userColor}
      turn={turn}
      whiteMs={whiteMs}
      blackMs={blackMs}
      oppLabel={oppLabel}
      userLabel={user?.profile.display_name ?? (userColor === 'white' ? t('play.white') : t('play.black'))}
      opponent={opponent}
      connected={!!connected}
      oppDisconnected={oppDisconnected}
      isPvP={isPvP}
      drawOffer={drawOffer}
      takeback={takeback}
      rematch={rematch}
      displayedFen={displayedFen}
      fen={fen}
      orientation={orientation}
      movable={movable}
      onBoardMove={onBoardMove}
      displayedLastMove={displayedLastMove}
      boardArrows={boardArrows}
      premoveArrows={premoveArrows}
      boardKey={boardKey}
      userBoardTheme={user?.profile.board_theme}
      audience={user?.profile.audience}
      kidPieceEmotions={user?.profile.kid_piece_emotions}
      isBrowsing={isBrowsing}
      lastClassifiedMove={lastClassifiedMove}
      lastMoveDestSquare={lastMoveDestSquare}
      positions={positions}
      browseIndex={browseIndex}
      liveIndex={liveIndex}
      previewing={previewing}
      hintLoading={hintLoading}
      premoves={premoves}
      showAlwaysCoach={showAlwaysCoach}
      coachConfigured={coachConfigured}
      coachReq={coachReq}
      moves={moves}
      result={result}
      gameOverDismissed={gameOverDismissed}
      setGameOverDismissed={setGameOverDismissed}
      blunder={blunder}
      sheetOpen={sheetOpen}
      setSheetOpen={setSheetOpen}
      moreOpen={moreOpen}
      setMoreOpen={setMoreOpen}
      reduceMotion={reduceMotion}
      sheetDragControls={sheetDragControls}
      startSheetDrag={startSheetDrag}
      handleMovesPointerDown={handleMovesPointerDown}
      handleMovesPointerUp={handleMovesPointerUp}
      movesTouchStartY={movesTouchStartY}
      rematchDeclined={rematchDeclined}
      resignArmed={resignArmed}
      resignLabel={resignLabel}
      onResignClick={handleResignClick}
      onStepBack={stepBack}
      onStepForward={stepForward}
      onGoToLive={goToLive}
      onBrowseFirst={() => setBrowseIndex(0)}
      onFlip={() => setFlipped((f) => !f)}
      onOfferDraw={offerDraw}
      onAcceptDraw={acceptDraw}
      onDeclineDraw={declineDraw}
      onRequestTakeback={requestTakeback}
      onAcceptTakeback={acceptTakeback}
      onDeclineTakeback={declineTakeback}
      onRequestHint={requestHint}
      onClearPremoves={() => {
        clearPremoves();
        forceBoardSync();
      }}
      onTryAnotherMove={tryAnotherMove}
      onCommitMove={commitMove}
      onOfferRematch={offerRematch}
      onAcceptRematch={acceptRematch}
      onDeclineRematch={declineRematch}
      onPlayAgain={() => {
        if (isPvP) {
          socketRef.current?.disconnect();
          setPhase('setup');
          resetGameState();
          nav('/play');
        } else {
          setPhase('setup');
          resetGameState();
        }
      }}
      onReview={(gid) => nav(`/review/${gid}`)}
    />
  );
}
