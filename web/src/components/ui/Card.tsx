import type { ReactNode } from 'react';
import { clsx } from 'clsx';
import { Icon } from './Icon';

export type CardVariant = 'default' | 'hover' | 'subtle' | 'outline' | 'ink-empty';
export type CardPadding = 'none' | 'xs-2' | 'sm' | 'md' | 'md-lg' | 'lg' | 'lg-xl' | 'xl' | 'xl-8' | '2xl' | 'empty' | 'empty-lg';
export type CardTone = 'default' | 'active' | 'completed' | 'expired' | 'wrong' | 'solved';

const PADDING_CLASSES: Record<CardPadding, string> = {
  none: '',
  'xs-2': 'p-2',
  sm: 'p-3',
  md: 'p-4',
  'md-lg': 'p-4 sm:p-5',
  lg: 'p-5',
  'lg-xl': 'p-5 sm:p-6',
  xl: 'p-6',
  'xl-8': 'p-8',
  '2xl': 'p-6 sm:p-8',
  empty: 'p-10',
  'empty-lg': 'p-12',
};

const TONE_CLASSES: Record<CardTone, string> = {
  default: '',
  active: 'border-chesscom-200 dark:border-chesscom-700',
  completed: 'border-gold-500/60',
  expired: 'border-chesscom-300 dark:border-chesscom-700 opacity-70',
  wrong: 'border-move-mistake bg-move-mistake/5',
  solved: 'border-board-dark bg-board-dark/5',
};

export interface CardProps {
  as?: 'div' | 'section' | 'header' | 'aside';
  variant?: CardVariant;
  padding?: CardPadding;
  tone?: CardTone;
  overflow?: 'hidden' | 'auto';
  shadow?: 'lift';
  gap?: 2 | 3 | 4;
  space?: 2 | 3 | 4 | 6;
  centered?: boolean;
  justifyCenter?: boolean;
  rowSmCenter?: boolean;
  groupRow?: boolean;
  skeletonRow?: boolean;
  emptyMessage?: boolean;
  emptySubtle?: boolean;
  emptyMistake?: boolean;
  inlineMessage?: boolean;
  mistakeMessage?: boolean;
  divide?: boolean | 'chesscom';
  relative?: boolean;
  fullWidth?: boolean;
  maxWidth?: 'md';
  textSize?: 'xs';
  watermarkIcon?: string;
  children?: ReactNode;
  className?: never;
}

export function Card({
  as: Tag = 'div',
  variant = 'default',
  padding = 'none',
  tone = 'default',
  overflow,
  shadow,
  gap,
  space,
  centered = false,
  justifyCenter = false,
  rowSmCenter = false,
  groupRow = false,
  skeletonRow = false,
  emptyMessage = false,
  emptySubtle = false,
  emptyMistake = false,
  inlineMessage = false,
  mistakeMessage = false,
  divide = false,
  relative = false,
  fullWidth = false,
  maxWidth,
  textSize,
  watermarkIcon,
  children,
}: CardProps) {
  const baseCls =
    variant === 'hover'
      ? 'card-hover'
      : variant === 'subtle'
      ? 'rounded-xl border border-ink-200 bg-ink-50/50 dark:border-ink-700 dark:bg-ink-900/30'
      : variant === 'outline'
      ? 'rounded-xl border border-chesscom-200 bg-white dark:border-chesscom-700 dark:bg-chesscom-800'
      : variant === 'ink-empty'
      ? 'rounded-xl bg-ink-100 p-4 text-center text-sm text-ink-500 dark:bg-ink-800'
      : 'card';

  const cls = clsx(
    baseCls,
    groupRow && 'group relative flex items-center gap-3 p-3 sm:gap-4 sm:p-4',
    skeletonRow && 'flex h-16 animate-pulse items-center gap-3',
    rowSmCenter && 'flex flex-col sm:flex-row sm:items-center',
    inlineMessage && 'flex items-center text-sm text-chesscom-500',
    mistakeMessage && 'text-sm text-mistake',
    relative && 'relative',
    overflow === 'hidden' && 'overflow-hidden',
    overflow === 'auto' && 'max-h-full overflow-y-auto',
    fullWidth && 'w-full',
    maxWidth === 'md' && 'max-w-md',
    divide === true && 'divide-y divide-ink-100 dark:divide-ink-800',
    divide === 'chesscom' && 'divide-y divide-chesscom-100 dark:divide-chesscom-700',
    centered && 'flex flex-col items-center text-center',
    justifyCenter && 'justify-center',
    gap === 2 && 'gap-2',
    gap === 3 && 'gap-3',
    gap === 4 && 'gap-4',
    space === 2 && 'space-y-2',
    space === 3 && 'space-y-3',
    space === 4 && 'space-y-4',
    space === 6 && 'space-y-6',
    PADDING_CLASSES[padding],
    textSize === 'xs' && 'text-xs',
    emptyMessage && 'text-center text-sm text-chesscom-500',
    emptySubtle && 'text-center text-sm text-chesscom-400',
    emptyMistake && 'text-center text-sm text-move-mistake',
    shadow === 'lift' && 'shadow-lift',
    TONE_CLASSES[tone],
  );

  return (
    <Tag className={cls}>
      {watermarkIcon && (
        <div className="pointer-events-none absolute -right-6 -top-6 text-gold-500/15">
          <Icon name={watermarkIcon} size="hero" />
        </div>
      )}
      {children}
    </Tag>
  );
}
