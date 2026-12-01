import type { ReactNode } from 'react';
import { clsx } from 'clsx';
import { Icon, type IconTone, type IconSize } from './Icon';

export type HeadingLevel = 1 | 2 | 3;
export type HeadingSize = 'xs' | 'sm' | 'base' | 'lg' | 'xl' | '2xl' | '2xl-3xl' | '3xl' | 'page';
export type HeadingTone = 'default' | 'primary' | 'muted' | 'subtle' | 'board';

const SIZE_CLASSES: Record<HeadingSize, string> = {
  xs: 'text-xs font-semibold',
  sm: 'text-sm font-semibold',
  base: 'text-base font-semibold',
  lg: 'text-lg font-semibold',
  xl: 'text-xl font-bold',
  '2xl': 'text-2xl font-bold',
  '2xl-3xl': 'text-2xl font-bold tracking-tight sm:text-3xl',
  '3xl': 'text-3xl font-bold tracking-tight',
  page: 'page-h1',
};

const TONE_CLASSES: Record<HeadingTone, string> = {
  default: '',
  primary: 'text-chesscom-900 dark:text-chesscom-100',
  muted: 'text-chesscom-500',
  subtle: 'text-chesscom-400',
  board: 'text-board-dark',
};

export interface HeadingProps {
  level?: HeadingLevel;
  size?: HeadingSize;
  tone?: HeadingTone;
  tracking?: 'tight' | 'wider';
  uppercase?: boolean;
  truncate?: boolean;
  bottomMargin?: '2' | '3';
  icon?: string;
  iconSize?: IconSize;
  iconTone?: IconTone;
  gap?: '1.5' | '2' | '2.5';
  children?: ReactNode;
  className?: never;
}

export function Heading({
  level = 2,
  size = 'lg',
  tone = 'default',
  tracking,
  uppercase = false,
  truncate = false,
  bottomMargin,
  icon,
  iconSize = 'md',
  iconTone = 'default',
  gap = '2',
  children,
}: HeadingProps) {
  const Tag = (`h${level}` as const);
  const cls = clsx(
    bottomMargin === '2' && 'mb-2',
    bottomMargin === '3' && 'mb-3',
    truncate && 'truncate',
    SIZE_CLASSES[size],
    icon && clsx('flex items-center', gap === '1.5' ? 'gap-1.5' : gap === '2.5' ? 'gap-2.5' : 'gap-2'),
    uppercase && 'uppercase',
    tracking === 'tight' && 'tracking-tight',
    tracking === 'wider' && 'tracking-wider',
    TONE_CLASSES[tone],
  );
  return (
    <Tag className={cls || undefined}>
      {icon && <Icon name={icon} size={iconSize} tone={iconTone} />}
      {children}
    </Tag>
  );
}
