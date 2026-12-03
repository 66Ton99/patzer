import type { ReactNode } from 'react';
import { clsx } from 'clsx';
import { Icon, type IconTone } from './Icon';

export type PageWidth = 'sm' | 'md' | '2xl' | '3xl' | '4xl' | '5xl' | '6xl' | '7xl' | 'full';
export type PageGap = 0 | 4 | 5 | 6;

const WIDTH_CLASSES: Record<PageWidth, string> = {
  sm: 'mx-auto max-w-sm',
  md: 'mx-auto max-w-md',
  '2xl': 'mx-auto max-w-2xl',
  '3xl': 'mx-auto max-w-3xl',
  '4xl': 'mx-auto max-w-4xl',
  '5xl': 'mx-auto max-w-5xl',
  '6xl': 'mx-auto max-w-6xl',
  '7xl': 'mx-auto max-w-7xl',
  full: '',
};

const GAP_CLASSES: Record<PageGap, string> = {
  0: '',
  4: 'space-y-4',
  5: 'space-y-5',
  6: 'space-y-6',
};

export interface PageProps {
  width?: PageWidth;
  gap?: PageGap;
  bottomPad?: boolean | '24' | '24-lg-0';
  pulse?: boolean;
  title?: ReactNode;
  titleIcon?: string;
  titleIconTone?: IconTone;
  subtitle?: ReactNode;
  actions?: ReactNode;
  headerStyle?: 'page' | 'large' | 'admin';
  headerGap?: 2 | 3;
  headerRowAlways?: boolean;
  children: ReactNode;
  className?: never;
}

export function Page({
  width = '5xl',
  gap = 5,
  bottomPad = false,
  pulse = false,
  title,
  titleIcon,
  titleIconTone = 'board',
  subtitle,
  actions,
  headerStyle = 'page',
  headerGap = 2,
  headerRowAlways = false,
  children,
}: PageProps) {
  const wrapCls = clsx(
    WIDTH_CLASSES[width],
    pulse && 'animate-pulse',
    GAP_CLASSES[gap],
    bottomPad === true && 'pb-20',
    bottomPad === '24' && 'pb-24',
    bottomPad === '24-lg-0' && 'pb-24 lg:pb-0',
  );

  return (
    <div className={wrapCls || undefined}>
      {(title || subtitle || actions) && (
        headerStyle === 'admin' ? (
          <div className="mb-6 flex items-center justify-between">
            {title && <h1 className="text-2xl font-bold">{title}</h1>}
            {actions}
          </div>
        ) : headerStyle === 'large' ? (
          <header>
            {title && <h1 className="text-3xl font-bold tracking-tight">{title}</h1>}
            {subtitle && <p className="mt-1 text-sm text-ink-500">{subtitle}</p>}
          </header>
        ) : (
          <header
            className={clsx(
              (actions || headerRowAlways) &&
                clsx(
                  'flex flex-col sm:flex-row sm:items-end sm:justify-between',
                  headerGap === 3 ? 'gap-3' : 'gap-2',
                ),
            ) || undefined}
          >
            <div>
              {title && (
                <h1 className={clsx('page-h1', titleIcon && 'flex items-center gap-2')}>
                  {titleIcon && <Icon name={titleIcon} size="xl" tone={titleIconTone} />}
                  {title}
                </h1>
              )}
              {subtitle && <p className="page-sub">{subtitle}</p>}
            </div>
            {actions}
          </header>
        )
      )}
      {children}
    </div>
  );
}
