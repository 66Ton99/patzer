import type React from 'react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Sparkles,
  Settings as SettingsIcon,
  ListOrdered,
  FileText,
  X,
  Star,
  FlipVertical2,
  Share2,
  Check,
  NotebookPen,
  Copy,
  Download,
  Search,
  Loader2,
} from 'lucide-react';
import type { AnalysisResult, AnalyzedMove } from '../types';
import type { EngineLine } from '../pages/GameAnalyzer';
import ChessBoard from '../components/ChessBoard';
import ClassificationBadge from '../components/ClassificationBadge';
import CapturedPieces from '../components/CapturedPieces';
import EvalBar from '../components/EvalBar';
import EvalGraph from '../components/EvalGraph';
import GameReportCard, { type MovePick } from '../components/GameReportCard';
import GameReportPanel, { type GameReviewProse } from '../components/GameReportPanel';
import KeyMomentsList from '../components/KeyMomentsList';
import MoveExplanation from '../components/MoveExplanation';
import MoveList from '../components/MoveList';
import ThreatPanel from '../components/ThreatPanel';
import ExplorerPanel from '../components/ExplorerPanel';
import OpeningBanner from '../components/OpeningBanner';

export interface Position {
  fen: string;
  san?: string;
  from?: string;
  to?: string;
  uci?: string;
}

export interface AnalysisProgress {
  done: number;
  total: number;
  percent: number;
}

export type { MovePick };

export interface ReviewBoardProps {
  userTheme?: string;
  orientation: 'white' | 'black';
  onFlip: () => void;
  positions: Position[];
  pos?: Position;
  ply: number;
  setPly: (p: number | ((prev: number) => number)) => void;
  currentFen: string;
  arrow: unknown[];
  move?: AnalyzedMove;
  currentEvalCp: number;
}

export interface ReviewAnalysisProps {
  analysis: AnalysisResult | null;
  analyzing: boolean;
  analyzeProgress: AnalysisProgress | null;
  analyzingLabel: string;
  onAnalyze: (depth: number, force?: boolean) => void;
  requestedDepth: number;
  setRequestedDepth: (d: number) => void;
  showDepthControl: boolean;
  setShowDepthControl: React.Dispatch<React.SetStateAction<boolean>>;
}

export interface ReviewKeyMomentsProps {
  onPick: (p: MovePick) => void;
  pick: MovePick | null;
  setPick: (p: MovePick | null) => void;
  stepPick: (dir: 1 | -1) => void;
  pickIndex: number;
  pickedPlies: number[];
  pickedSet: Set<number> | null;
}

export interface ReviewEngineLinesProps {
  linesEnabled: boolean;
  setLinesEnabled: React.Dispatch<React.SetStateAction<boolean>>;
  lines: EngineLine[];
  linesLoading: boolean;
  linesError: boolean;
  setLinesHover: (l: EngineLine | null) => void;
  setExplorerHover: (uci: string | null) => void;
}

export interface ReviewToolbarProps {
  linkCopied: boolean;
  onShare: () => void;
  isStarred: boolean;
  onToggleBookmark: () => void;
  showNotes: boolean;
  setShowNotes: React.Dispatch<React.SetStateAction<boolean>>;
  notesDraft: string;
  setNotesDraft: (s: string) => void;
  onSaveNotes: () => void;
  notesSavedAt: number | null;
  notesOriginal: string;
}

export interface ReviewCoachProps {
  coachConfigured: boolean;
  coachReq: (() => { url: string; body: Record<string, unknown> }) | null;
  reviewProse: GameReviewProse | null;
  setReviewProse: React.Dispatch<React.SetStateAction<GameReviewProse | null>>;
}

export interface ReviewLayoutTemplateProps {
  gameId: number;
  game: {
    white: string;
    black: string;
    result: string;
    start_fen?: string | null;
    user_color?: 'white' | 'black' | null;
    pgn: string;
    bookmarked?: number | boolean | null;
    notes?: string | null;
  };
  userColor?: 'white' | 'black' | null;
  eco: string | null;
  openingName: string | null;
  playOn?: string | null;
  tab: 'moves' | 'report' | 'moments';
  setTab: (t: 'moves' | 'report' | 'moments') => void;
  tabsRef: React.Ref<HTMLDivElement>;
  board: ReviewBoardProps;
  analysisState: ReviewAnalysisProps;
  keyMoments: ReviewKeyMomentsProps;
  engineLines: ReviewEngineLinesProps;
  toolbar: ReviewToolbarProps;
  coach: ReviewCoachProps;
}

