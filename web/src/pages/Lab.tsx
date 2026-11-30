// Lab — a position sandbox with on-demand Stockfish analysis. Drop a FEN,
// shuffle pieces, click Analyze, browse top-N candidate lines. Designed for
// the "what does the engine think about this?" moment after a game.

import { useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useMutation } from '@tanstack/react-query';
import { Chess } from 'chess.js';
import { api } from '../api';
import { useAuth } from '../state/auth';
import { parseFromPosition, playFromPosition } from '../lib/fromPosition';
import {
  LabLayoutTemplate,
  type AnalyzeResponse,
  type HistoryEntry,
} from '../templates/LabLayoutTemplate';

export default function Lab() {
  const { t } = useTranslation();
  const { user } = useAuth();

  // Get the FEN from the hash location inside the current URI.
  // Hashes are client-only, therefore we're not scrambling anything up on the server side.
  const initialFen = decodeURI(window.location.hash.slice(1)) ?? '';

  // instantiate a proper chess object to be referenced later, we skip validation for preloaded FENs
  // as this often used to just manipulate a position, anarchy-chess style.
  const chess = initialFen ? new Chess(initialFen, {skipValidation: true}) : new Chess();

  // Authoritative game state lives in a ref to avoid stale closures.
  const chessRef = useRef<Chess>(chess);
  // Where the move list starts: the FEN you set, or the normal start.
  const startFenRef = useRef(chess.fen());

  // Counter forces re-renders / ChessBoard re-sync since chess.js mutates.
  const [tick, setTick] = useState(0);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [historyIndex, setHistoryIndex] = useState(0); // 0 = start; N = after Nth move

  const [orientation, setOrientation] = useState<'white' | 'black'>('white');
  const [fenInput, setFenInput] = useState(initialFen);
  const [fenError, setFenError] = useState<string | null>(null);

  const [depth, setDepth] = useState(12);
  const [lines, setLines] = useState(5);

  const fen = chessRef.current.fen();
  const turn = chessRef.current.turn() === 'w' ? 'white' : 'black';

  // "Play from here": you play the side at the bottom of the board (the Play
  // page lets you switch). A game from a position starts with white to move
  // (server/src/chess/startFen.ts), so with black to move it starts one move
  // earlier and replays the move you made here — when there is one.
  const playFrom = useMemo(() => {
    const positions = [{ fen: startFenRef.current }, ...history.slice(0, historyIndex)];
    const from = playFromPosition(positions, historyIndex + 1);
    // The Lab also takes made-up positions; only a legal, unfinished one plays.
    return from && parseFromPosition(from.fen, from.moves.join(',')) ? from : undefined;
  }, [history, historyIndex, tick]);

  const analyze = useMutation({
    mutationFn: () => api.post<AnalyzeResponse>('/api/analyze/position', { fen, depth, lines }),
  });

  function bump() { setTick((k) => k + 1); }

  function onMove(uci: string) {
    const from = uci.slice(0, 2);
    const to = uci.slice(2, 4);
    const promotion = uci.length === 5 ? uci[4] : undefined;
    try {
      const move = chessRef.current.move({ from, to, promotion } as never);
      if (!move) return;
      // If we're not at the tip, truncate forward history first.
      setHistory((prev) => {
        const trimmed = prev.slice(0, historyIndex);
        return [...trimmed, { fen: chessRef.current.fen(), san: move.san, uci: move.from + move.to + (move.promotion ?? '') }];
      });
      setHistoryIndex((i) => i + 1);
      bump();
    } catch {
      // illegal — chessground will reject via legalDests; ignore
      bump();
    }
  }

  function resetBoard() {
    chessRef.current = new Chess();
    startFenRef.current = chessRef.current.fen();
    setHistory([]);
    setHistoryIndex(0);
    analyze.reset();
    bump();
  }

  function flip() {
    setOrientation((o) => (o === 'white' ? 'black' : 'white'));
  }

  function setFromFen() {
    const trimmed = fenInput.trim();
    if (!trimmed) return;
    try {
      const test = new Chess(trimmed);
      chessRef.current = test;
      startFenRef.current = test.fen();
      setHistory([]);
      setHistoryIndex(0);
      analyze.reset();
      setFenError(null);
      bump();
    } catch (e) {
      setFenError(e instanceof Error ? e.message : t('lab.invalidFen', { defaultValue: 'Invalid FEN' }));
    }
  }

  function gotoPly(index: number) {
    // Reconstruct chess at the given history position by replaying.
    const replay = new Chess(startFenRef.current, { skipValidation: true });
    for (let i = 0; i < index; i++) {
      const entry = history[i];
      if (!entry) break;
      // Use the FEN directly for simplicity & correctness with promotions.
      replay.load(entry.fen);
    }
    chessRef.current = replay;
    setHistoryIndex(index);
    analyze.reset();
    bump();
  }

  function playLineMove(uci: string) {
    onMove(uci);
  }

  const result = analyze.data;
  const arrows = useMemo(() => {
    if (!result || result.lines.length === 0) return [];
    const best = result.lines[0];
    if (!best) return [];
    return [{ orig: best.uci.slice(0, 2), dest: best.uci.slice(2, 4), brush: 'paleBlue' as const }];
  }, [result]);

  const topLineCpWhite = (() => {
    const top = analyze.data?.lines?.[0];
    if (!top || analyze.data?.fen !== fen) return 0;
    const cp = top.mate != null ? (top.mate > 0 ? 10000 : -10000) : (top.cp ?? 0);
    return turn === 'white' ? cp : -cp;
  })();

  return (
    <LabLayoutTemplate
      boardTheme={user?.profile.board_theme}
      fen={fen}
      orientation={orientation}
      turn={turn}
      tick={tick}
      onMove={onMove}
      arrows={arrows}
      fenInput={fenInput}
      setFenInput={setFenInput}
      setFromFen={setFromFen}
      fenError={fenError}
      resetBoard={resetBoard}
      flip={flip}
      playFrom={playFrom}
      analyzeIsPending={analyze.isPending}
      analyzeIsError={analyze.isError}
      onAnalyze={() => analyze.mutate()}
      depth={depth}
      setDepth={setDepth}
      lines={lines}
      setLines={setLines}
      result={result ?? null}
      playLineMove={playLineMove}
      topLineCpWhite={topLineCpWhite}
      history={history}
      historyIndex={historyIndex}
      gotoPly={gotoPly}
    />
  );
}
