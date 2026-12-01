import type { ReactNode } from 'react';
import { clsx } from 'clsx';

export type StackElement =
  | 'div'
  | 'header'
  | 'footer'
  | 'aside'
  | 'nav'
  | 'section'
  | 'span'
  | 'ul'
  | 'ol'
  | 'li';

export type StackGap = 0 | 0.5 | 1 | 1.5 | 2 | 2.5 | 3 | 4 | 5 | 6;
export type StackAlign = 'start' | 'center' | 'end' | 'baseline' | 'stretch';
export type StackJustify = 'start' | 'center' | 'end' | 'between' | 'around';

const GAP_CLASSES: Record<StackGap, string> = {
  0: '',
  0.5: 'gap-0.5',
  1: 'gap-1',
  1.5: 'gap-1.5',
  2: 'gap-2',
  2.5: 'gap-2.5',
  3: 'gap-3',
  4: 'gap-4',
  5: 'gap-5',
  6: 'gap-6',
};

const SPACE_Y_CLASSES: Record<StackGap, string> = {
  0: '',
  0.5: 'space-y-0.5',
  1: 'space-y-1',
  1.5: 'space-y-1.5',
  2: 'space-y-2',
  2.5: 'space-y-2.5',
  3: 'space-y-3',
  4: 'space-y-4',
  5: 'space-y-5',
  6: 'space-y-6',
};

const ALIGN_CLASSES: Record<StackAlign, string> = {
  start: 'items-start',
  center: 'items-center',
  end: 'items-end',
  baseline: 'items-baseline',
  stretch: 'items-stretch',
};

const JUSTIFY_CLASSES: Record<StackJustify, string> = {
  start: 'justify-start',
  center: 'justify-center',
  end: 'justify-end',
  between: 'justify-between',
  around: 'justify-around',
};

export interface StackProps {
  as?: StackElement;
  direction?: 'col' | 'row' | 'inline-row' | 'col-sm-row' | 'col-lg-row' | 'row-md-col-end';
  mode?: 'flex' | 'space' | 'block';
  gap?: StackGap;
  gapX?: 2 | 3 | 5 | 6;
  gapY?: 0.5 | 1 | 2;
  align?: StackAlign;
  justify?: StackJustify;
  wrap?: boolean;
  truncate?: boolean;
  tabular?: boolean;
  flex1?: boolean;
  minW0?: boolean;
  shrink?: boolean;
  fullWidth?: boolean;
  maxWidth?: '2xl' | '5xl';
  asideWidth?: '340';
  selfStartBelowSm?: boolean;
  leading?: 'tight';
  weight?: 'semibold';
  topMargin?: '0.5' | '1' | '2' | '3' | '4' | '5';
  bottomMargin?: '1' | '2' | '3';
  textAlign?: 'left' | 'center' | 'right';
  textSize?: '11' | 'xs' | 'sm';
  mono?: boolean;
  dimmed?: boolean;
  tone?: 'muted' | 'subtle' | 'secondary' | 'ink-500' | 'white-70' | 'white-75' | 'primary-mono-bold';
  pad?: 'row';
  padY?: '1' | '2' | '4';
  padTop?: '1' | '2' | '3';
  borderBottom?: boolean;
  role?: string;
  'aria-label'?: string;
  children?: ReactNode;
  className?: never;
}

