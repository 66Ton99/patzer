import type { ReactNode } from 'react';
import { clsx } from 'clsx';

export type GridCols =
  | 1
  | 2
  | 3
  | 4
  | '1-sm-2'
  | '1-sm-3'
  | '2-sm-3'
  | '2-sm-4'
  | '1-md-2'
  | '1-lg-2'
  | '1-lg-3'
  | '1-sm-2-lg-3'
  | '2-lg-4'
  | '2-sm-3-lg-4'
  | 'tree'
  | 'taxonomy'
  | 'quality'
  | 'learn-hero'
  | 'item-auto'
  | 'runtime';

export type GridGap = 0 | 1 | 1.5 | 2 | 3 | 4 | 5 | 6;

const COLS_CLASSES: Record<GridCols, string> = {
  1: 'grid-cols-1',
  2: 'grid-cols-2',
  3: 'grid-cols-3',
  4: 'grid-cols-4',
  '1-sm-2': 'sm:grid-cols-2',
  '1-sm-3': 'grid-cols-1 sm:grid-cols-3',
  '2-sm-3': 'grid-cols-2 sm:grid-cols-3',
  '2-sm-4': 'grid-cols-2 sm:grid-cols-4',
  '1-md-2': 'md:grid-cols-2',
  '1-lg-2': 'lg:grid-cols-[1.1fr_1fr]',
  '1-lg-3': 'lg:grid-cols-3',
  '1-sm-2-lg-3': 'sm:grid-cols-2 lg:grid-cols-3',
  '2-lg-4': 'sm:grid-cols-2 lg:grid-cols-4',
  '2-sm-3-lg-4': 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4',
  tree: 'lg:grid-cols-[1.4fr_1fr]',
  taxonomy: 'grid-cols-[1fr_auto] items-center',
  quality: 'md:grid-cols-[1.2fr_1fr]',
  'learn-hero': 'md:grid-cols-[1fr_minmax(260px,340px)] md:items-center',
  'item-auto': 'md:grid-cols-[1fr_auto] md:items-end',
  runtime: 'grid-cols-[7rem_1fr] gap-y-1',
};

const GAP_CLASSES: Record<GridGap, string> = {
  0: '',
  1: 'gap-1',
  1.5: 'gap-1.5',
  2: 'gap-2',
  3: 'gap-3',
  4: 'gap-4',
  5: 'gap-5',
  6: 'gap-6',
};

export interface GridProps {
  as?: 'div' | 'ul';
  cols?: GridCols;
  explicitCols1?: boolean;
  gap?: GridGap;
  divide?: 'chesscom';
  textAlign?: 'center';
  textSize?: 'xs';
  topMargin?: 2;
  pulse?: boolean;
  children?: ReactNode;
  className?: never;
}

export function Grid({
  as: Tag = 'div',
  cols,
  explicitCols1 = false,
  gap = 0,
  divide,
  textAlign,
  textSize,
  topMargin,
  pulse = false,
  children,
}: GridProps) {
  const cls = clsx(
    'grid',
    pulse && 'animate-pulse',
    topMargin === 2 && 'mt-2',
    explicitCols1 && 'grid-cols-1',
    cols && COLS_CLASSES[cols],
    GAP_CLASSES[gap],
    divide === 'chesscom' && 'divide-chesscom-100 dark:divide-chesscom-700',
    textAlign === 'center' && 'text-center',
    textSize === 'xs' && 'text-xs',
  );
  return <Tag className={cls}>{children}</Tag>;
}

export interface GridCellProps {
  colSpan?: 'sm-2' | 'lg-2';
  rowCenterGap4?: boolean;
  space?: 5;
  padding?: 'none' | 'md' | 'stat-box';
  boxTone?: 'default' | 'board' | 'neutral' | 'mistake';
  textAlign?: 'center';
  children?: ReactNode;
  className?: never;
}

export function GridCell({
  colSpan,
  rowCenterGap4 = false,
  space,
  padding = 'none',
  boxTone = 'default',
  textAlign,
  children,
}: GridCellProps) {
  const cls = clsx(
    space === 5 && 'space-y-5',
    colSpan === 'sm-2' && 'sm:col-span-2',
    colSpan === 'lg-2' && 'lg:col-span-2',
    rowCenterGap4 && 'flex items-center gap-4',
    padding === 'md' && 'p-4',
    padding === 'stat-box' && 'rounded-md px-2 py-2',
    boxTone === 'board' && 'bg-board-dark/10',
    boxTone === 'neutral' && 'bg-chesscom-100/60 dark:bg-chesscom-700/40',
    boxTone === 'mistake' && 'bg-mistake/10',
    textAlign === 'center' && 'text-center',
  );
  return <div className={cls || undefined}>{children}</div>;
}
