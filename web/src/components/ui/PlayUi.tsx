import type React from 'react';
import type { ReactNode } from 'react';
import { clsx } from 'clsx';
import { motion, AnimatePresence, type DragControls } from 'framer-motion';
import type { Classification } from '../../types';
import { fmtClock } from '../../lib/utils';
import { Icon } from './Icon';

/* ─── PlaySetup primitives ─────────────────────────────────────────────── */

export function PlayConnectingBox({ children }: { children: ReactNode; className?: never }) {
  return <div className="mx-auto max-w-md py-12 text-center">{children}</div>;
}

export interface PlaySetupTabButtonProps {
  active: boolean;
  icon: string;
  onClick: () => void;
  children: ReactNode;
  className?: never;
}

export function PlaySetupTabButton({ active, icon, onClick, children }: PlaySetupTabButtonProps) {
  return (
    <button
      onClick={onClick}
      className={clsx(
        'flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors',
        active
          ? 'bg-chesscom-900 text-white dark:bg-chesscom-100 dark:text-chesscom-900'
          : 'bg-chesscom-100 text-chesscom-700 hover:bg-chesscom-200 dark:bg-chesscom-800 dark:text-chesscom-200 dark:hover:bg-chesscom-700',
      )}
    >
      <Icon name={icon} size="md" /> {children}
    </button>
  );
}

export interface DifficultyOptionCardProps {
  selected: boolean;
  title: string;
  description: string;
  onClick: () => void;
  className?: never;
}

export function DifficultyOptionCard({
  selected,
  title,
  description,
  onClick,
}: DifficultyOptionCardProps) {
  return (
    <button
      onClick={onClick}
      className={clsx(
        'rounded-md border p-3 text-left transition-colors',
        selected
          ? 'border-green-500 bg-green-500 text-white shadow-soft'
          : 'border-chesscom-200 bg-white hover:border-chesscom-300 dark:border-chesscom-700 dark:bg-chesscom-800 dark:hover:border-chesscom-600',
      )}
    >
      <div className="text-sm font-semibold">{title}</div>
      <div className={clsx('mt-1 text-xs', selected ? 'opacity-90' : 'text-chesscom-500')}>{description}</div>
    </button>
  );
}

export interface ChallengeItemRowProps {
  avatarEmoji: string;
  displayName: string;
  detail: ReactNode;
  actions: ReactNode;
  className?: never;
}

export function ChallengeItemRow({ avatarEmoji, displayName, detail, actions }: ChallengeItemRowProps) {
  return (
    <div className="flex items-center gap-3 p-3 text-sm">
      <span className="text-2xl">{avatarEmoji}</span>
      <div className="flex-1 min-w-0">
        <div className="truncate font-medium">{displayName}</div>
        <div className="text-xs text-ink-500">{detail}</div>
      </div>
      {actions}
    </div>
  );
}

export interface OpponentOptionItem {
  id: number;
  avatarEmoji: string;
  displayName: string;
  username: string;
  online?: boolean;
}

export interface OpponentSelectListProps {
  items: readonly OpponentOptionItem[];
  selectedId: number | null;
  onSelect: (id: number) => void;
  className?: never;
}

export function OpponentSelectList({ items, selectedId, onSelect }: OpponentSelectListProps) {
  return (
    <div className="max-h-72 space-y-1 overflow-auto">
      {items.map((u) => (
        <button
          key={u.id}
          onClick={() => onSelect(u.id)}
          className={clsx(
            'flex w-full items-center gap-3 rounded-md px-3 py-2 text-left transition-colors',
            selectedId === u.id
              ? 'bg-chesscom-900 text-white dark:bg-chesscom-100 dark:text-chesscom-900'
              : 'hover:bg-chesscom-100 dark:hover:bg-chesscom-800',
          )}
        >
          <span className="text-xl">{u.avatarEmoji}</span>
          <div className="flex-1">
            <div className="text-sm font-medium">{u.displayName}</div>
            <div className="text-xs opacity-70">@{u.username}</div>
          </div>
          <span
            className={clsx('h-2.5 w-2.5 rounded-full', u.online ? 'bg-green-500' : 'bg-chesscom-400/60')}
            title={u.online ? 'online' : 'offline'}
          />
        </button>
      ))}
    </div>
  );
}

/* ─── PlayLayout primitives ────────────────────────────────────────────── */

