import { useEffect, useMemo, useRef, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Chess } from 'chess.js';
import type { GameReviewProse as ReviewProse } from '../components/GameReportPanel';
import { soundForMove, inferMoveFlagsFromSan } from '../lib/sounds';
import { api } from '../api';
import { withBusyRetry } from '../lib/busyRetry';
import { useAuth } from '../state/auth';
import { useBoardLayout } from '../lib/useBoardLayout';
import {
  ReviewLayoutTemplate,
  ReviewSkeletonTemplate,
  type MovePick,
  type Position,
} from '../templates/ReviewLayoutTemplate';
import { parseFromPosition, playFromPosition, playFromUrl } from '../lib/fromPosition';
import type { AnalysisResult, AnalyzedMove, EngineLine } from '../types';

interface GameDetail {
  game: {
    id: number;
    pgn: string;
    white: string;
    black: string;
    result: string;
    user_color: 'white' | 'black' | null;
    eco?: string | null;
    opening_name?: string | null;
    bookmarked?: number | null;
    notes?: string | null;
    start_fen?: string | null;
  };
  analysis: {
    depth: number;
    accuracy_white: number;
    accuracy_black: number;
    estimated_elo_white: number | null;
    estimated_elo_black: number | null;
    performance_white: number | null;
    performance_black: number | null;
    opening_eco: string | null;
    opening_name: string | null;
    key_moments_json: string | null;
    phase_split_json: string | null;
    moves_json: string;
  } | null;
  analysis_stale?: boolean;
}

type Tab = 'moves' | 'report' | 'moments';

