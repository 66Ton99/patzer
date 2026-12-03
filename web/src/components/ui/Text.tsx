import type { ReactNode } from 'react';
import { clsx } from 'clsx';

export type TextElement = 'p' | 'span' | 'div' | 'code' | 'kbd';
export type TextSize = '2xs' | '11' | 'xs' | '13' | 'sm' | 'base' | 'lg' | 'xl' | '2xl' | '4xl';
export type TextWeight = 'normal' | 'medium' | 'semibold' | 'bold';
export type TextTone =
  | 'default'
  | 'primary'
  | 'secondary'
  | 'secondary-bright'
  | 'muted'
  | 'subtle'
  | 'faint'
  | 'faint-dark'
  | 'chesscom-800'
  | 'chesscom-600'
  | 'chesscom-600-300'
  | 'ink-600'
  | 'ink-500'
  | 'ink-400'
  | 'board'
  | 'gold'
  | 'gold-300'
  | 'gold-700'
  | 'accent'
  | 'green'
  | 'green-300'
  | 'red-300'
  | 'bad'
  | 'mistake'
  | 'brilliant'
  | 'amber'
  | 'amber-solid'
  | 'amber-600'
  | 'white'
  | 'white-80'
  | 'white-75'
  | 'white-70'
  | 'white-60'
  | 'white-55'
  | 'white-50'
  | 'white-40';

const SIZE_CLASSES: Record<TextSize, string> = {
  '2xs': 'text-[10px]',
  '11': 'text-[11px]',
  xs: 'text-xs',
  '13': 'text-[13px]',
  sm: 'text-sm',
  base: 'text-base',
  lg: 'text-lg',
  xl: 'text-xl',
  '2xl': 'text-2xl',
  '4xl': 'text-4xl',
};

const WEIGHT_CLASSES: Record<TextWeight, string> = {
  normal: '',
  medium: 'font-medium',
  semibold: 'font-semibold',
  bold: 'font-bold',
};

const TONE_CLASSES: Record<TextTone, string> = {
  default: '',
  primary: 'text-chesscom-900 dark:text-chesscom-100',
  secondary: 'text-chesscom-700 dark:text-chesscom-200',
  'secondary-bright': 'text-chesscom-700 dark:text-chesscom-100',
  muted: 'text-chesscom-500',
  subtle: 'text-chesscom-400',
  faint: 'text-chesscom-300',
  'faint-dark': 'text-chesscom-300 dark:text-chesscom-600',
  'chesscom-800': 'text-chesscom-800 dark:text-chesscom-100',
  'chesscom-600': 'text-chesscom-600 dark:text-chesscom-200',
  'chesscom-600-300': 'text-chesscom-600 dark:text-chesscom-300',
  'ink-600': 'text-ink-600 dark:text-ink-300',
  'ink-500': 'text-ink-500',
  'ink-400': 'text-ink-400',
  board: 'text-board-dark',
  gold: 'text-gold-600',
  'gold-300': 'text-gold-300',
  'gold-700': 'text-gold-700 dark:text-gold-300',
  accent: 'text-accent-600',
  green: 'text-green-500',
  'green-300': 'text-green-300',
  'red-300': 'text-red-300',
  bad: 'text-bad',
  mistake: 'text-mistake',
  brilliant: 'text-move-brilliant',
  amber: 'text-amber-700/80 dark:text-amber-500/80',
  'amber-solid': 'text-amber-600',
  'amber-600': 'text-amber-600 dark:text-amber-400',
  white: 'text-white',
  'white-80': 'text-white/80',
  'white-75': 'text-white/75',
  'white-70': 'text-white/70',
  'white-60': 'text-white/60',
  'white-55': 'text-white/55',
  'white-50': 'text-white/50',
  'white-40': 'text-white/40',
};