export interface PlayColumnsProps {
  boardColumn: ReactNode;
  sidePanel: ReactNode;
  className?: never;
}

export function PlayColumns({ boardColumn, sidePanel }: PlayColumnsProps) {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:gap-6">
      <div className="mx-auto w-full lg:mx-0 lg:flex-1 lg:max-w-[760px]">{boardColumn}</div>
      <div className="flex-1 space-y-3 lg:w-[360px] lg:flex-initial lg:max-w-md">{sidePanel}</div>
    </div>
  );
}

export interface ClockBarProps {
  timeMs: number;
  active: boolean;
  label: string;
  className?: never;
}

export function ClockBar({ timeMs, active, label }: ClockBarProps) {
  const urgent = active && timeMs > 0 && timeMs <= 30_000;
  const critical = active && timeMs > 0 && timeMs < 10_000;
  return (
    <div
      className={clsx(
        'flex items-center justify-between rounded-md px-4 transition-all',
        urgent ? 'py-2.5' : 'py-2',
        active
          ? critical
            ? 'bg-bad text-white animate-pulse-soft'
            : 'bg-green-500 text-white'
          : 'bg-chesscom-100 text-chesscom-500 dark:bg-chesscom-800 dark:text-chesscom-300',
      )}
    >
      <span className="text-xs font-semibold uppercase tracking-wide">{label}</span>
      <span
        className={clsx(
          'font-mono font-bold tabular-nums transition-all',
          urgent ? 'text-3xl leading-none tracking-tight sm:text-4xl' : 'text-lg',
        )}
        aria-live={critical ? 'assertive' : 'off'}
      >
        {fmtClock(timeMs)}
      </span>
    </div>
  );
}

export interface PlayNoticeBannerProps {
  variant: 'reconnecting' | 'opp-disconnected' | 'incoming-offer' | 'pending-offer';
  acceptLabel?: string;
  declineLabel?: string;
  onAccept?: () => void;
  onDecline?: () => void;
  children: ReactNode;
  className?: never;
}

export function PlayNoticeBanner({
  variant,
  acceptLabel,
  declineLabel,
  onAccept,
  onDecline,
  children,
}: PlayNoticeBannerProps) {
  if (variant === 'incoming-offer') {
    return (
      <div className="mb-2 flex flex-wrap items-center gap-2 rounded-xl border border-accent-500/40 bg-accent-500/10 px-3 py-2 text-sm">
        <span className="min-w-0 flex-1">{children}</span>
        <button onClick={onAccept} className="btn-primary h-9 px-3 text-sm">
          <Icon name="Check" size="md" />
          {acceptLabel}
        </button>
        <button onClick={onDecline} className="btn-secondary h-9 px-3 text-sm">
          <Icon name="X" size="md" />
          {declineLabel}
        </button>
      </div>
    );
  }

  if (variant === 'pending-offer') {
    return (
      <div className="mb-2 flex items-center gap-2 rounded-xl border border-ink-200 bg-ink-50 px-3 py-2 text-sm text-ink-500 dark:border-ink-700 dark:bg-ink-800/60">
        <Icon name="Loader2" size="sm" spin />
        {children}
      </div>
    );
  }

  return (
    <div className="mb-2 flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-sm text-amber-700 dark:text-amber-300">
      {variant === 'reconnecting' ? (
        <Icon name="Loader2" size="sm" shrink spin />
      ) : (
        <span className="inline-flex h-2 w-2 animate-pulse rounded-full bg-amber-500" />
      )}
      {children}
    </div>
  );
}

export function PlayCapturedRow({ children }: { children: ReactNode; className?: never }) {
  return <div className="my-1 flex items-center justify-between gap-2">{children}</div>;
}

export function PlayBoardCenter({ children }: { children: ReactNode; className?: never }) {
  return <div className="my-2 flex justify-center">{children}</div>;
}

export interface PlayRewindBarProps {
  currentIndex: number;
  liveIndex: number;
  isBrowsing: boolean;
  firstTitle: string;
  prevTitle: string;
  nextTitle: string;
  liveTitle: string;
  onFirst: () => void;
  onPrev: () => void;
  onNext: () => void;
  onLive: () => void;
  className?: never;
}

