import type { ReactNode, Ref } from 'react';
import { Link } from 'react-router-dom';
import { clsx } from 'clsx';
import CapturedPieces from '../CapturedPieces';
import { Icon } from './Icon';

export function ReviewSkeleton(_props: { className?: never }) {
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

export interface ReviewTopBarProps {
  backLabel: string;
  white: string;
  black: string;
  result: string;
  fromPositionLabel?: string | null;
  className?: never;
}

export function ReviewTopBar({
  backLabel,
  white,
  black,
  result,
  fromPositionLabel,
}: ReviewTopBarProps) {
  return (
    <div className="mb-3 flex items-center justify-between gap-3">
      <Link to="/review" className="btn-ghost text-sm shrink-0">
        <Icon name="ChevronLeft" size="md" />
        {backLabel}
      </Link>
      <div className="min-w-0 truncate text-right text-sm text-chesscom-500">
        <span className="font-medium text-chesscom-900 dark:text-chesscom-100">{white}</span> vs{' '}
        <span className="font-medium text-chesscom-900 dark:text-chesscom-100">{black}</span>
        <span className="ml-2">· {result}</span>
        {fromPositionLabel && (
          <span className="ml-2 rounded-full bg-chesscom-100 px-2 py-0.5 text-[11px] dark:bg-chesscom-800">
            {fromPositionLabel}
          </span>
        )}
      </div>
    </div>
  );
}

export interface ReviewWorkspaceProps {
  topBar: ReactNode;
  boardColumn: ReactNode;
  rightRail: ReactNode;
  className?: never;
}

export function ReviewWorkspace({ topBar, boardColumn, rightRail }: ReviewWorkspaceProps) {
  return (
    <div className="mx-auto max-w-7xl">
      {topBar}
      <div className="flex flex-col gap-4 lg:flex-row lg:gap-5 lg:max-h-[calc(100vh-11rem)] lg:overflow-hidden">
        <div className="mx-auto w-full lg:mx-0 lg:flex-1 lg:max-w-[760px]">{boardColumn}</div>
        <div className="min-w-0 space-y-3 lg:w-[380px] lg:flex-initial lg:max-w-md lg:min-h-0 lg:overflow-y-auto lg:pr-1">
          {rightRail}
        </div>
      </div>
    </div>
  );
}

export function ReviewBoardRow({ children }: { children: ReactNode; className?: never }) {
  return <div className="relative my-2 flex items-stretch justify-center gap-2">{children}</div>;
}

export interface ReviewPlayerHeaderProps {
  name: string;
  accuracy?: number;
  elo?: number | null;
  side: 'white' | 'black';
  fen: string;
  highlighted?: boolean;
  className?: never;
}

export function ReviewPlayerHeader({
  name,
  accuracy,
  elo,
  side,
  fen,
  highlighted = false,
}: ReviewPlayerHeaderProps) {
  return (
    <div
      className={clsx(
        'flex items-center justify-between rounded-md px-3 py-2 shadow-soft transition-colors',
        highlighted
          ? 'border-l-4 border-gold-500 bg-white dark:bg-chesscom-800 text-chesscom-900 dark:text-chesscom-100'
          : 'bg-white text-chesscom-900 dark:bg-chesscom-800/70 dark:text-chesscom-100',
      )}
    >
      <div className="flex min-w-0 items-center gap-2">
        <span
          className={clsx(
            'h-3 w-3 rounded-full',
            side === 'white' ? 'bg-white border border-chesscom-300' : 'bg-chesscom-900 border border-chesscom-700',
          )}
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

export interface ReviewEvalStripProps {
  moveLabel?: ReactNode;
  bestHint?: string | null;
  startingLabel: string;
  evalText: string;
  className?: never;
}

export function ReviewEvalStrip({
  moveLabel,
  bestHint,
  startingLabel,
  evalText,
}: ReviewEvalStripProps) {
  return (
    <div className="mt-2 flex items-center justify-between rounded-lg bg-white px-3 py-2 text-sm shadow-soft dark:bg-chesscom-800">
      <div className="min-w-0 truncate text-chesscom-500">
        {moveLabel ? (
          <>
            <span className="font-medium text-chesscom-900 dark:text-chesscom-100">{moveLabel}</span>
            {bestHint && <span className="ml-2 text-xs text-chesscom-400">{bestHint}</span>}
          </>
        ) : (
          <span className="italic">{startingLabel}</span>
        )}
      </div>
      <div className="font-mono text-base font-semibold tabular-nums">{evalText}</div>
    </div>
  );
}

export interface ReviewStepControlsProps {
  ply: number;
  maxPly: number;
  firstTitle: string;
  prevTitle: string;
  nextTitle: string;
  lastTitle: string;
  onFirst: () => void;
  onPrev: () => void;
  onNext: () => void;
  onLast: () => void;
  className?: never;
}

export function ReviewStepControls({
  ply,
  maxPly,
  firstTitle,
  prevTitle,
  nextTitle,
  lastTitle,
  onFirst,
  onPrev,
  onNext,
  onLast,
}: ReviewStepControlsProps) {
  return (
    <div className="mt-3 flex items-center justify-center gap-1.5 sm:gap-2">
      <button onClick={onFirst} className="btn-secondary h-10 w-10 p-0 sm:h-12 sm:w-12" title={firstTitle}>
        <Icon name="ChevronsLeft" size="lg" />
      </button>
      <button onClick={onPrev} className="btn-secondary h-10 w-10 p-0 sm:h-12 sm:w-12" title={prevTitle}>
        <Icon name="ChevronLeft" size="lg" />
      </button>
      <div className="flex h-10 min-w-[5rem] items-center justify-center rounded-xl bg-chesscom-100 px-3 text-sm font-mono tabular-nums dark:bg-chesscom-800 sm:h-12 sm:min-w-[5.5rem]">
        {ply} / {maxPly}
      </div>
      <button onClick={onNext} className="btn-secondary h-10 w-10 p-0 sm:h-12 sm:w-12" title={nextTitle}>
        <Icon name="ChevronRight" size="lg" />
      </button>
      <button onClick={onLast} className="btn-secondary h-10 w-10 p-0 sm:h-12 sm:w-12" title={lastTitle}>
        <Icon name="ChevronsRight" size="lg" />
      </button>
    </div>
  );
}

export interface AnalysisProgressBlockProps {
  percent: number;
  done: number;
  total: number;
  topMargin?: 2;
  className?: never;
}

export function AnalysisProgressBlock({ percent, done, total, topMargin }: AnalysisProgressBlockProps) {
  return (
    <div className={clsx('space-y-1', topMargin === 2 && 'mt-2')}>
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className="h-2 w-full overflow-hidden rounded-full bg-chesscom-200 dark:bg-chesscom-700"
      >
        <div
          className="h-full rounded-full bg-accent-500 transition-[width] duration-300"
          style={{ width: `${percent}%` }}
        />
      </div>
      <div className="text-right font-mono text-[11px] tabular-nums text-chesscom-500">
        {done} / {total}
      </div>
    </div>
  );
}

export interface ReviewTabSpec<T extends string> {
  value: T;
  icon: string;
  label: string;
}

export interface ReviewTabsCardProps<T extends string> {
  tabsRef: Ref<HTMLDivElement>;
  activeTab: T;
  tabs: readonly ReviewTabSpec<T>[];
  onSelectTab: (tab: T) => void;
  depthTitle: string;
  onToggleDepth: () => void;
  pickBanner?: {
    classificationLabel: string;
    sideLabel: string;
    indexText: ReactNode;
    prevTitle: string;
    nextTitle: string;
    closeTitle: string;
    onPrev: () => void;
    onNext: () => void;
    onClear: () => void;
  } | null;
  children: ReactNode;
  className?: never;
}

export function ReviewTabsCard<T extends string>({
  tabsRef,
  activeTab,
  tabs,
  onSelectTab,
  depthTitle,
  onToggleDepth,
  pickBanner,
  children,
}: ReviewTabsCardProps<T>) {
  return (
    <div ref={tabsRef} className="card overflow-hidden scroll-mt-2">
      <div className="flex items-center gap-0.5 border-b border-chesscom-100 bg-chesscom-50/40 px-1 dark:border-chesscom-700 dark:bg-chesscom-900/40 sm:gap-1 sm:px-2">
        {tabs.map((tb) => {
          const active = activeTab === tb.value;
          return (
            <button
              key={tb.value}
              onClick={() => onSelectTab(tb.value)}
              title={tb.label}
              aria-label={tb.label}
              className={clsx(
                'relative flex items-center gap-1 px-2 py-2 text-xs font-medium transition-colors sm:gap-1.5 sm:px-3',
                active
                  ? 'text-chesscom-900 dark:text-chesscom-100'
                  : 'text-chesscom-500 hover:text-chesscom-900 dark:hover:text-chesscom-100',
              )}
            >
              <Icon name={tb.icon} size="md-sm-sm" />
              <span className="hidden sm:inline">{tb.label}</span>
              {active && <span className="absolute inset-x-1 -bottom-px h-0.5 rounded-full bg-gold-500 sm:inset-x-2" />}
            </button>
          );
        })}
        <button onClick={onToggleDepth} className="btn-ghost ml-auto p-1.5" title={depthTitle}>
          <Icon name="Settings" size="sm" />
        </button>
      </div>
      <div className="p-3">
        {pickBanner && (
          <div className="mb-2 flex items-center gap-1.5 rounded-lg border border-gold-500/40 bg-gold-50/60 px-2 py-1.5 text-xs dark:bg-gold-700/10">
            <span className="min-w-0 flex-1 truncate">
              <span className="font-semibold">{pickBanner.classificationLabel}</span>
              <span className="text-chesscom-500"> · {pickBanner.sideLabel}</span>
            </span>
            <span className="font-mono tabular-nums text-chesscom-500">{pickBanner.indexText}</span>
            <button onClick={pickBanner.onPrev} className="btn-ghost p-1" title={pickBanner.prevTitle}>
              <Icon name="ChevronLeft" size="md" />
            </button>
            <button onClick={pickBanner.onNext} className="btn-ghost p-1" title={pickBanner.nextTitle}>
              <Icon name="ChevronRight" size="md" />
            </button>
            <button onClick={pickBanner.onClear} className="btn-ghost p-1" title={pickBanner.closeTitle}>
              <Icon name="X" size="md" />
            </button>
          </div>
        )}
        {children}
      </div>
    </div>
  );
}

export interface ReviewEngineLineItem {
  multipv: number;
  evalLabel: string;
  san: string;
  pv: string;
  isPlayed: boolean;
  onSelect: () => void;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
}

export interface ReviewLinesCardProps {
  title: string;
  enabled: boolean;
  toggleLabel: string;
  onToggle: () => void;
  loading: boolean;
  error: boolean;
  fetchingLabel: string;
  refreshingLabel: string;
  playedLabel: string;
  items: readonly ReviewEngineLineItem[];
  className?: never;
}

export function ReviewLinesCard({
  title,
  enabled,
  toggleLabel,
  onToggle,
  loading,
  error,
  fetchingLabel,
  refreshingLabel,
  playedLabel,
  items,
}: ReviewLinesCardProps) {
  return (
    <div className="card overflow-hidden">
      <div className="flex items-center gap-1 border-b border-chesscom-100 bg-chesscom-50/40 px-3 py-2 dark:border-chesscom-700 dark:bg-chesscom-900/40">
        <Icon name="Search" size="sm" tone="chesscom-500" />
        <span className="text-xs font-semibold uppercase tracking-wider text-chesscom-500 dark:text-chesscom-300">
          {title}
        </span>
        <button onClick={onToggle} className={clsx('btn-ghost ml-auto px-2 py-1 text-xs', enabled && 'text-board-dark')}>
          {toggleLabel}
        </button>
      </div>
      {enabled && (
        <div className="space-y-1 p-2">
          {loading && items.length === 0 && (
            <div className="flex items-center gap-2 px-2 py-3 text-xs text-chesscom-500">
              <Icon name="Loader2" size="sm" spin /> {fetchingLabel}
            </div>
          )}
          {!loading && !error && items.length === 0 && (
            <div className="px-2 py-3 text-xs text-chesscom-400">—</div>
          )}
          {error && <div className="px-2 py-3 text-xs text-chesscom-400">—</div>}
          {items.map((l) => (
            <button
              key={l.multipv}
              onClick={l.onSelect}
              onMouseEnter={l.onMouseEnter}
              onMouseLeave={l.onMouseLeave}
              className={clsx(
                'flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs transition-colors',
                l.isPlayed
                  ? 'cursor-pointer bg-board-dark/10 hover:bg-board-dark/15'
                  : 'cursor-default hover:bg-chesscom-50 dark:hover:bg-chesscom-900/40',
              )}
            >
              <span
                className={clsx(
                  'inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold',
                  l.multipv === 1
                    ? 'bg-gold-500/20 text-gold-600'
                    : 'bg-chesscom-100 text-chesscom-500 dark:bg-chesscom-800',
                )}
              >
                {l.multipv}
              </span>
              <span className="w-12 shrink-0 font-mono text-xs font-semibold tabular-nums">{l.evalLabel}</span>
              <span className="w-12 shrink-0 truncate font-mono font-semibold text-chesscom-900 dark:text-chesscom-100">
                {l.san}
              </span>
              <span className="min-w-0 flex-1 truncate font-mono text-[11px] text-chesscom-500">{l.pv}</span>
              {l.isPlayed && <span className="shrink-0 text-[10px] uppercase text-board-dark">{playedLabel}</span>}
            </button>
          ))}
          {loading && items.length > 0 && (
            <div className="flex items-center gap-2 px-2 pt-1 text-[11px] text-chesscom-400">
              <Icon name="Loader2" size="xs" spin /> {refreshingLabel}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export interface ReviewMetaToolbarCardProps {
  isStarred: boolean;
  starTitle: string;
  starLabel: string;
  onToggleStar: () => void;
  flipTitle: string;
  flipLabel: string;
  onFlip: () => void;
  linkCopied: boolean;
  shareTitle: string;
  shareLabel: string;
  onShare: () => void;
  showNotes: boolean;
  hasNotesDot: boolean;
  notesLabel: string;
  onToggleNotes: () => void;
  notesArea?: ReactNode;
  className?: never;
}

export function ReviewMetaToolbarCard({
  isStarred,
  starTitle,
  starLabel,
  onToggleStar,
  flipTitle,
  flipLabel,
  onFlip,
  linkCopied,
  shareTitle,
  shareLabel,
  onShare,
  showNotes,
  hasNotesDot,
  notesLabel,
  onToggleNotes,
  notesArea,
}: ReviewMetaToolbarCardProps) {
  return (
    <div className="card overflow-hidden">
      <div className="flex flex-wrap items-center gap-1 px-2 py-1.5">
        <button
          onClick={onToggleStar}
          className={clsx('btn-ghost px-2 py-1 text-xs', isStarred && 'text-gold-600 dark:text-gold-400')}
          title={starTitle}
        >
          <Icon name="Star" size="sm" filled={isStarred ? 'gold' : undefined} />
          {starLabel}
        </button>
        <button onClick={onFlip} className="btn-ghost px-2 py-1 text-xs" title={flipTitle}>
          <Icon name="FlipVertical2" size="sm" /> {flipLabel}
        </button>
        <button onClick={onShare} className="btn-ghost px-2 py-1 text-xs" title={shareTitle}>
          <Icon name={linkCopied ? 'Check' : 'Share2'} size="sm" tone={linkCopied ? 'board' : 'default'} />
          {shareLabel}
        </button>
        <button
          onClick={onToggleNotes}
          className={clsx('btn-ghost ml-auto px-2 py-1 text-xs', showNotes && 'text-chesscom-900 dark:text-chesscom-100')}
          title={notesLabel}
        >
          <Icon name="NotebookPen" size="sm" />
          {notesLabel}
          {hasNotesDot && <span className="ml-0.5 inline-block h-1.5 w-1.5 rounded-full bg-gold-500" />}
        </button>
      </div>
      {showNotes && <div className="border-t border-chesscom-200 p-2 dark:border-chesscom-700">{notesArea}</div>}
    </div>
  );
}

export interface ReviewExportCardProps {
  copied: 'fen' | 'pgn' | null;
  copyFenTitle: string;
  copyFenLabel: string;
  onCopyFen: () => void;
  copyPgnTitle: string;
  copyPgnLabel: string;
  onCopyPgn: () => void;
  downloadTitle: string;
  downloadLabel: string;
  onDownloadPgn: () => void;
  className?: never;
}

export function ReviewExportCard({
  copied,
  copyFenTitle,
  copyFenLabel,
  onCopyFen,
  copyPgnTitle,
  copyPgnLabel,
  onCopyPgn,
  downloadTitle,
  downloadLabel,
  onDownloadPgn,
}: ReviewExportCardProps) {
  return (
    <div className="card flex flex-wrap items-center gap-2 p-2 text-xs">
      <button onClick={onCopyFen} className="btn-ghost px-2 py-1 text-xs" title={copyFenTitle}>
        <Icon name={copied === 'fen' ? 'Check' : 'Copy'} size="sm" tone={copied === 'fen' ? 'board' : 'default'} />
        {copyFenLabel}
      </button>
      <button onClick={onCopyPgn} className="btn-ghost px-2 py-1 text-xs" title={copyPgnTitle}>
        <Icon name={copied === 'pgn' ? 'Check' : 'Copy'} size="sm" tone={copied === 'pgn' ? 'board' : 'default'} />
        {copyPgnLabel}
      </button>
      <button onClick={onDownloadPgn} className="btn-ghost px-2 py-1 text-xs" title={downloadTitle}>
        <Icon name="Download" size="sm" />
        {downloadLabel}
      </button>
    </div>
  );
}