export default function GameAnalyzer() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [layout] = useBoardLayout();
  const gameId = Number(id);

  const { data, refetch, isLoading } = useQuery({
    queryKey: ['game', gameId],
    queryFn: () => api.get<GameDetail>(`/api/games/${gameId}`),
    enabled: !!gameId,
  });

  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [coachConfigured, setCoachConfigured] = useState(false);
  const [requestedDepth, setRequestedDepth] = useState(16);
  const [showDepthControl, setShowDepthControl] = useState(false);
  const [reviewProse, setReviewProse] = useState<ReviewProse | null>(null);
  const [tab, setTab] = useState<Tab>('moves');
  // A category picked in the Game Report table (e.g. Black's misses): those
  // moves stand out in the move list and the arrows below step through them.
  const [pick, setPick] = useState<MovePick | null>(null);
  const tabsRef = useRef<HTMLDivElement | null>(null);
  // Local UI state for new features.
  const [flipped, setFlipped] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();

  useEffect(() => {
    if (!data) return;
    if (data.analysis) {
      const a = data.analysis;
      setAnalysis({
        depth: a.depth,
        accuracy_white: a.accuracy_white,
        accuracy_black: a.accuracy_black,
        estimated_elo_white: a.estimated_elo_white,
        estimated_elo_black: a.estimated_elo_black,
        performance_white: a.performance_white,
        performance_black: a.performance_black,
        opening_eco: a.opening_eco,
        opening_name: a.opening_name,
        key_moments: a.key_moments_json ? JSON.parse(a.key_moments_json) : [],
        phase_split: a.phase_split_json ? JSON.parse(a.phase_split_json) : null,
        moves: a.moves_json ? JSON.parse(a.moves_json) : [],
      });
      setRequestedDepth(a.depth);
    }
  }, [data]);

  useEffect(() => {
    api.get<{ configured: boolean }>('/api/coach/status')
      .then((s) => setCoachConfigured(s.configured))
      .catch(() => setCoachConfigured(false));
  }, []);

  const [positions, setPositions] = useState<Position[]>([]);
  const [ply, setPly] = useState(0);

  // Parse PGN into positions array
  useEffect(() => {
    if (!data?.game.pgn) return;
    try {
      const chess = data.game.start_fen
        ? new Chess(data.game.start_fen, { skipValidation: true })
        : new Chess();
      const pos: Position[] = [{ fen: chess.fen() }];
      const replay = new Chess();
      replay.loadPgn(data.game.pgn);
      const history = replay.history({ verbose: true });
      for (const m of history) {
        chess.move(m);
        pos.push({ fen: chess.fen(), from: m.from, to: m.to });
      }
      setPositions(pos);
      // Deep-linked ?ply=N or jump straight to the end so the user sees the final outcome.
      const paramPly = searchParams.get('ply');
      if (paramPly !== null && !Number.isNaN(Number(paramPly))) {
        const clamped = Math.max(0, Math.min(pos.length - 1, Number(paramPly)));
        setPly(clamped);
      } else {
        setPly(pos.length - 1);
      }
    } catch {
      // bad PGN fallback
    }
  }, [data?.game.pgn, data?.game.start_fen, searchParams]);

  // Sync current ply back to URL without cluttering browser history.
  useEffect(() => {
    if (positions.length === 0) return;
    const current = searchParams.get('ply');
    if (current !== String(ply)) {
      const next = new URLSearchParams(searchParams);
      next.set('ply', String(ply));
      setSearchParams(next, { replace: true });
    }
  }, [ply, positions.length, searchParams, setSearchParams]);

  // Keyboard navigation: left/right steps plies, home/end jumps.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setPly((p) => Math.max(0, p - 1));
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setPly((p) => Math.min(positions.length - 1, p + 1));
      } else if (e.key === 'Home') {
        e.preventDefault();
        setPly(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        setPly(positions.length - 1);
      } else if (e.key === 'f' || e.key === 'F') {
        setFlipped((f) => !f);
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [positions.length]);

  // Play board move sounds as the user steps through plies.
  // Ref suppresses audio on initial load so jumping to the end is quiet.
  const isFirstStep = useRef(true);
  useEffect(() => {
    if (isFirstStep.current) {
      isFirstStep.current = false;
      return;
    }
    if (ply === 0 || !positions[ply]) return;
    const move = analysis?.moves.find((m) => m.ply === ply);
    if (!move) return;
    soundForMove(inferMoveFlagsFromSan(move.san));
  }, [ply, positions, analysis]);

  async function analyze(depth = requestedDepth, force = false) {
    if (!gameId) return;
    setAnalyzing(true);
    try {
      const res = await api.post<{ analysis: AnalysisResult; cached: boolean }>('/api/analyze', {
        game_id: gameId,
        depth,
        force,
      });
      setAnalysis(res.analysis);
      await refetch();
    } catch {
      // handled
    } finally {
      setAnalyzing(false);
    }
  }

  // Engine lines for the currently displayed position (toggleable via LinesPanel).
  const [linesEnabled, setLinesEnabled] = useState(false);
  const [linesHover, setLinesHover] = useState<EngineLine | null>(null);
  const [explorerHover, setExplorerHover] = useState<string | null>(null);

  const currentFen = positions[ply]?.fen ?? 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  const linesQuery = useQuery({
    queryKey: ['lines', currentFen],
    queryFn: () => api.post<{ lines: EngineLine[] }>('/api/analyze/position', {
      fen: currentFen,
      depth: 14,
      lines: 3,
    }),
    enabled: linesEnabled && !!currentFen,
    staleTime: 60_000,
  });
  const lines = linesQuery.data?.lines ?? [];
  const linesLoading = linesQuery.isLoading;
  const linesError = linesQuery.isError;

  if (isLoading) {
    return <ReviewSkeletonTemplate />;
  }

  if (!data) return null;

  const userColor = data.game.user_color ?? 'white';
  const orientation = flipped ? (userColor === 'white' ? 'black' : 'white') : userColor;
  const pos = positions[ply];
  const move = analysis?.moves.find((m) => m.ply === ply);

  // Position at current ply: for cp evaluation, move info, and continuation
  const currentEvalCp = ply === 0
    ? 20 // standard chess starting evaluation
    : (analysis?.moves.find((m) => m.ply === ply)?.eval_after_cp ?? null);

  // "Play on from here" helper
  const playOnFrom = playFromPosition(positions, ply + 1);
  const playOnColor = data?.game.user_color ?? undefined;
  const playOn = playOnFrom && parseFromPosition(playOnFrom.fen, playOnFrom.moves.join(','), playOnColor ?? null)
    ? playFromUrl(playOnFrom, playOnColor) : null;

  // Coach explanation request payload for the current move (if analyzed)
  const coachReq = move ? () => ({
    url: '/api/coach/explain',
    body: {
      fen: move.fen_before,
      player: (ply % 2 === 1 ? 'White' : 'Black'),
      played_san: move.san,
      best_san: move.best_move_san,
      classification: move.classification,
      cp_loss: move.centipawn_loss,
      pv_san: move.best_pv ?? [],
      history: analysis?.moves.slice(0, ply - 1).map((m) => m.san) ?? [],
      user_perspective: !!data.game.user_color && (ply % 2 === 1 ? 'white' : 'black') === data.game.user_color,
    },
  }) : null;

  const baseArrow = move?.best_move_uci && move.best_move_uci !== move.uci ? [{
    orig: move.best_move_uci.slice(0, 2) as never,
    dest: move.best_move_uci.slice(2, 4) as never,
    brush: 'paleBlue',
  }] : [];
  const hoverUci = linesHover?.uci ?? explorerHover;
  const hoverArrow = hoverUci ? [{
    orig: hoverUci.slice(0, 2) as never,
    dest: hoverUci.slice(2, 4) as never,
    brush: 'paleGreen',
  }] : [];
  const arrow = [...baseArrow, ...hoverArrow];

  const pickedPlies = pick && analysis
    ? analysis.moves
      .filter((m) => m.classification === pick.classification && (pick.side === 'both' || (m.ply % 2 === 1 ? 'white' : 'black') === pick.side))
      .map((m) => m.ply)
    : [];
  const pickedSet = pick ? new Set(pickedPlies) : null;
  const pickIndex = pickedPlies.indexOf(ply);
  const stepPick = (dir: 1 | -1) => {
    if (pickedPlies.length === 0) return;
    // From a move outside the category, go to the nearest one in that direction.
    const next = dir === 1
      ? (pickedPlies.find((p) => p > ply) ?? pickedPlies[0]!)
      : ([...pickedPlies].reverse().find((p) => p < ply) ?? pickedPlies[pickedPlies.length - 1]!);
    setPly(next);
  };
  const onPick = (p: MovePick) => {
    if (pick && pick.classification === p.classification && pick.side === p.side) { setPick(null); return; }
    setPick(p);
    setTab('moves');
    const first = analysis?.moves.find((m) => m.classification === p.classification && (p.side === 'both' || (m.ply % 2 === 1 ? 'white' : 'black') === p.side));
    if (first) setPly(first.ply);
    // Bring the move list into view inside the right rail.
    requestAnimationFrame(() => tabsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  };

  const eco = analysis?.opening_eco ?? data.game.eco ?? null;
  const openingName = analysis?.opening_name ?? data.game.opening_name ?? null;

  return (
    <ReviewLayoutTemplate
      layout={layout}
      userTheme={user?.profile.board_theme}
      gameId={gameId}
      game={data.game}
      analysis={analysis}
      orientation={orientation}
      userColor={userColor}
      positions={positions}
      pos={pos}
      ply={ply}
      setPly={setPly}
      move={move}
      currentEvalCp={currentEvalCp}
      currentFen={currentFen}
      arrow={arrow}
      eco={eco}
      openingName={openingName}
      reviewProse={reviewProse}
      setReviewProse={setReviewProse}
      analyzing={analyzing}
      onAnalyze={analyze}
      requestedDepth={requestedDepth}
      setRequestedDepth={setRequestedDepth}
      showDepthControl={showDepthControl}
      setShowDepthControl={setShowDepthControl}
      coachConfigured={coachConfigured}
      coachReq={coachReq}
      playOn={playOn ?? null}
      onPick={onPick}
      pick={pick}
      setPick={setPick}
      stepPick={stepPick}
      pickIndex={pickIndex}
      pickedPlies={pickedPlies}
      pickedSet={pickedSet}
      tab={tab}
      setTab={setTab}
      tabsRef={tabsRef}
      linesEnabled={linesEnabled}
      setLinesEnabled={setLinesEnabled}
      lines={lines}
      linesLoading={linesLoading}
      linesError={linesError}
      setLinesHover={setLinesHover}
      setExplorerHover={setExplorerHover}
      onFlip={() => setFlipped((f) => !f)}
      linkCopied={linkCopied}
      setLinkCopied={setLinkCopied}
    />
  );
}