export function PlayRewindBar({
  currentIndex,
  liveIndex,
  isBrowsing,
  firstTitle,
  prevTitle,
  nextTitle,
  liveTitle,
  onFirst,
  onPrev,
  onNext,
  onLive,
}: PlayRewindBarProps) {
  return (
    <div className="mt-3 hidden items-center justify-center gap-1.5 sm:gap-2 lg:flex">
      <button
        onClick={onFirst}
        disabled={currentIndex === 0}
        className="btn-secondary h-10 w-10 p-0 sm:h-11 sm:w-11"
        title={firstTitle}
      >
        <Icon name="ChevronsLeft" size="lg" />
      </button>
      <button
        onClick={onPrev}
        disabled={currentIndex === 0}
        className="btn-secondary h-10 w-10 p-0 sm:h-11 sm:w-11"
        title={prevTitle}
      >
        <Icon name="ChevronLeft" size="lg" />
      </button>
      <div className="flex h-10 min-w-[5rem] items-center justify-center rounded-xl bg-ink-100 px-3 font-mono text-sm tabular-nums dark:bg-ink-800 sm:h-11 sm:min-w-[5.5rem]">
        {currentIndex} / {liveIndex}
      </div>
      <button
        onClick={onNext}
        disabled={!isBrowsing}
        className="btn-secondary h-10 w-10 p-0 sm:h-11 sm:w-11"
        title={nextTitle}
      >
        <Icon name="ChevronRight" size="lg" />
      </button>
      <button
        onClick={onLive}
        disabled={!isBrowsing}
        className={clsx('h-10 px-3 text-sm sm:h-11 sm:px-4', isBrowsing ? 'btn-primary' : 'btn-secondary')}
        title={liveTitle}
      >
        {isBrowsing ? (
          <>
            <Icon name="Radio" size="md" />
            {liveTitle}
          </>
        ) : (
          <Icon name="ChevronsRight" size="lg" />
        )}
      </button>
    </div>
  );
}

export interface PlayDesktopControlsProps {
  resignLabel: string;
  onResign: () => void;
  statusNode: ReactNode;
  flipTitle: string;
  onFlip: () => void;
  isPvP: boolean;
  offerDrawDisabled: boolean;
  offerDrawLabel: string;
  onOfferDraw: () => void;
  takebackDisabled: boolean;
  takebackLabel: string;
  onTakeback: () => void;
  hintDisabled: boolean;
  hintLoading: boolean;
  hintLabel: string;
  onHint: () => void;
  className?: never;
}

export function PlayDesktopControls({
  resignLabel,
  onResign,
  statusNode,
  flipTitle,
  onFlip,
  isPvP,
  offerDrawDisabled,
  offerDrawLabel,
  onOfferDraw,
  takebackDisabled,
  takebackLabel,
  onTakeback,
  hintDisabled,
  hintLoading,
  hintLabel,
  onHint,
}: PlayDesktopControlsProps) {
  return (
    <div className="mt-3 hidden flex-wrap items-center justify-between gap-2 lg:flex">
      <div className="flex items-center gap-3">
        <button onClick={onResign} className="btn-danger h-11 px-3 text-sm sm:px-4" aria-live="polite">
          <Icon name="Flag" size="md" />
          {resignLabel}
        </button>
        <div className="text-sm">{statusNode}</div>
      </div>
      <div className="flex flex-wrap gap-2">
        <button onClick={onFlip} className="btn-secondary h-11 px-3 text-sm sm:px-4" title={flipTitle}>
          <Icon name="FlipVertical2" size="md" />
        </button>
        {isPvP && (
          <>
            <button
              onClick={onOfferDraw}
              disabled={offerDrawDisabled}
              className="btn-secondary h-11 px-3 text-sm sm:px-4"
              title={offerDrawLabel}
            >
              <Icon name="Handshake" size="md" />
              {offerDrawLabel}
            </button>
            <button
              onClick={onTakeback}
              disabled={takebackDisabled}
              className="btn-secondary h-11 px-3 text-sm sm:px-4"
              title={takebackLabel}
            >
              <Icon name="Undo2" size="md" />
              {takebackLabel}
            </button>
          </>
        )}
        <button onClick={onHint} disabled={hintDisabled} className="btn-secondary h-11 px-3 text-sm sm:px-4">
          <Icon name={hintLoading ? 'Loader2' : 'Lightbulb'} size="md" spin={hintLoading} />
          {hintLabel}
        </button>
      </div>
    </div>
  );
}

export function PlayPhoneStatusLine({ children }: { children: ReactNode; className?: never }) {
  return <div className="mt-2 text-center text-sm lg:hidden">{children}</div>;
}