export function ReviewSkeletonTemplate() {
  return (
    <div className="mx-auto max-w-7xl animate-pulse">
      <div className="mb-4 h-7 w-40 rounded bg-chesscom-200/70 dark:bg-chesscom-700/70" />
      <div className="flex flex-col gap-4 lg:flex-row lg:gap-6">
        <div className="lg:flex-1 lg:max-w-[760px]">
          <div className="aspect-square w-full rounded-xl bg-chesscom-200/70 dark:bg-chesscom-700/70" />
          <div className="mt-3 h-12 rounded-xl bg-chesscom-200/70 dark:bg-chesscom-700/70" />
        </div>
        <div className="space-y-3 lg:w-[380px]">
          <div className="h-24 rounded-xl bg-chesscom-200/70 dark:bg-chesscom-700/70" />
          <div className="h-32 rounded-xl bg-chesscom-200/70 dark:bg-chesscom-700/70" />
          <div className="h-48 rounded-xl bg-chesscom-200/70 dark:bg-chesscom-700/70" />
        </div>
      </div>
    </div>
  );
}

export function ReviewLayoutTemplate({
  gameId,
  game,
  userColor,
  eco,
  openingName,
  playOn,
  tab,
  setTab,
  tabsRef,
  board,
  analysisState,
  keyMoments,
  engineLines,
  toolbar,
  coach,
}: ReviewLayoutTemplateProps) {
  const {
    userTheme,
    orientation,
    onFlip,
    positions,
    pos,
    ply,
    setPly,
    currentFen,
    arrow,
    move,
    currentEvalCp,
  } = board;
  const {
    analysis,
    analyzing,
    analyzeProgress,
    analyzingLabel,
    onAnalyze,
    requestedDepth,
    setRequestedDepth,
    showDepthControl,
    setShowDepthControl,
  } = analysisState;
  const {
    onPick,
    pick,
    setPick,
    stepPick,
    pickIndex,
    pickedPlies,
    pickedSet,
  } = keyMoments;
  const {
    linesEnabled,
    setLinesEnabled,
    lines,
    linesLoading,
    linesError,
    setLinesHover,
    setExplorerHover,
  } = engineLines;
  const {
    coachConfigured,
    coachReq,
    reviewProse,
    setReviewProse,
  } = coach;

  const { t } = useTranslation();

  return (
    <div className="mx-auto max-w-7xl">
      <div className="mb-3 flex items-center justify-between gap-3">
        <Link to="/review" className="btn-ghost text-sm shrink-0">
          <ChevronLeft className="h-4 w-4" />
          {t('common.back')}
        </Link>
        <div className="min-w-0 truncate text-right text-sm text-chesscom-500">
          <span className="font-medium text-chesscom-900 dark:text-chesscom-100">{game.white}</span> vs{' '}
          <span className="font-medium text-chesscom-900 dark:text-chesscom-100">{game.black}</span>
          <span className="ml-2">· {game.result}</span>
          {game.start_fen && (
            <span className="ml-2 rounded-full bg-chesscom-100 px-2 py-0.5 text-[11px] dark:bg-chesscom-800">
              {t('review.fromPosition')}
            </span>
          )}
        </div>
      </div>

      {/* Workspace fits the fold on lg+: the flex row is capped by viewport
          height; right rail scrolls inside itself (`overflow-y-auto` + `min-h-0`).
          Page-level scroll is eliminated. */}
      <div className="flex flex-col gap-4 lg:flex-row lg:gap-5 lg:max-h-[calc(100vh-11rem)] lg:overflow-hidden">
        {/* BOARD COLUMN — column itself is wide (max 760px). The BOARD element
            is what's capped by viewport height (aspect-square keeps it square
            while the height limit shrinks both dimensions). The eval graph
            moved into the right rail to leave more vertical room here. */}
        <div className="mx-auto w-full lg:mx-0 lg:flex-1 lg:max-w-[760px]">
          <PlayerHeader
            name={orientation === 'white' ? game.black : game.white}
            accuracy={orientation === 'white' ? analysis?.accuracy_black : analysis?.accuracy_white}
            elo={orientation === 'white' ? analysis?.estimated_elo_black : analysis?.estimated_elo_white}
            side={orientation === 'white' ? 'black' : 'white'}
            fen={pos?.fen ?? ''}
          />
          {/* Board sized so column fits in the workspace height. Chrome math:
              workspace chrome (header + breadcrumb + page padding + footer) ≈
              11rem; board-column chrome (top header + bottom header + eval row +
              step controls) ≈ 13rem. Board side ≤ 100vh − 24rem keeps the whole
              column flush. `aspect-square` makes height = width. */}
          <div className="relative my-2 flex items-stretch justify-center gap-2">
            <EvalBar cp={currentEvalCp} orientation={orientation} />
            <div
              className={`relative aspect-square w-full min-w-0 board-theme-${userTheme ?? 'green'} lg:max-w-[calc(100vh-24rem)]`}
            >
              <ChessBoard
                fen={pos?.fen ?? 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'}
                orientation={orientation}
                lastMove={pos?.from && pos?.to ? [pos.from as never, pos.to as never] : undefined}
                arrows={arrow as never[]}
              />
              {move && pos?.to && (
                <ClassificationBadge classification={move.classification} square={pos.to} orientation={orientation} />
              )}
            </div>
          </div>
          <PlayerHeader
            name={orientation === 'white' ? game.white : game.black}
            accuracy={orientation === 'white' ? analysis?.accuracy_white : analysis?.accuracy_black}
            elo={orientation === 'white' ? analysis?.estimated_elo_white : analysis?.estimated_elo_black}
            side={orientation}
            fen={pos?.fen ?? ''}
            highlighted
          />

          <div className="mt-2 flex items-center justify-between rounded-lg bg-white px-3 py-2 text-sm shadow-soft dark:bg-chesscom-800">
            <div className="min-w-0 truncate text-chesscom-500">
              {move ? (
                <>
                  <span className="font-medium text-chesscom-900 dark:text-chesscom-100">
                    {ply % 2 === 1 ? t('review.sideShort.white') : t('review.sideShort.black')}: {move.san}
                  </span>
                  {move.best_move_san && move.best_move_san !== move.san && (
                    <span className="ml-2 text-xs text-chesscom-400">
                      {t('review.best', { san: move.best_move_san })}
                    </span>
                  )}
                </>
              ) : (
                <span className="italic">{t('review.startingPosition')}</span>
              )}
            </div>
            <div className="font-mono text-base font-semibold tabular-nums">
              {fmtCp(currentEvalCp)}
            </div>
          </div>
          <div className="mt-3 flex items-center justify-center gap-1.5 sm:gap-2">
            <button
              onClick={() => setPly(0)}
              className="btn-secondary h-10 w-10 p-0 sm:h-12 sm:w-12"
              title={t('review.first')}
            >
              <ChevronsLeft className="h-5 w-5" />
            </button>
            <button
              onClick={() => setPly((p) => Math.max(0, p - 1))}
              className="btn-secondary h-10 w-10 p-0 sm:h-12 sm:w-12"
              title={t('review.prev')}
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <div className="flex h-10 min-w-[5rem] items-center justify-center rounded-xl bg-chesscom-100 px-3 text-sm font-mono tabular-nums dark:bg-chesscom-800 sm:h-12 sm:min-w-[5.5rem]">
              {ply} / {positions.length - 1}
            </div>
            <button
              onClick={() => setPly((p) => Math.min(positions.length - 1, p + 1))}
              className="btn-secondary h-10 w-10 p-0 sm:h-12 sm:w-12"
              title={t('review.next')}
            >
              <ChevronRight className="h-5 w-5" />
            </button>
            <button
              onClick={() => setPly(positions.length - 1)}
              className="btn-secondary h-10 w-10 p-0 sm:h-12 sm:w-12"
              title={t('review.last')}
            >
              <ChevronsRight className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* RIGHT RAIL — scrolls inside itself on lg+ so the page stays fixed.
            `min-h-0` lets the flex child shrink below content height; without it
            flex would force the page to grow. */}
        <div className="min-w-0 space-y-3 lg:w-[380px] lg:flex-initial lg:max-w-md lg:min-h-0 lg:overflow-y-auto lg:pr-1">
          {!analysis && (
            <div className="space-y-2">
              <button
                onClick={() => onAnalyze(requestedDepth, false)}
                disabled={analyzing}
                className="btn-primary w-full"
              >
                <Sparkles className="h-4 w-4" />
                {analyzing
                  ? analyzingLabel
                  : t('review.runEngine', { defaultValue: 'Run engine analysis' })}
              </button>
              {analyzing && analyzeProgress && <AnalysisProgressBar progress={analyzeProgress} />}
            </div>
          )}

          {analysis && (
            <>
              <OpeningBanner eco={eco} name={openingName} prose={reviewProse?.opening?.prose} />

              <div className="card p-2">
                <EvalGraph
                  evals={analysis.moves.map((m) => ({ ply: m.ply, cp: m.eval_after_cp }))}
                  current={ply}
                  onClick={(p) => setPly(p)}
                  markers={analysis.moves
                    .filter((m) => ['blunder', 'mistake', 'inaccuracy', 'miss', 'brilliant', 'great'].includes(m.classification))
                    .map((m) => ({ ply: m.ply, classification: m.classification }))}
                />
              </div>

              <GameReportCard
                whiteName={game.white}
                blackName={game.black}
                accuracyW={analysis.accuracy_white}
                accuracyB={analysis.accuracy_black}
                eloW={analysis.estimated_elo_white}
                eloB={analysis.estimated_elo_black}
                perfW={analysis.performance_white}
                perfB={analysis.performance_black}
                moves={analysis.moves}
                phaseSplit={analysis.phase_split}
                userColor={userColor}
                onPick={onPick}
                picked={pick}
              />

              {showDepthControl && (
                <div className="card p-4">
                  <div className="mb-2 flex items-center justify-between">
                    <label className="label">{t('review.depth')}</label>
                    <span className="font-mono text-sm font-semibold tabular-nums">{requestedDepth}</span>
                  </div>
                  <input
                    type="range"
                    min={8}
                    max={22}
                    step={1}
                    value={requestedDepth}
                    onChange={(e) => setRequestedDepth(Number(e.target.value))}
                    className="w-full"
                  />
                  <div className="mt-1 flex justify-between text-[11px] text-chesscom-400">
                    <span>{t('review.depthFast')}</span>
                    <span>{t('review.depthQuality')}</span>
                    <span>{t('review.depthDeep')}</span>
                  </div>
                  <button
                    onClick={() => onAnalyze(requestedDepth, true)}
                    disabled={analyzing}
                    className="btn-primary mt-3 w-full text-sm"
                  >
                    <Sparkles className="h-4 w-4" />
                    {analyzing ? analyzingLabel : `${t('review.reanalyze')} (depth ${requestedDepth})`}
                  </button>
                  {analyzing && analyzeProgress && <AnalysisProgressBar progress={analyzeProgress} className="mt-2" />}
                </div>
              )}

              {/* Tabbed workspace — Moves / AI report / Key moments / Engine / Coach.
                  This is the ONLY tabbed surface on the page: engine lines moved in
                  here (previously a peer card) so there is one mental model, not three. */}
              <div ref={tabsRef} className="card overflow-hidden scroll-mt-2">
                <div className="flex items-center gap-0.5 border-b border-chesscom-100 bg-chesscom-50/40 px-1 dark:border-chesscom-700 dark:bg-chesscom-900/40 sm:gap-1 sm:px-2">
                  <TabBtn
                    active={tab === 'moves'}
                    onClick={() => setTab('moves')}
                    icon={ListOrdered}
                    label={t('review.moves', { defaultValue: 'Moves' })}
                  />
                  <TabBtn
                    active={tab === 'report'}
                    onClick={() => setTab('report')}
                    icon={FileText}
                    label={t('review.gameReport', { defaultValue: 'AI report' })}
                  />
                  <TabBtn
                    active={tab === 'moments'}
                    onClick={() => setTab('moments')}
                    icon={Sparkles}
                    label={t('review.keyMoments', { defaultValue: 'Key moments' })}
                  />
                  <button
                    onClick={() => setShowDepthControl((s) => !s)}
                    className="btn-ghost ml-auto p-1.5"
                    title={t('review.depth')}
                  >
                    <SettingsIcon className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="p-3">
                  {tab === 'moves' && pick && (
                    <div className="mb-2 flex items-center gap-1.5 rounded-lg border border-gold-500/40 bg-gold-50/60 px-2 py-1.5 text-xs dark:bg-gold-700/10">
                      <span className="min-w-0 flex-1 truncate">
                        <span className="font-semibold">{t(`classification.${pick.classification}`)}</span>
                        <span className="text-chesscom-500">
                          {' '}
                          · {pick.side === 'both' ? t('review.pickBoth', { defaultValue: 'both sides' }) : t(`review.${pick.side}`)}
                        </span>
                      </span>
                      <span className="font-mono tabular-nums text-chesscom-500">
                        {pickIndex >= 0 ? pickIndex + 1 : '–'}/{pickedPlies.length}
                      </span>
                      <button onClick={() => stepPick(-1)} className="btn-ghost p-1" title={t('review.prev')}>
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <button onClick={() => stepPick(1)} className="btn-ghost p-1" title={t('review.next')}>
                        <ChevronRight className="h-4 w-4" />
                      </button>
                      <button onClick={() => setPick(null)} className="btn-ghost p-1" title={t('common.close', { defaultValue: 'Close' })}>
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                  {tab === 'moves' && move && (
                    <MoveExplanation
                      move={move}
                      userColor={game.user_color ?? null}
                      coachConfigured={coachConfigured}
                      coachRequest={coachReq}
                      playFrom={playOn ?? undefined}
                    />
                  )}
                  {tab === 'moves' && (
                    <MoveList
                      moves={analysis.moves.map((m) => ({ ply: m.ply, san: m.san, classification: m.classification }))}
                      current={ply}
                      onSelect={setPly}
                      phaseSplit={analysis.phase_split}
                      highlight={pickedSet}
                      maxHeight={typeof window !== 'undefined' && window.innerWidth < 768 ? 320 : 460}
                    />
                  )}
                  {tab === 'report' && (
                    <GameReportPanel
                      gameId={gameId}
                      initial={reviewProse}
                      onMomentJump={setPly}
                      onGenerated={setReviewProse}
                      userColor={game.user_color ?? null}
                    />
                  )}
                  {tab === 'moments' && (
                    <KeyMomentsList
                      items={analysis.key_moments.map((m) => {
                        const proseHit = reviewProse?.key_moments.find((p) => p.ply === m.ply);
                        return {
                          ply: m.ply,
                          side: m.side,
                          san: m.san,
                          classification: m.classification,
                          cp_loss: m.cp_loss,
                          win_pct_delta: m.win_pct_delta,
                          best_san: m.best_san,
                          title: proseHit?.title,
                          prose: proseHit?.prose,
                          mine: game.user_color ? m.side === game.user_color : undefined,
                        };
                      })}
                      current={ply}
                      onSelect={setPly}
                    />
                  )}
                </div>
              </div>

              <LinesPanel
                enabled={linesEnabled}
                onToggle={() => setLinesEnabled((s) => !s)}
                lines={lines}
                loading={linesLoading}
                error={linesError}
                playedUci={positions[ply + 1] ? (positions[ply + 1]!.from ?? '') + (positions[ply + 1]!.to ?? '') : null}
                onAdvance={() => setPly((p) => Math.min(positions.length - 1, p + 1))}
                onHover={setLinesHover}
              />

              <ThreatPanel fen={currentFen} currentCpWhite={currentEvalCp} />

              <ExplorerPanel fen={currentFen} onPreview={setExplorerHover} />

              <GameMetaToolbar
                toolbar={toolbar}
                onFlip={onFlip}
              />

              <ExportRow
                pgn={game.pgn}
                fen={pos?.fen ?? ''}
                fileBase={`${(game.white || 'white').replace(/[^A-Za-z0-9]+/g, '_')}_vs_${(game.black || 'black').replace(/[^A-Za-z0-9]+/g, '_')}`}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function GameMetaToolbar({
  toolbar,
  onFlip,
}: {
  toolbar: ReviewToolbarProps;
  onFlip: () => void;
}) {
  const { t } = useTranslation();
  const {
    linkCopied,
    onShare,
    isStarred,
    onToggleBookmark,
    showNotes,
    setShowNotes,
    notesDraft,
    setNotesDraft,
    onSaveNotes,
    notesSavedAt,
    notesOriginal,
  } = toolbar;

  return (
    <div className="card overflow-hidden">
      <div className="flex flex-wrap items-center gap-1 px-2 py-1.5">
        <button
          onClick={onToggleBookmark}
          className={`btn-ghost px-2 py-1 text-xs ${isStarred ? 'text-gold-600 dark:text-gold-400' : ''}`}
          title={t('shortcuts.bookmark', { defaultValue: 'Toggle bookmark' })}
        >
          <Star className={`h-3.5 w-3.5 ${isStarred ? 'fill-gold-500' : ''}`} />
          {isStarred ? t('review.starred', { defaultValue: 'Starred' }) : t('review.star', { defaultValue: 'Star' })}
        </button>
        <button
          onClick={onFlip}
          className="btn-ghost px-2 py-1 text-xs"
          title={t('shortcuts.flipBoard', { defaultValue: 'Flip board' })}
        >
          <FlipVertical2 className="h-3.5 w-3.5" /> {t('review.flip', { defaultValue: 'Flip' })}
        </button>
        <button
          onClick={onShare}
          className="btn-ghost px-2 py-1 text-xs"
          title={t('shortcuts.share', { defaultValue: 'Copy link to position' })}
        >
          {linkCopied ? <Check className="h-3.5 w-3.5 text-board-dark" /> : <Share2 className="h-3.5 w-3.5" />}
          {linkCopied ? t('common.copied') : t('review.share', { defaultValue: 'Share position' })}
        </button>
        <button
          onClick={() => setShowNotes((s) => !s)}
          className={`btn-ghost ml-auto px-2 py-1 text-xs ${showNotes ? 'text-chesscom-900 dark:text-chesscom-100' : ''}`}
          title={t('review.notes', { defaultValue: 'Notes' })}
        >
          <NotebookPen className="h-3.5 w-3.5" />
          {t('review.notes', { defaultValue: 'Notes' })}
          {notesOriginal && !showNotes && <span className="ml-0.5 inline-block h-1.5 w-1.5 rounded-full bg-gold-500" />}
        </button>
      </div>
      {showNotes && (
        <div className="border-t border-chesscom-200 p-2 dark:border-chesscom-700">
          <textarea
            value={notesDraft}
            onChange={(e) => setNotesDraft(e.target.value)}
            onBlur={() => {
              if (notesDraft !== notesOriginal) onSaveNotes();
            }}
            placeholder={t('review.notesPlaceholder', { defaultValue: 'Your private notes on this game…' })}
            className="input min-h-[88px] w-full resize-y text-sm"
          />
          <div className="mt-1 flex items-center justify-between text-[11px] text-chesscom-400">
            <span>{t('review.notesPrivate', { defaultValue: 'Only you can see this.' })}</span>
            <span>
              {notesSavedAt
                ? t('common.saved', { defaultValue: 'Saved' })
                : notesDraft !== notesOriginal
                ? t('review.notesUnsaved', { defaultValue: 'Click outside to save' })
                : ''}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

function PlayerHeader({
  name,
  accuracy,
  elo,
  side,
  fen,
  highlighted,
}: {
  name: string;
  accuracy?: number;
  elo?: number | null;
  side: 'white' | 'black';
  fen: string;
  highlighted?: boolean;
}) {
  return (
    <div
      className={`flex items-center justify-between rounded-md px-3 py-2 shadow-soft transition-colors ${
        highlighted
          ? 'border-l-4 border-gold-500 bg-white dark:bg-chesscom-800 text-chesscom-900 dark:text-chesscom-100'
          : 'bg-white text-chesscom-900 dark:bg-chesscom-800/70 dark:text-chesscom-100'
      }`}
    >
      <div className="flex min-w-0 items-center gap-2">
        <span
          className={`h-3 w-3 rounded-full ${
            side === 'white' ? 'bg-white border border-chesscom-300' : 'bg-chesscom-900 border border-chesscom-700'
          }`}
        />
        <span className="truncate text-sm font-semibold">{name}</span>
        {elo != null && <span className="font-mono text-xs font-semibold tabular-nums text-chesscom-500">({elo})</span>}
      </div>
      <div className="flex items-center gap-3">
        <CapturedPieces fen={fen} side={side} />
        {accuracy != null && (
          <span className="font-mono text-sm font-bold tabular-nums">
            {accuracy.toFixed(1)}
            <span className="text-xs opacity-70">%</span>
          </span>
        )}
      </div>
    </div>
  );
}

function TabBtn({
  active,
  onClick,
  icon: Icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ElementType;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      title={label}
      aria-label={label}
      className={`relative flex items-center gap-1 px-2 py-2 text-xs font-medium transition-colors sm:gap-1.5 sm:px-3 ${
        active ? 'text-chesscom-900 dark:text-chesscom-100' : 'text-chesscom-500 hover:text-chesscom-900 dark:hover:text-chesscom-100'
      }`}
    >
      <Icon className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
      <span className="hidden sm:inline">{label}</span>
      {active && <span className="absolute inset-x-1 -bottom-px h-0.5 rounded-full bg-gold-500 sm:inset-x-2" />}
    </button>
  );
}

function ExportRow({ pgn, fen, fileBase }: { pgn: string; fen: string; fileBase: string }) {
  const { t } = useTranslation();
  const [copied, setCopied] = useState<'fen' | 'pgn' | null>(null);

  async function copy(kind: 'fen' | 'pgn', text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(kind);
      setTimeout(() => setCopied(null), 1400);
    } catch {
      // Clipboard API may be denied; silently no-op.
    }
  }

  function downloadPgn() {
    const blob = new Blob([pgn], { type: 'application/x-chess-pgn' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${fileBase}.pgn`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="card flex flex-wrap items-center gap-2 p-2 text-xs">
      <button onClick={() => copy('fen', fen)} className="btn-ghost px-2 py-1 text-xs" title={t('review.copyFenTitle')}>
        {copied === 'fen' ? <Check className="h-3.5 w-3.5 text-board-dark" /> : <Copy className="h-3.5 w-3.5" />}
        {copied === 'fen' ? t('common.copied') : `${t('common.copy')} FEN`}
      </button>
      <button onClick={() => copy('pgn', pgn)} className="btn-ghost px-2 py-1 text-xs" title={t('review.copyPgnTitle')}>
        {copied === 'pgn' ? <Check className="h-3.5 w-3.5 text-board-dark" /> : <Copy className="h-3.5 w-3.5" />}
        {copied === 'pgn' ? t('common.copied') : `${t('common.copy')} PGN`}
      </button>
      <button onClick={downloadPgn} className="btn-ghost px-2 py-1 text-xs" title={t('review.downloadPgnTitle')}>
        <Download className="h-3.5 w-3.5" />
        {t('common.download')}
      </button>
    </div>
  );
}

function LinesPanel({
  enabled,
  onToggle,
  lines,
  loading,
  error,
  playedUci,
  onAdvance,
  onHover,
}: {
  enabled: boolean;
  onToggle: () => void;
  lines: EngineLine[];
  loading: boolean;
  error: boolean;
  playedUci: string | null;
  onAdvance: () => void;
  onHover: (l: EngineLine | null) => void;
}) {
  const { t } = useTranslation();
  return (
    <div className="card overflow-hidden">
      <div className="flex items-center gap-1 border-b border-chesscom-100 bg-chesscom-50/40 px-3 py-2 dark:border-chesscom-700 dark:bg-chesscom-900/40">
        <Search className="h-3.5 w-3.5 text-chesscom-500" />
        <span className="text-xs font-semibold uppercase tracking-wider text-chesscom-500 dark:text-chesscom-300">
          {t('review.lines', { defaultValue: 'Engine lines' })}
        </span>
        <button
          onClick={onToggle}
          className={`btn-ghost ml-auto px-2 py-1 text-xs ${enabled ? 'text-board-dark' : ''}`}
        >
          {enabled
            ? t('review.linesHide', { defaultValue: 'Hide' })
            : t('review.linesShow', { defaultValue: 'Show top engine lines' })}
        </button>
      </div>
      {enabled && (
        <div className="space-y-1 p-2">
          {loading && lines.length === 0 && (
            <div className="flex items-center gap-2 px-2 py-3 text-xs text-chesscom-500">
              <Loader2 className="h-3.5 w-3.5 animate-spin" /> {t('review.linesFetching', { defaultValue: 'fetching…' })}
            </div>
          )}
          {!loading && !error && lines.length === 0 && (
            <div className="px-2 py-3 text-xs text-chesscom-400">—</div>
          )}
          {error && <div className="px-2 py-3 text-xs text-chesscom-400">—</div>}
          {lines.map((l) => {
            const isPlayed = playedUci != null && playedUci.length >= 4 && l.uci.slice(0, 4) === playedUci.slice(0, 4);
            const pv = l.pv_san.slice(0, 6).join(' ');
            return (
              <button
                key={l.multipv}
                onClick={() => {
                  if (isPlayed) onAdvance();
                }}
                onMouseEnter={() => onHover(l)}
                onMouseLeave={() => onHover(null)}
                className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs transition-colors ${
                  isPlayed
                    ? 'cursor-pointer bg-board-dark/10 hover:bg-board-dark/15'
                    : 'cursor-default hover:bg-chesscom-50 dark:hover:bg-chesscom-900/40'
                }`}
              >
                <span
                  className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                    l.multipv === 1
                      ? 'bg-gold-500/20 text-gold-600'
                      : 'bg-chesscom-100 text-chesscom-500 dark:bg-chesscom-800'
                  }`}
                >
                  {l.multipv}
                </span>
                <span className="w-12 shrink-0 font-mono text-xs font-semibold tabular-nums">
                  {l.mate != null ? (l.mate > 0 ? `#${l.mate}` : `-#${Math.abs(l.mate)}`) : fmtCp(l.cp)}
                </span>
                <span className="w-12 shrink-0 truncate font-mono font-semibold text-chesscom-900 dark:text-chesscom-100">
                  {l.san}
                </span>
                <span className="min-w-0 flex-1 truncate font-mono text-[11px] text-chesscom-500">{pv}</span>
                {isPlayed && (
                  <span className="shrink-0 text-[10px] uppercase text-board-dark">
                    {t('review.linesPlayed', { defaultValue: 'played' })}
                  </span>
                )}
              </button>
            );
          })}
          {loading && lines.length > 0 && (
            <div className="flex items-center gap-2 px-2 pt-1 text-[11px] text-chesscom-400">
              <Loader2 className="h-3 w-3 animate-spin" /> {t('review.linesRefreshing', { defaultValue: 'refreshing…' })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function AnalysisProgressBar({
  progress,
  className = '',
}: {
  progress: AnalysisProgress;
  className?: string;
}) {
  return (
    <div className={`space-y-1 ${className}`}>
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress.percent}
        className="h-2 w-full overflow-hidden rounded-full bg-chesscom-200 dark:bg-chesscom-700"
      >
        <div
          className="h-full rounded-full bg-accent-500 transition-[width] duration-300"
          style={{ width: `${progress.percent}%` }}
        />
      </div>
      <div className="text-right font-mono text-[11px] tabular-nums text-chesscom-500">
        {progress.done} / {progress.total}
      </div>
    </div>
  );
}

function fmtCp(cp: number | null | undefined): string {
  if (cp == null) return '0.00';
  if (cp >= 9000) return '#';
  if (cp <= -9000) return '-#';
  const sign = cp > 0 ? '+' : cp < 0 ? '−' : '';
  return `${sign}${(Math.abs(cp) / 100).toFixed(2)}`;
}
