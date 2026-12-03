import type { KeyboardEventHandler, MouseEventHandler, ReactNode } from 'react';
import { clsx } from 'clsx';
import { Icon } from './Icon';

export type BoardThemeName = 'green' | 'wood' | 'blue' | string;

export interface BoardFrameProps {
  theme?: BoardThemeName;
  variant?: 'bare' | 'train' | 'lab' | 'setup-mini' | 'review' | 'play';
  headerLeft?: ReactNode;
  headerRight?: ReactNode;
  browsingBanner?: string | null;
  children: ReactNode;
  className?: never;
}

export function BoardFrame({
  theme = 'green',
  variant = 'bare',
  headerLeft,
  headerRight,
  browsingBanner,
  children,
}: BoardFrameProps) {
  const resolvedTheme = theme || (variant === 'play' ? 'wood' : 'green');
  if (variant === 'train') {
    return (
      <div className={clsx('mx-auto w-full lg:flex-1 lg:max-w-[640px]', `board-theme-${resolvedTheme}`)}>
        {(headerLeft || headerRight) && (
          <div className="mb-2 flex items-center justify-between rounded-md bg-white px-3 py-2 text-xs shadow-soft dark:bg-chesscom-800">
            {headerLeft}
            {headerRight}
          </div>
        )}
        {children}
      </div>
    );
  }
  if (variant === 'lab') {
    return <div className={clsx('mx-auto w-full max-w-[640px]', `board-theme-${resolvedTheme}`)}>{children}</div>;
  }
  if (variant === 'setup-mini') {
    return <div className={clsx('w-40 shrink-0 self-center', `board-theme-${resolvedTheme}`)}>{children}</div>;
  }
  if (variant === 'review') {
    return (
      <div className={clsx('relative aspect-square w-full min-w-0', `board-theme-${resolvedTheme}`, 'lg:max-w-[calc(100vh-24rem)]')}>
        {children}
      </div>
    );
  }
  if (variant === 'play') {
    return (
      <div className={clsx('relative aspect-square w-full min-w-0', `board-theme-${resolvedTheme}`, 'lg:max-w-[calc(100vh-26rem)]')}>
        {children}
        {browsingBanner && (
          <div className="pointer-events-none absolute left-1/2 top-3 z-20 -translate-x-1/2 rounded-full bg-amber-500/90 px-3 py-1 text-xs font-semibold text-white shadow-lift">
            {browsingBanner}
          </div>
        )}
      </div>
    );
  }
  return <div className={`board-theme-${resolvedTheme}`}>{children}</div>;
}

export function PlayedArrowSwatch(_props: { className?: never }) {
  return <span aria-hidden="true" className="h-1 w-5 shrink-0 rounded bg-[#882020]" />;
}

export interface LabEngineLineRowProps {
  rank: number;
  evalLabel: string;
  evalTone: 'board' | 'mistake' | 'neutral';
  san: string;
  uci: string;
  tailText?: string;
  onPlay: () => void;
  className?: never;
}

export function LabEngineLineRow({
  rank,
  evalLabel,
  evalTone,
  san,
  uci,
  tailText,
  onPlay,
}: LabEngineLineRowProps) {
  const toneCls =
    evalTone === 'board'
      ? 'text-board-dark'
      : evalTone === 'mistake'
      ? 'text-mistake'
      : 'text-chesscom-700 dark:text-chesscom-200';
  return (
    <div className="flex items-start gap-2 px-3 py-2 text-xs">
      <span className="mt-0.5 font-mono text-[11px] tabular-nums text-chesscom-400">{rank}.</span>
      <span className={clsx('mt-0.5 w-12 shrink-0 font-mono text-xs tabular-nums', toneCls)}>{evalLabel}</span>
      <div className="min-w-0 flex-1">
        <button
          onClick={onPlay}
          className="rounded bg-chesscom-100 px-1.5 py-0.5 font-mono text-xs font-semibold text-chesscom-900 hover:bg-gold-500/20 dark:bg-chesscom-700 dark:text-chesscom-100"
          title={uci}
        >
          {san}
        </button>
        {tailText && <span className="ml-2 font-mono text-xs tabular-nums text-chesscom-500">{tailText}</span>}
      </div>
    </div>
  );
}