export interface PremoveChipProps {
  text: string;
  title: string;
  onClear: () => void;
  className?: never;
}

export function PremoveChip({ text, title, onClear }: PremoveChipProps) {
  return (
    <div className="mt-2 flex items-center justify-center gap-2">
      <button
        onClick={onClear}
        className="flex items-center gap-2 rounded-full border border-gold-500/50 bg-gold-500/15 px-3 py-1 text-xs font-medium text-chesscom-800 hover:bg-gold-500/25 dark:text-chesscom-100"
        title={title}
      >
        <span className="font-mono">{text}</span>
        <Icon name="X" size="sm" />
      </button>
    </div>
  );
}

const CLS_GLYPH_MAP: Record<Classification, string> = {
  brilliant: '!!',
  great: '!',
  best: '★',
  excellent: '✓',
  good: '·',
  book: '📖',
  forced: '🔒',
  inaccuracy: '?!',
  mistake: '?',
  blunder: '??',
  miss: '✗',
};

const CLS_COLOR_MAP: Record<Classification, string> = {
  brilliant: 'text-move-brilliant',
  great: 'text-move-great',
  best: 'text-move-best',
  excellent: 'text-move-excellent',
  good: 'text-move-good',
  book: 'text-move-book',
  forced: 'text-move-forced',
  inaccuracy: 'text-move-inaccuracy',
  mistake: 'text-move-mistake',
  blunder: 'text-move-blunder',
  miss: 'text-move-miss',
};

export interface PlayMoveItem {
  ply: number;
  san: string;
  uci: string;
  classification?: Classification;
}

export function PlayMovesGrid({ moves }: { moves: readonly PlayMoveItem[]; className?: never }) {
  const rows: { num: number; w?: PlayMoveItem; b?: PlayMoveItem }[] = [];
  for (let i = 0; i < moves.length; i += 2) {
    rows.push({ num: i / 2 + 1, w: moves[i], b: moves[i + 1] });
  }
  if (rows.length === 0) return <div className="text-sm text-chesscom-400">—</div>;
  return (
    <div className="grid grid-cols-[auto,1fr,1fr] gap-x-3 gap-y-1 text-sm">
      {rows.flatMap((r) => [
        <span key={`n${r.num}`} className="text-chesscom-400">
          {r.num}.
        </span>,
        <span key={`w${r.num}`} data-ply={r.w?.ply}>
          {r.w?.san ?? ''}
          {r.w?.classification && (
            <span className={clsx('ml-1 text-[11px] font-bold', CLS_COLOR_MAP[r.w.classification])}>
              {CLS_GLYPH_MAP[r.w.classification]}
            </span>
          )}
        </span>,
        <span key={`b${r.num}`} data-ply={r.b?.ply}>
          {r.b?.san ?? ''}
          {r.b?.classification && (
            <span className={clsx('ml-1 text-[11px] font-bold', CLS_COLOR_MAP[r.b.classification])}>
              {CLS_GLYPH_MAP[r.b.classification]}
            </span>
          )}
        </span>,
      ])}
    </div>
  );
}

export function PlayDesktopMovesCard({
  title,
  moves,
}: {
  title: string;
  moves: readonly PlayMoveItem[];
  className?: never;
}) {
  return (
    <div className="card hidden max-h-72 overflow-auto p-4 lg:block">
      <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-chesscom-500">{title}</h3>
      <PlayMovesGrid moves={moves} />
    </div>
  );
}

export interface PlayDismissedResultCardProps {
  visible: boolean;
  headline: string;
  showLabel: string;
  onShow: () => void;
  className?: never;
}

export function PlayDismissedResultCard({
  visible,
  headline,
  showLabel,
  onShow,
}: PlayDismissedResultCardProps) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          onClick={onShow}
          className="card-hover w-full p-3 text-left"
        >
          <div className="flex items-center justify-between gap-3 text-sm">
            <span className="font-semibold">{headline}</span>
            <span className="text-xs text-ink-500">{showLabel}</span>
          </div>
        </motion.button>
      )}
    </AnimatePresence>
  );
}

