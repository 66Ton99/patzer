import type { ReactNode } from 'react';
import { clsx } from 'clsx';

export type CardVariant = 'default' | 'hover' | 'subtle' | 'outline';
export type CardPadding = 'none' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'empty' | 'empty-lg';
export type CardTone = 'default' | 'completed' | 'expired' | 'wrong' | 'solved';

const PADDING_CLASSES: Record<CardPadding, string> = {
  none: '',
  sm: 'p-3',
  md: 'p-4',
  lg: 'p-5',
  xl: 'p-6',
  '2xl': 'p-6 sm:p-8',
  empty: 'p-10',
  'empty-lg': 'p-12',
};

const TONE_CLASSES: Record<CardTone, string> = {
  default: '',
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
  space?: 3 | 4;
  centered?: boolean;
  divide?: boolean;
  relative?: boolean;
  fullWidth?: boolean;
  maxWidth?: 'md';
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
  divide = false,
  relative = false,
  fullWidth = false,
  maxWidth,
  children,
}: CardProps) {
  const baseCls =
    variant === 'hover'
      ? 'card-hover'
      : variant === 'subtle'
      ? 'rounded-xl border border-ink-200 bg-ink-50/50 dark:border-ink-700 dark:bg-ink-900/30'
      : variant === 'outline'
      ? 'rounded-xl border border-chesscom-200 bg-white dark:border-chesscom-700 dark:bg-chesscom-800'
      : 'card';

  const cls = clsx(
    baseCls,
    relative && 'relative',
    overflow === 'hidden' && 'overflow-hidden',
    overflow === 'auto' && 'max-h-full overflow-y-auto',
    fullWidth && 'w-full',
    maxWidth === 'md' && 'max-w-md',
    divide && 'divide-y divide-ink-100 dark:divide-ink-800',
    centered && 'flex flex-col items-center text-center',
    gap === 2 && 'gap-2',
    gap === 3 && 'gap-3',
    gap === 4 && 'gap-4',
    space === 3 && 'space-y-3',
    space === 4 && 'space-y-4',
    PADDING_CLASSES[padding],
    shadow === 'lift' && 'shadow-lift',
    TONE_CLASSES[tone],
  );

  return <Tag className={cls}>{children}</Tag>;
}
