import type { ReactNode } from 'react';
import { clsx } from 'clsx';
import { Icon } from './Icon';

export type BannerTone = 'bad' | 'bad-md' | 'amber' | 'amber-sm' | 'amber-wait' | 'board';

const TONE_CLASSES: Record<BannerTone, string> = {
  bad: 'rounded-lg border border-bad/30 bg-bad/10 px-3 py-2 text-sm text-bad',
  'bad-md': 'rounded-md border border-bad/30 bg-bad/10 px-4 py-2 text-sm text-bad',
  amber:
    'flex items-start gap-2 rounded-xl border border-amber-300/50 bg-amber-50 px-3 py-2 text-sm text-amber-700 dark:border-amber-700/40 dark:bg-amber-900/20 dark:text-amber-300',
  'amber-sm':
    'flex items-start gap-2 rounded-xl border border-amber-300/50 bg-amber-50 px-3 py-2 text-xs text-amber-700 dark:border-amber-700/40 dark:bg-amber-900/20 dark:text-amber-300',
  'amber-wait':
    'flex items-center gap-2 rounded-lg bg-amber-500/10 px-3 py-2.5 text-sm text-amber-700 dark:text-amber-400',
  board:
    'rounded-md border border-board-dark/30 bg-board-dark/10 px-4 py-2 text-sm text-board-dark dark:text-chesscom-100',
};

export interface ErrorBannerProps {
  tone?: BannerTone;
  role?: 'alert' | 'status';
  live?: 'assertive' | 'polite';
  icon?: string;
  iconSpin?: boolean;
  inlineIcon?: boolean;
  bottomMargin?: 3;
  children: ReactNode;
  className?: never;
}

export function ErrorBanner({
  tone = 'bad',
  role,
  live,
  icon,
  iconSpin = false,
  inlineIcon = false,
  bottomMargin,
  children,
}: ErrorBannerProps) {
  return (
    <div role={role} aria-live={live} className={clsx(bottomMargin === 3 && 'mb-3', TONE_CLASSES[tone])}>
      {icon && (
        <Icon
          name={icon}
          size={tone === 'amber-sm' ? 'sm' : 'md'}
          spin={iconSpin}
          inline={inlineIcon}
          offsetTop={inlineIcon || tone === 'amber-wait' ? undefined : '0.5'}
          shrink={!inlineIcon && tone !== 'amber-wait'}
        />
      )}
      {children}
    </div>
  );
}
