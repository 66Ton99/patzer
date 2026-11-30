import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams, useSearchParams } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Chess } from 'chess.js';
import { soundForMove, inferMoveFlagsFromSan } from '../lib/sounds';
import { api } from '../api';
import { withBusyRetry } from '../lib/busyRetry';
import { useAuth } from '../state/auth';
import { parseFromPosition, playFromPosition, playFromUrl } from '../lib/fromPosition';
import type { AnalysisResult, AnalyzedMove, KeyMomentSummary, PhaseSplit } from '../types';
import type { GameReviewProse } from '../components/GameReportPanel';
import type { MovePick } from '../components/GameReportCard';
import {
  ReviewLayoutTemplate,
  ReviewSkeletonTemplate,
  type AnalysisProgress,
} from '../templates/ReviewLayoutTemplate';

export interface EngineLine {
  uci: string;
  san: string;
  pv_san: string[];
  cp: number | null;
  mate: number | null;
  multipv: number;
}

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

type AnalysisStatusResponse =
  | { analyzing: false }
  | ({ analyzing: true; game_id: number } & AnalysisProgress);

type Tab = 'moves' | 'report' | 'moments';

export default function GameAnalyzer() {
  const { id } = useParams<{ id: string }>();
  const { t } = useTranslation();
  const { user } = useAuth();
  const gameId = Number(id);

  const { data, refetch, isLoading } = useQuery({
    queryKey: ['game', gameId],
    queryFn: () => api.get<GameDetail>(`/api/games/${gameId}`),
    enabled: !!gameId,
  });

  const [analyzing, setAnalyzing] = useState(false);
  const [analyzeProgress, setAnalyzeProgress] = useState<AnalysisProgress | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [coachConfigured, setCoachConfigured] = useState(false);
  const [requestedDepth, setRequestedDepth] = useState(16);
  const [showDepthControl, setShowDepthControl] = useState(false);
  const [reviewProse, setReviewProse] = useState<GameReviewProse | null>(null);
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
        performance_white: a.performance_white ?? null,
        performance_black: a.performance_black ?? null,
        opening_eco: a.opening_eco,
        opening_name: a.opening_name,
        key_moments: a.key_moments_json ? (JSON.parse(a.key_moments_json) as KeyMomentSummary[]) : [],
        phase_split: a.phase_split_json ? (JSON.parse(a.phase_split_json) as PhaseSplit) : null,
        moves: JSON.parse(a.moves_json) as AnalyzedMove[],
      });
      setRequestedDepth(Math.max(16, a.depth));
    } else {
      setAnalysis(null);
    }
    if (data.analysis_stale && !analyzing) {
      void analyze(16, true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  // Load any cached AI prose for this game
  useEffect(() => {
    if (!gameId) return;
    api.get<{ review: GameReviewProse | null }>(`/api/games/${gameId}/review`)
      .then((r) => setReviewProse(r.review))
      .catch(() => setReviewProse(null));
  }, [gameId]);

  useEffect(() => {
    api.get<{ configured: boolean }>('/api/coach/status')
      .then((s) => setCoachConfigured(s.configured))
      .catch(() => setCoachConfigured(false));
  }, []);

  const positions = useMemo(() => {
    if (!data) return [];
    const chess = new Chess();
    chess.loadPgn(data.game.pgn, { strict: false });
    const history = chess.history({ verbose: true });
    // A game played from a position starts there, not at the opening.
    const headers = chess.getHeaders();
    const replay = new Chess(headers.SetUp === '1' && headers.FEN ? headers.FEN : undefined);
    const list: { fen: string; san?: string; from?: string; to?: string; uci?: string }[] = [{ fen: replay.fen() }];
    for (const m of history) {
      replay.move({ from: m.from, to: m.to, promotion: m.promotion });
      list.push({ fen: replay.fen(), san: m.san, from: m.from, to: m.to, uci: m.from + m.to + (m.promotion ?? '') });
    }
    return list;
  }, [data]);

  // Read initial ?ply= from the URL so deep-links to a specific position
  // open at that move on first render. After that we keep them in sync.
  const initialPly = (() => {
    const v = Number(searchParams.get('ply'));
    return Number.isFinite(v) && v >= 0 ? v : 0;
  })();
  const [ply, setPly] = useState(initialPly);

  useEffect(() => { setPly(initialPly); /* eslint-disable-line react-hooks/exhaustive-deps */ }, [gameId]);

  // Keep ?ply= in the URL so refresh + share work. Replace, don't push.
  useEffect(() => {
    const next = new URLSearchParams(searchParams);
    if (ply > 0) next.set('ply', String(ply)); else next.delete('ply');
    if (next.toString() !== searchParams.toString()) setSearchParams(next, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ply]);

  const prevPlyRef = useRef(ply);
  useEffect(() => {
    if (ply === prevPlyRef.current) return;
    if (ply > 0 && positions[ply]?.san) {
      const flags = inferMoveFlagsFromSan(positions[ply]!.san!);
      soundForMove(flags);
    }
    prevPlyRef.current = ply;
  }, [ply, positions]);

  const handleShare = () => {
    const url = window.location.href;
    navigator.clipboard?.writeText(url).then(() => {
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 1400);
    }).catch(() => undefined);
  };

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowLeft') setPly((p) => Math.max(0, p - 1));
      else if (e.key === 'ArrowRight') setPly((p) => Math.min(positions.length - 1, p + 1));
      else if (e.key === 'Home') setPly(0);
      else if (e.key === 'End') setPly(positions.length - 1);
      else if (e.key === 'f' || e.key === 'F') setFlipped((f) => !f);
      else if (e.key === 's' || e.key === 'S') {
        handleShare();
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [positions.length]);

  async function analyze(depth: number, force = false) {
    setAnalyzing(true);
    try {
      const r = await api.post<{ analysis: AnalysisResult; cached: boolean }>('/api/analyze', { game_id: gameId, depth, force });
      setAnalysis(r.analysis);
      setAnalyzeProgress(null);
      await refetch();
    } finally {
      setAnalyzing(false);
    }
  }

  useEffect(() => {
    if (!analyzing || !gameId) {
      setAnalyzeProgress(null);
      return;
    }
    let cancelled = false;
    let timerId = 0;
    const poll = () => {
      api.get<AnalysisStatusResponse>(`/api/analyze/status?game_id=${gameId}`)
        .then((r) => {
          if (cancelled) return;
          if (r.analyzing && r.total > 0) {
            setAnalyzeProgress({ done: r.done, total: r.total, percent: r.percent });
          } else if (!r.analyzing) {
            setAnalyzeProgress(null);
            window.clearInterval(timerId);
          }
        })
        .catch(() => { /* ignore transient poll errors */ });
    };
    poll();
    timerId = window.setInterval(poll, 500);
    return () => {
      cancelled = true;
      window.clearInterval(timerId);
    };
  }, [analyzing, gameId]);

  // Top engine lines panel (multiPV) — fetched on demand, debounced when enabled.
  // These hooks live BEFORE the loading early-return below so hook order stays
  // stable across the loading → loaded transition (React error #310).
  const [linesEnabled, setLinesEnabled] = useState(false);
  const [lines, setLines] = useState<EngineLine[]>([]);
  const [linesLoading, setLinesLoading] = useState(false);
  const [linesError, setLinesError] = useState(false);
  const [linesHover, setLinesHover] = useState<EngineLine | null>(null);
  const [explorerHover, setExplorerHover] = useState<string | null>(null);
  const pos = data ? (positions[ply] ?? positions[0]) : undefined;
  const currentFen = pos?.fen ?? '';
  useEffect(() => {
    if (!linesEnabled || !currentFen) return;
    let cancelled = false;
    setLinesError(false);
    setLinesLoading(true);
    const handle = window.setTimeout(() => {
      // Single-flight per user: the threat panel may hold the engine — retry a 429 (#89).
      withBusyRetry(() => api.post<{ fen: string; depth: number; lines: EngineLine[] }>('/api/analyze/position', { fen: currentFen, depth: 18, lines: 3 }), () => cancelled)
        .then((r) => { if (!cancelled) { setLines(r.lines ?? []); setLinesLoading(false); } })
        .catch(() => { if (!cancelled) { setLinesError(true); setLinesLoading(false); setLines([]); } });
    }, 400);
    return () => { cancelled = true; window.clearTimeout(handle); };
  }, [linesEnabled, currentFen]);

  const [showNotes, setShowNotes] = useState(false);
  const [notesDraft, setNotesDraft] = useState(data?.game.notes ?? '');
  const [notesSavedAt, setNotesSavedAt] = useState<number | null>(null);
  const [isStarred, setStarred] = useState(Boolean(data?.game.bookmarked));

  useEffect(() => {
    if (data?.game) {
      setNotesDraft(data.game.notes ?? '');
    }
  }, [data?.game.notes]);

  useEffect(() => {
    if (data?.game) {
      setStarred(Boolean(data.game.bookmarked));
    }
  }, [data?.game.bookmarked]);

  const starMut = useMutation({
    mutationFn: (next: boolean) => api.patch(`/api/games/${gameId}/bookmark`, { bookmarked: next }),
  });

  const saveNotesMut = useMutation({
    mutationFn: (text: string) => api.patch(`/api/games/${gameId}/notes`, { notes: text }),
    onSuccess: () => {
      setNotesSavedAt(Date.now());
      setTimeout(() => setNotesSavedAt(null), 1400);
    },
  });

  const handleToggleBookmark = () => {
    const next = !isStarred;
    setStarred(next);
    starMut.mutate(next);
  };

  const handleSaveNotes = () => {
    saveNotesMut.mutate(notesDraft);
  };

  if (isLoading || !data) return <ReviewSkeletonTemplate />;

  const move: AnalyzedMove | undefined = analysis?.moves[ply - 1];
  const userColor = data.game.user_color ?? 'white';
  // "Play from here" (in the move card): the position on the board, at any
  // move — you keep your colour and Patzer takes the other side. To redo a
  // slip, you pick the move before it. Not once the game is over.
  const playOnFrom = playFromPosition(positions, ply + 1);
  const playOnColor = data.game.user_color ?? undefined;
  const playOn = playOnFrom && parseFromPosition(playOnFrom.fen, playOnFrom.moves.join(','), playOnColor ?? null)
    ? playFromUrl(playOnFrom, playOnColor) : null;
  const orientation: 'white' | 'black' = flipped
    ? (userColor === 'white' ? 'black' : 'white')
    : userColor;
  const currentEvalCp = move?.eval_after_cp ?? 0;

  const historySoFar = analysis?.moves.slice(0, ply - 1).map((m) => m.san) ?? [];
  const coachReq = move ? () => ({
    url: '/api/coach/explain',
    body: {
      fen: move.fen_before,
      player: ply % 2 === 1 ? 'White' : 'Black',
      played_san: move.san,
      best_san: move.best_move_san,
      classification: move.classification,
      cp_loss: move.centipawn_loss,
      // Sending eval before/after lets the server build win-probability and
      // a natural-language eval state into FACTS — strong grounding so a
      // small local model stops inventing winning attacks from training data.
      eval_before_cp: move.eval_before_cp,
      eval_after_cp: move.eval_after_cp,
      pv_san: move.best_pv,
      history: historySoFar,
      // Your own moves get "you" and your history (past mistakes of the same
      // kind, weakest phase, the opening trainer); the opponent's get neither.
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
  const analyzingLabel = t('review.analyzing', {
    progress: analyzeProgress ? String(analyzeProgress.percent) : '…',
  });

  return (
    <ReviewLayoutTemplate
      gameId={gameId}
      game={data.game}
      userColor={userColor}
      eco={eco}
      openingName={openingName}
      playOn={playOn ?? null}
      tab={tab}
      setTab={setTab}
      tabsRef={tabsRef}
      board={{
        userTheme: user?.profile.board_theme,
        orientation,
        onFlip: () => setFlipped((f) => !f),
        positions,
        pos,
        ply,
        setPly,
        currentFen,
        arrow,
        move,
        currentEvalCp,
      }}
      analysisState={{
        analysis,
        analyzing,
        analyzeProgress,
        analyzingLabel,
        onAnalyze: analyze,
        requestedDepth,
        setRequestedDepth,
        showDepthControl,
        setShowDepthControl,
      }}
      keyMoments={{
        onPick,
        pick,
        setPick,
        stepPick,
        pickIndex,
        pickedPlies,
        pickedSet,
      }}
      engineLines={{
        linesEnabled,
        setLinesEnabled,
        lines,
        linesLoading,
        linesError,
        setLinesHover,
        setExplorerHover,
      }}
      toolbar={{
        linkCopied,
        onShare: handleShare,
        isStarred,
        onToggleBookmark: handleToggleBookmark,
        showNotes,
        setShowNotes,
        notesDraft,
        setNotesDraft,
        onSaveNotes: handleSaveNotes,
        notesSavedAt,
        notesOriginal: data.game.notes ?? '',
      }}
      coach={{
        coachConfigured,
        coachReq,
        reviewProse,
        setReviewProse,
      }}
    />
  );
}