export function Stack({
  as: Tag = 'div',
  direction = 'col',
  mode = 'flex',
  gap = 0,
  gapX,
  gapY,
  align,
  justify,
  wrap = false,
  truncate = false,
  tabular = false,
  flex1 = false,
  minW0 = false,
  shrink = false,
  fullWidth = false,
  maxWidth,
  asideWidth,
  selfStartBelowSm = false,
  leading,
  weight,
  topMargin,
  bottomMargin,
  textAlign,
  textSize,
  mono = false,
  dimmed = false,
  tone,
  pad,
  padY,
  padTop,
  borderBottom = false,
  role,
  'aria-label': ariaLabel,
  children,
}: StackProps) {
  const marginAndTextCls = clsx(
    maxWidth === '2xl' && 'mx-auto max-w-2xl',
    maxWidth === '5xl' && 'mx-auto max-w-5xl',
    asideWidth === '340' && 'lg:w-[340px]',
    selfStartBelowSm && 'self-start sm:self-auto',
    leading === 'tight' && 'leading-tight',
    weight === 'semibold' && 'font-semibold',
    topMargin === '0.5' && 'mt-0.5',
    topMargin === '1' && 'mt-1',
    topMargin === '2' && 'mt-2',
    topMargin === '3' && 'mt-3',
    topMargin === '4' && 'mt-4',
    topMargin === '5' && 'mt-5',
    bottomMargin === '1' && 'mb-1',
    bottomMargin === '2' && 'mb-2',
    bottomMargin === '3' && 'mb-3',
    padTop === '1' && 'pt-1',
    padTop === '2' && 'pt-2',
    padTop === '3' && 'pt-3',
    textAlign === 'left' && 'text-left',
    textAlign === 'center' && 'text-center',
    textAlign === 'right' && 'text-right',
    truncate && 'truncate',
    mono && 'font-mono',
    tabular && 'tabular-nums',
    dimmed && 'opacity-70',
    pad === 'row' && 'px-4 py-3',
    textSize === '11' && 'text-[11px]',
    textSize === 'xs' && 'text-xs',
    textSize === 'sm' && 'text-sm',
    tone === 'muted' && 'text-chesscom-500',
    tone === 'subtle' && 'text-chesscom-400',
    tone === 'secondary' && 'text-chesscom-700 dark:text-chesscom-200',
    tone === 'ink-500' && 'text-ink-500',
    tone === 'white-70' && 'text-white/70',
    tone === 'white-75' && 'text-white/75',
    tone === 'primary-mono-bold' && 'font-mono text-sm font-bold tabular-nums text-chesscom-900 dark:text-chesscom-100',
  );

  const cls =
    mode === 'block'
      ? clsx(minW0 && 'min-w-0', flex1 && 'flex-1', shrink && 'shrink-0', fullWidth && 'w-full', marginAndTextCls)
      : mode === 'space'
      ? clsx(
          minW0 && 'min-w-0',
          flex1 && 'flex-1',
          fullWidth && 'w-full',
          marginAndTextCls,
          SPACE_Y_CLASSES[gap],
        )
      : clsx(
          marginAndTextCls,
          direction === 'inline-row' ? 'inline-flex' : 'flex',
          direction === 'col' && 'flex-col',
          direction === 'col-sm-row' && 'flex-col sm:flex-row sm:items-end sm:justify-between',
          direction === 'col-lg-row' && 'flex-col lg:flex-row',
          direction === 'row-md-col-end' && 'flex-wrap md:flex-col md:items-end',
          wrap && 'flex-wrap',
          minW0 && 'min-w-0',
          flex1 && 'flex-1',
          shrink && 'shrink-0',
          fullWidth && 'w-full',
          align && ALIGN_CLASSES[align],
          justify && JUSTIFY_CLASSES[justify],
          GAP_CLASSES[gap],
          gapX === 2 && 'gap-x-2',
          gapX === 3 && 'gap-x-3',
          gapX === 5 && 'gap-x-5',
          gapX === 6 && 'gap-x-6',
          gapY === 0.5 && 'gap-y-0.5',
          gapY === 1 && 'gap-y-1',
          gapY === 2 && 'gap-y-2',
          padY === '1' && 'py-1',
          padY === '2' && 'py-2',
          padY === '4' && 'py-4',
          padTop === '1' && 'pt-1',
          padTop === '2' && 'pt-2',
          padTop === '3' && 'pt-3',
          borderBottom && 'border-b border-chesscom-200 dark:border-chesscom-700',
        );

  return (
    <Tag className={cls || undefined} role={role} aria-label={ariaLabel}>
      {children}
    </Tag>
  );
}
