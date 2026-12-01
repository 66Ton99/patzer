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
  direction?: 'col' | 'row' | 'inline-row' | 'col-sm-row' | 'col-lg-row';
  mode?: 'flex' | 'space';
  gap?: StackGap;
  align?: StackAlign;
  justify?: StackJustify;
  wrap?: boolean;
  flex1?: boolean;
  minW0?: boolean;
  shrink?: boolean;
  fullWidth?: boolean;
  textAlign?: 'left' | 'center' | 'right';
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
  align,
  justify,
  wrap = false,
  flex1 = false,
  minW0 = false,
  shrink = false,
  fullWidth = false,
  textAlign,
  padY,
  padTop,
  borderBottom = false,
  role,
  'aria-label': ariaLabel,
  children,
}: StackProps) {
  const cls =
    mode === 'space'
      ? clsx(
          minW0 && 'min-w-0',
          flex1 && 'flex-1',
          fullWidth && 'w-full',
          SPACE_Y_CLASSES[gap],
        )
      : clsx(
          direction === 'inline-row' ? 'inline-flex' : 'flex',
          direction === 'col' && 'flex-col',
          direction === 'col-sm-row' && 'flex-col sm:flex-row sm:items-end sm:justify-between',
          direction === 'col-lg-row' && 'flex-col lg:flex-row',
          wrap && 'flex-wrap',
          minW0 && 'min-w-0',
          flex1 && 'flex-1',
          shrink && 'shrink-0',
          fullWidth && 'w-full',
          align && ALIGN_CLASSES[align],
          justify && JUSTIFY_CLASSES[justify],
          GAP_CLASSES[gap],
          padY === '1' && 'py-1',
          padY === '2' && 'py-2',
          padY === '4' && 'py-4',
          padTop === '1' && 'pt-1',
          padTop === '2' && 'pt-2',
          padTop === '3' && 'pt-3',
          borderBottom && 'border-b border-chesscom-200 dark:border-chesscom-700',
          textAlign === 'left' && 'text-left',
          textAlign === 'center' && 'text-center',
          textAlign === 'right' && 'text-right',
        );

  return (
    <Tag className={cls || undefined} role={role} aria-label={ariaLabel}>
      {children}
    </Tag>
  );
}