export interface LabHistoryCardProps {
  title: string;
  count: number;
  startLabel: string;
  activeIndex: number;
  items: { ply: number; label: string }[];
  onSelectPly: (ply: number) => void;
  className?: never;
}

export function LabHistoryCard({
  title,
  count,
  startLabel,
  activeIndex,
  items,
  onSelectPly,
}: LabHistoryCardProps) {
  return (
    <div className="card overflow-hidden">
      <div className="flex items-center gap-2 border-b border-chesscom-200 px-3 py-2 dark:border-chesscom-700">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-chesscom-500">{title}</h2>
        <span className="text-[11px] text-chesscom-400">{count}</span>
      </div>
      <div className="max-h-60 overflow-y-auto p-2">
        <button
          onClick={() => onSelectPly(0)}
          className={clsx(
            'w-full rounded px-2 py-1 text-left text-xs font-mono tabular-nums',
            activeIndex === 0
              ? 'bg-gold-500/15 text-chesscom-900 dark:text-chesscom-100'
              : 'text-chesscom-500 hover:bg-chesscom-100/60 dark:hover:bg-chesscom-700/40',
          )}
        >
          {startLabel}
        </button>
        {items.map((item) => {
          const isActive = activeIndex === item.ply;
          return (
            <button
              key={item.ply - 1}
              onClick={() => onSelectPly(item.ply)}
              className={clsx(
                'w-full rounded px-2 py-1 text-left text-xs font-mono tabular-nums',
                isActive
                  ? 'bg-gold-500/15 text-chesscom-900 dark:text-chesscom-100'
                  : 'text-chesscom-600 hover:bg-chesscom-100/60 dark:text-chesscom-200 dark:hover:bg-chesscom-700/40',
              )}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export interface TreeItemRowProps {
  depth: number;
  selected: boolean;
  hasChildren: boolean;
  expanded: boolean;
  onSelect: () => void;
  onToggle: () => void;
  rightSlot: ReactNode;
  children: ReactNode;
  subRows?: ReactNode;
  prunedHint?: ReactNode;
  className?: never;
}

export function TreeItemRow({
  depth,
  selected,
  hasChildren,
  expanded,
  onSelect,
  onToggle,
  rightSlot,
  children,
  subRows,
  prunedHint,
}: TreeItemRowProps) {
  const handleKeyDown: KeyboardEventHandler<HTMLDivElement> = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelect();
    }
  };
  const handleToggle: MouseEventHandler<HTMLButtonElement> = (e) => {
    e.stopPropagation();
    if (hasChildren) onToggle();
  };

  return (
    <div>
      <div
        role="button"
        tabIndex={0}
        onClick={onSelect}
        onKeyDown={handleKeyDown}
        className={clsx(
          'group flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm transition-colors',
          selected
            ? 'bg-gold-500/15 text-chesscom-900 dark:text-chesscom-100'
            : 'text-chesscom-700 hover:bg-chesscom-100/60 dark:text-chesscom-200 dark:hover:bg-chesscom-700/40',
        )}
        style={{ paddingLeft: `${8 + depth * 14}px` }}
      >
        <button
          type="button"
          onClick={handleToggle}
          className="flex h-4 w-4 shrink-0 items-center justify-center rounded text-chesscom-400 hover:text-chesscom-700 dark:hover:text-chesscom-200"
          aria-label={expanded ? 'collapse' : 'expand'}
        >
          {hasChildren ? <Icon name={expanded ? 'ChevronDown' : 'ChevronRight'} size="sm" /> : null}
        </button>
        {children}
        <span className="ml-auto flex shrink-0 items-center gap-2">{rightSlot}</span>
      </div>

      {hasChildren && expanded && (
        <div>
          {subRows}
          {prunedHint && (
            <div
              className="text-xs italic text-chesscom-400"
              style={{ paddingLeft: `${8 + (depth + 1) * 14 + 18}px` }}
            >
              {prunedHint}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