export interface PlayPhoneActionBarProps {
  phase: 'setup' | 'playing' | 'over';
  canStepBack: boolean;
  onStepBack: () => void;
  prevTitle: string;
  isBrowsing: boolean;
  onStepForwardOrLive: () => void;
  forwardOrLiveTitle: string;
  movesLabel: string;
  movesCount: number;
  movesSwipeTitle?: string;
  onOpenSheet: () => void;
  onMovesPointerDown: (e: React.PointerEvent) => void;
  onMovesPointerUp: (e: React.PointerEvent) => void;
  onMovesPointerCancel: () => void;
  hintDisabled: boolean;
  hintLoading: boolean;
  hintTitle: string;
  onHint: () => void;
  isPvP: boolean;
  moreOpen: boolean;
  moreTitle: string;
  onToggleMore: () => void;
  onCloseMore: () => void;
  flipLabel: string;
  flipTitle: string;
  onFlip: () => void;
  offerDrawDisabled: boolean;
  offerDrawLabel: string;
  onOfferDraw: () => void;
  takebackDisabled: boolean;
  takebackLabel: string;
  onTakeback: () => void;
  resignArmed: boolean;
  resignLabel: string;
  resignConfirmLabel: string;
  onResign: () => void;
  className?: never;
}

export function PlayPhoneActionBar({
  phase,
  canStepBack,
  onStepBack,
  prevTitle,
  isBrowsing,
  onStepForwardOrLive,
  forwardOrLiveTitle,
  movesLabel,
  movesCount,
  movesSwipeTitle,
  onOpenSheet,
  onMovesPointerDown,
  onMovesPointerUp,
  onMovesPointerCancel,
  hintDisabled,
  hintLoading,
  hintTitle,
  onHint,
  isPvP,
  moreOpen,
  moreTitle,
  onToggleMore,
  onCloseMore,
  flipLabel,
  flipTitle,
  onFlip,
  offerDrawDisabled,
  offerDrawLabel,
  onOfferDraw,
  takebackDisabled,
  takebackLabel,
  onTakeback,
  resignArmed,
  resignLabel,
  resignConfirmLabel,
  onResign,
}: PlayPhoneActionBarProps) {
  return (
    <div
      className="fixed inset-x-0 bottom-0 z-40 border-t border-ink-200 bg-white/95 backdrop-blur dark:border-ink-700 dark:bg-ink-900/95 lg:hidden"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div className="mx-auto flex max-w-7xl items-center gap-1.5 px-2 py-2">
        <button
          onClick={onStepBack}
          disabled={!canStepBack}
          className="btn-secondary h-11 w-11 shrink-0 p-0"
          title={prevTitle}
        >
          <Icon name="ChevronLeft" size="lg" />
        </button>
        <button
          onClick={onStepForwardOrLive}
          disabled={!isBrowsing}
          className={clsx('h-11 w-11 shrink-0 p-0', isBrowsing ? 'btn-primary' : 'btn-secondary')}
          title={forwardOrLiveTitle}
        >
          {isBrowsing ? <Icon name="ChevronRight" size="lg" /> : <Icon name="Radio" size="md" />}
        </button>
        <button
          onClick={onOpenSheet}
          onPointerDown={onMovesPointerDown}
          onPointerUp={onMovesPointerUp}
          onPointerCancel={onMovesPointerCancel}
          className="btn-secondary h-11 min-w-0 flex-1 px-2 text-sm"
          title={movesSwipeTitle}
        >
          <Icon name="ListOrdered" size="md" shrink />
          <span className="truncate">{movesLabel}</span>
          <span className="ml-1 rounded-full bg-ink-100 px-1.5 text-[11px] tabular-nums dark:bg-ink-800">
            {movesCount}
          </span>
        </button>
        {phase === 'playing' && (
          <button
            onClick={onHint}
            disabled={hintDisabled}
            className="btn-secondary h-11 w-11 shrink-0 p-0"
            title={hintTitle}
          >
            <Icon name={hintLoading ? 'Loader2' : 'Lightbulb'} size="lg" spin={hintLoading} />
          </button>
        )}
        {isPvP && phase === 'playing' ? (
          <div className="relative shrink-0">
            <button onClick={onToggleMore} className="btn-secondary h-11 w-11 p-0" title={moreTitle}>
              <Icon name="MoreHorizontal" size="lg" />
            </button>
            {moreOpen && (
              <>
                <div className="fixed inset-0 z-[41]" onClick={onCloseMore} />
                <div className="absolute bottom-full right-0 z-[42] mb-2 w-52 space-y-1 rounded-xl border border-ink-200 bg-white p-1.5 shadow-lift dark:border-ink-700 dark:bg-ink-900">
                  <button
                    onClick={() => {
                      onCloseMore();
                      onFlip();
                    }}
                    className="btn-ghost h-10 w-full justify-start px-3 text-sm"
                  >
                    <Icon name="FlipVertical2" size="md" />
                    {flipLabel}
                  </button>
                  <button
                    onClick={() => {
                      onCloseMore();
                      onOfferDraw();
                    }}
                    disabled={offerDrawDisabled}
                    className="btn-ghost h-10 w-full justify-start px-3 text-sm"
                  >
                    <Icon name="Handshake" size="md" />
                    {offerDrawLabel}
                  </button>
                  <button
                    onClick={() => {
                      onCloseMore();
                      onTakeback();
                    }}
                    disabled={takebackDisabled}
                    className="btn-ghost h-10 w-full justify-start px-3 text-sm"
                  >
                    <Icon name="Undo2" size="md" />
                    {takebackLabel}
                  </button>
                  <button
                    onClick={() => {
                      if (resignArmed) onCloseMore();
                      onResign();
                    }}
                    className="btn-ghost h-10 w-full justify-start px-3 text-sm text-bad"
                    aria-live="polite"
                  >
                    <Icon name="Flag" size="md" />
                    {resignLabel}
                  </button>
                </div>
              </>
            )}
          </div>
        ) : (
          <>
            <button onClick={onFlip} className="btn-secondary h-11 w-11 shrink-0 p-0" title={flipTitle}>
              <Icon name="FlipVertical2" size="lg" />
            </button>
            {phase === 'playing' && (
              <div className="relative shrink-0">
                {resignArmed && (
                  <span
                    role="status"
                    className="pointer-events-none absolute bottom-full right-0 mb-2 whitespace-nowrap rounded-lg bg-bad px-2.5 py-1.5 text-xs font-semibold text-white shadow-lg"
                  >
                    {resignConfirmLabel}
                  </span>
                )}
                <button
                  onClick={onResign}
                  className={clsx(
                    'btn-danger h-11 w-11 p-0',
                    resignArmed && 'ring-2 ring-bad ring-offset-2 ring-offset-white dark:ring-offset-ink-900',
                  )}
                  title={resignLabel}
                  aria-label={resignLabel}
                >
                  <Icon name="Flag" size="lg" />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export interface PlayPhoneMovesSheetProps {
  open: boolean;
  reduceMotion: boolean | null;
  dragControls: DragControls;
  onStartDrag: (e: React.PointerEvent) => void;
  onClose: () => void;
  title: string;
  closeLabel: string;
  moves: readonly PlayMoveItem[];
  className?: never;
}

export function PlayPhoneMovesSheet({
  open,
  reduceMotion,
  dragControls,
  onStartDrag,
  onClose,
  title,
  closeLabel,
  moves,
}: PlayPhoneMovesSheetProps) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[45] bg-black/40 lg:hidden"
            onClick={onClose}
          />
          <motion.div
            initial={{ y: reduceMotion ? 0 : '100%' }}
            animate={{ y: 0 }}
            exit={{ y: reduceMotion ? 0 : '100%' }}
            transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 380, damping: 36 }}
            drag={reduceMotion ? false : 'y'}
            dragControls={dragControls}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.45 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 80 || info.velocity.y > 500) onClose();
            }}
            className="fixed inset-x-0 bottom-0 z-[46] max-h-[70vh] rounded-t-2xl bg-white shadow-lift dark:bg-ink-900 lg:hidden"
            style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
          >
            <button
              type="button"
              onPointerDown={onStartDrag}
              className="flex w-full flex-col items-center pt-2 touch-none"
              aria-label={closeLabel}
            >
              <span className="h-1.5 w-10 rounded-full bg-ink-300 dark:bg-ink-600" />
            </button>

            <div
              className="flex items-center justify-between px-4 pb-2 pt-1 touch-none"
              onPointerDown={(event) => {
                if (!(event.target as HTMLElement).closest('button')) onStartDrag(event);
              }}
            >
              <h3 className="text-xs font-semibold uppercase tracking-wide text-chesscom-500">{title}</h3>
              <button
                onClick={onClose}
                onPointerDown={(event) => event.stopPropagation()}
                className="btn-ghost h-8 px-2 text-xs"
              >
                {closeLabel}
              </button>
            </div>

            <div className="max-h-[calc(70vh-4rem)] overflow-y-auto px-4 pb-4">
              <PlayMovesGrid moves={moves} />
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

export interface PlayBlunderModalProps {
  open: boolean;
  title: string;
  helpText: string;
  hintText?: string | null;
  tryAnotherLabel: string;
  playAnywayLabel: string;
  onTryAnother: () => void;
  onPlayAnyway: () => void;
  className?: never;
}

export function PlayBlunderModal({
  open,
  title,
  helpText,
  hintText,
  tryAnotherLabel,
  playAnywayLabel,
  onTryAnother,
  onPlayAnyway,
}: PlayBlunderModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[55] flex items-end justify-center bg-black/40 p-4 sm:items-center"
        >
          <motion.div
            initial={{ y: 20, scale: 0.95 }}
            animate={{ y: 0, scale: 1 }}
            exit={{ y: 20, scale: 0.95 }}
            className="card w-full max-w-md overflow-hidden shadow-lift"
          >
            <div className="flex items-center gap-3 border-b border-ink-100 bg-bad/10 px-5 py-3 dark:border-ink-700">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-bad/15 text-bad">
                <Icon name="X" size="md" />
              </div>
              <div className="font-semibold">{title}</div>
            </div>
            <div className="space-y-3 p-5 text-sm">
              <p>{helpText}</p>
              {hintText && <p className="text-ink-500">{hintText}</p>}
              <div className="flex gap-2">
                <button onClick={onTryAnother} className="btn-primary flex-1">
                  {tryAnotherLabel}
                </button>
                <button onClick={onPlayAnyway} className="btn-secondary flex-1">
                  {playAnywayLabel}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export interface PlayGameOverModalProps {
  open: boolean;
  outcome: 'win' | 'draw' | 'loss';
  emoji: string;
  headline: string;
  reasonText: string;
  promptText: string;
  closeTitle: string;
  onDismiss: () => void;
  primaryButton: ReactNode;
  secondaryButton: ReactNode;
  rematchDeclinedNote?: string | null;
  extraPlayAgainButton?: ReactNode;
  keepLookingLabel: string;
  className?: never;
}

export function PlayGameOverModal({
  open,
  outcome,
  emoji,
  headline,
  reasonText,
  promptText,
  closeTitle,
  onDismiss,
  primaryButton,
  secondaryButton,
  rematchDeclinedNote,
  extraPlayAgainButton,
  keepLookingLabel,
}: PlayGameOverModalProps) {
  const headerClass =
    outcome === 'win'
      ? 'border-accent-500/30 bg-accent-500/10 text-accent-700 dark:text-accent-300'
      : outcome === 'draw'
      ? 'border-ink-300 bg-ink-100 text-ink-700 dark:border-ink-600 dark:bg-ink-800 dark:text-ink-200'
      : 'border-bad/30 bg-bad/10 text-bad';

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onDismiss}
          className="fixed inset-0 z-[60] flex items-end justify-center bg-black/50 p-4 sm:items-center"
        >
          <motion.div
            initial={{ y: 24, scale: 0.92, opacity: 0 }}
            animate={{
              y: 0,
              scale: 1,
              opacity: 1,
              transition: { type: 'spring', stiffness: 280, damping: 26 },
            }}
            exit={{ y: 24, scale: 0.92, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="card w-full max-w-md overflow-hidden shadow-lift"
          >
            <div className={clsx('relative flex items-center gap-3 border-b px-5 py-4', headerClass)}>
              <div className="text-3xl leading-none">{emoji}</div>
              <div className="min-w-0 flex-1">
                <div className="text-xl font-bold leading-tight">{headline}</div>
                <div className="mt-0.5 text-xs opacity-80">{reasonText}</div>
              </div>
              <button
                onClick={onDismiss}
                className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink-500 hover:bg-black/5 dark:hover:bg-white/10"
                title={closeTitle}
              >
                <Icon name="X" size="md" />
              </button>
            </div>
            <div className="space-y-3 p-5">
              <p className="text-sm text-ink-600 dark:text-ink-300">{promptText}</p>
              <div className="flex flex-col gap-2 sm:flex-row">
                {primaryButton}
                {secondaryButton}
              </div>
              {rematchDeclinedNote && <p className="text-center text-xs text-ink-500">{rematchDeclinedNote}</p>}
              {extraPlayAgainButton}
              <button onClick={onDismiss} className="btn-ghost w-full text-xs text-ink-500">
                {keepLookingLabel}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
