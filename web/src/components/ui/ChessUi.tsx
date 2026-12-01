import type { KeyboardEventHandler, MouseEventHandler, ReactNode } from 'react';
import { clsx } from 'clsx';
import { Icon } from './Icon';

export type BoardThemeName = 'green' | 'wood' | 'blue' | string;

export interface BoardFrameProps {
  theme?: BoardThemeName;
  variant?: 'bare' | 'train';
  headerLeft?: ReactNode;
  headerRight?: ReactNode;
  children: ReactNode;
  className?: never;
}

export function BoardFrame({
  theme = 'green',
  variant = 'bare',
  headerLeft,
  headerRight,
  children,
}: BoardFrameProps) {
  const resolvedTheme = theme || 'green';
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
  return <div className={`board-theme-${resolvedTheme}`}>{children}</div>;
}

export function PlayedArrowSwatch(_props: { className?: never }) {
  return <span aria-hidden="true" className="h-1 w-5 shrink-0 rounded bg-[#882020]" />;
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