export interface TextProps {
  as?: TextElement;
  variant?: 'body' | 'pageSub' | 'sectionTitle' | 'sectionDesc' | 'label';
  size?: TextSize;
  weight?: TextWeight;
  tone?: TextTone;
  mono?: boolean;
  tabular?: boolean;
  uppercase?: boolean;
  capitalize?: boolean;
  italic?: boolean;
  tracking?: 'tight' | 'wide' | 'wider' | '0.14em' | '0.16em' | '0.18em';
  leading?: 'tight' | 'relaxed';
  truncate?: boolean;
  clamp?: 1 | 2;
  align?: 'left' | 'center' | 'right';
  maxWidth?: 'md' | 'xl';
  topMargin?: '0.5' | '1' | '2' | '4';
  bottomMargin?: '1' | '1.5' | '2' | '3';
  leftMargin?: '1' | 'auto';
  xMargin?: '1' | '1.5';
  pad?: 'empty-row' | 'py-4' | 'py-6' | 'soft-note' | 'px-3-py-1.5' | 'px-2-py-3';
  block?: boolean;
  flex1?: boolean;
  inlineRow?: boolean;
  hiddenBelowSm?: boolean;
  srOnly?: boolean;
  role?: 'alert' | 'status';
  title?: string;
  children?: ReactNode;
  className?: never;
}

export function Text({
  as: Tag = 'p',
  variant,
  size,
  weight = 'normal',
  tone = 'default',
  mono = false,
  tabular = false,
  uppercase = false,
  capitalize = false,
  italic = false,
  tracking,
  leading,
  truncate = false,
  clamp,
  align,
  maxWidth,
  topMargin,
  bottomMargin,
  leftMargin,
  xMargin,
  pad,
  block = false,
  flex1 = false,
  inlineRow = false,
  hiddenBelowSm = false,
  srOnly = false,
  role,
  title,
  children,
}: TextProps) {
  const cls = clsx(
    srOnly && 'sr-only',
    hiddenBelowSm && 'hidden sm:inline',
    block && 'block',
    inlineRow && 'inline-flex items-center gap-1',
    flex1 && 'flex-1',
    pad === 'empty-row' && 'px-4 py-6',
    pad === 'py-4' && 'py-4',
    pad === 'py-6' && 'py-6',
    pad === 'soft-note' && 'rounded-md bg-chesscom-50/70 p-3 dark:bg-chesscom-900/40',
    pad === 'px-3-py-1.5' && 'px-3 py-1.5',
    pad === 'px-2-py-3' && 'px-2 py-3',
    topMargin === '0.5' && 'mt-0.5',
    topMargin === '1' && 'mt-1',
    topMargin === '2' && 'mt-2',
    topMargin === '4' && 'mt-4',
    bottomMargin === '1' && 'mb-1',
    bottomMargin === '1.5' && 'mb-1.5',
    bottomMargin === '2' && 'mb-2',
    bottomMargin === '3' && 'mb-3',
    leftMargin === '1' && 'ml-1',
    leftMargin === 'auto' && 'ml-auto',
    xMargin === '1' && 'mx-1',
    xMargin === '1.5' && 'mx-1.5',
    variant === 'pageSub' && 'page-sub',
    variant === 'sectionTitle' && 'section-title',
    variant === 'sectionDesc' && 'section-desc',
    variant === 'label' && 'label',
    maxWidth === 'md' && 'max-w-md',
    maxWidth === 'xl' && 'max-w-xl',
    truncate && 'truncate',
    clamp === 1 && 'line-clamp-1',
    clamp === 2 && 'line-clamp-2',
    align === 'left' && 'text-left',
    align === 'center' && 'text-center',
    align === 'right' && 'text-right',
    mono && 'font-mono',
    size && SIZE_CLASSES[size],
    WEIGHT_CLASSES[weight],
    uppercase && 'uppercase',
    capitalize && 'capitalize',
    italic && 'italic',
    tracking === 'tight' && 'tracking-tight',
    tracking === 'wide' && 'tracking-wide',
    tracking === 'wider' && 'tracking-wider',
    tracking === '0.14em' && 'tracking-[0.14em]',
    tracking === '0.16em' && 'tracking-[0.16em]',
    tracking === '0.18em' && 'tracking-[0.18em]',
    leading === 'tight' && 'leading-tight',
    leading === 'relaxed' && 'leading-relaxed',
    tabular && 'tabular-nums',
    TONE_CLASSES[tone],
  );
  return (
    <Tag className={cls || undefined} role={role} title={title}>
      {children}
    </Tag>
  );
}
