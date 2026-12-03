import type React from 'react';
import { clsx } from 'clsx';
import * as Icons from 'lucide-react';

export type IconSize =
  | 'xs'
  | 'sm'
  | 'md'
  | 'md-sm-sm'
  | 'lg'
  | 'xl'
  | '2xl'
  | '3xl'
  | '4xl'
  | 'hero';

export type IconTone =
  | 'default'
  | 'board'
  | 'gold'
  | 'gold-600'
  | 'gold-300'
  | 'accent'
  | 'bad'
  | 'mistake'
  | 'move-mistake'
  | 'brilliant'
  | 'green'
  | 'amber'
  | 'amber-700'
  | 'muted'
  | 'chesscom-200'
  | 'chesscom-300'
  | 'chesscom-500'
  | 'chesscom-600'
  | 'ink-400'
  | 'ink-500';

const SIZE_CLASSES: Record<IconSize, string> = {
  xs: 'h-3 w-3',
  sm: 'h-3.5 w-3.5',
  md: 'h-4 w-4',
  'md-sm-sm': 'h-4 w-4 sm:h-3.5 sm:w-3.5',
  lg: 'h-5 w-5',
  xl: 'h-6 w-6',
  '2xl': 'h-7 w-7',
  '3xl': 'h-8 w-8',
  '4xl': 'h-10 w-10',
  hero: 'h-24 w-24',
};

const TONE_CLASSES: Record<IconTone, string> = {
  default: '',
  board: 'text-board-dark',
  gold: 'text-gold-500',
  'gold-600': 'text-gold-600',
  'gold-300': 'text-gold-300',
  accent: 'text-accent-600',
  bad: 'text-bad',
  mistake: 'text-mistake',
  'move-mistake': 'text-move-mistake',
  brilliant: 'text-move-brilliant',
  green: 'text-green-500',
  amber: 'text-amber-600',
  'amber-700': 'text-amber-700/70',
  muted: 'text-chesscom-400',
  'chesscom-200': 'text-chesscom-200 dark:text-chesscom-600',
  'chesscom-300': 'text-chesscom-300',
  'chesscom-500': 'text-chesscom-500',
  'chesscom-600': 'text-gold-600',
  'ink-400': 'text-ink-400',
  'ink-500': 'text-ink-500',
};

export interface IconProps {
  name: string;
  fallback?: string;
  size?: IconSize;
  tone?: IconTone;
  spin?: boolean;
  shrink?: boolean;
  filled?: 'current' | 'gold';
  inline?: boolean;
  offsetTop?: '0.5' | 'px';
  placement?: 'input-left-3' | 'input-left-2.5';
  nudgeOnGroupHover?: boolean;
  'aria-hidden'?: boolean;
  className?: never;
}

function resolveLucideIcon(name: string, fallback?: string): React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }> | null {
  const registry = Icons as unknown as Record<string, unknown>;
  const pick = registry[name] ?? (fallback ? registry[fallback] : undefined);
  if (typeof pick === 'function' || (pick && typeof pick === 'object')) {
    return pick as React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
  }
  return null;
}

export function Icon({
  name,
  fallback,
  size = 'md',
  tone = 'default',
  spin = false,
  shrink = false,
  filled,
  inline = false,
  offsetTop,
  placement,
  nudgeOnGroupHover = false,
  'aria-hidden': ariaHidden,
}: IconProps) {
  const Glyph = resolveLucideIcon(name, fallback);
  if (!Glyph) return null;
  const cls = clsx(
    placement === 'input-left-3' && 'pointer-events-none absolute left-3 top-1/2 -translate-y-1/2',
    placement === 'input-left-2.5' && 'pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2',
    inline && 'mr-1 inline',
    offsetTop === '0.5' && 'mt-0.5',
    offsetTop === 'px' && 'mt-px',
    SIZE_CLASSES[size],
    shrink && 'shrink-0',
    spin && 'animate-spin',
    filled === 'current' && 'fill-current',
    filled === 'gold' && 'fill-gold-500',
    TONE_CLASSES[tone],
    nudgeOnGroupHover && 'transition-transform group-hover:translate-x-0.5',
  );
  return <Glyph className={cls || undefined} aria-hidden={ariaHidden} />;
}
