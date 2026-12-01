import type { ReactNode } from 'react';
import { clsx } from 'clsx';
import { Icon, type IconSize } from './Icon';

export type BadgeTone =
  | 'accent'
  | 'ink'
  | 'ink-muted'
  | 'sky'
  | 'amber'
  | 'bad'
  | 'gold'
  | 'gold-mono'
  | 'chesscom'
  | 'board-tag'
  | 'amber-tag'
  | 'eco'
  | 'eco-md'
  | 'pill'
  | 'score-good'
  | 'score-bad'
  | 'score-neutral'
  | 'blunder'
  | 'miss'
  | 'neutral-tag';

const TONE_CLASSES: Record<BadgeTone, string> = {
  accent: 'badge bg-accent-100 text-accent-700',
  ink: 'badge bg-ink-100 text-ink-600 dark:bg-ink-700 dark:text-ink-200',
  'ink-muted': 'badge bg-ink-100 text-ink-500 dark:bg-ink-700 dark:text-ink-300',
  sky: 'badge bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300',
  amber: 'badge bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
  bad: 'badge bg-bad/10 text-bad',
  gold: 'badge bg-gold-500/15 text-gold-700 dark:text-gold-400',
  'gold-mono': 'badge bg-gold-500/15 font-mono tabular-nums text-gold-700 dark:text-gold-300',
  chesscom: 'badge gap-1 bg-chesscom-100 text-chesscom-500 dark:bg-chesscom-700 dark:text-chesscom-300',
  'board-tag': 'rounded bg-board-dark/15 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-board-dark',
  'amber-tag': 'ml-1 rounded bg-amber-100 px-1 text-[10px] text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
  eco: 'rounded bg-chesscom-100 px-1 py-px font-mono text-[11px] text-chesscom-600 dark:bg-chesscom-900/60 dark:text-chesscom-300',
  'eco-md': 'rounded bg-chesscom-100 px-1.5 py-0.5 font-mono text-[11px] text-chesscom-600 dark:bg-chesscom-900/60 dark:text-chesscom-300',
  pill: 'rounded-full bg-chesscom-100 px-2 py-0.5 text-[11px] dark:bg-chesscom-800',
  'score-good': 'rounded px-1.5 py-0.5 font-mono text-[11px] tabular-nums bg-board-dark/15 text-board-dark',
  'score-bad': 'rounded px-1.5 py-0.5 font-mono text-[11px] tabular-nums bg-mistake/15 text-mistake',
  'score-neutral': 'rounded px-1.5 py-0.5 font-mono text-[11px] tabular-nums bg-chesscom-100 text-chesscom-600 dark:bg-chesscom-700/40 dark:text-chesscom-300',
  blunder: 'badge bg-mistake/15 text-mistake',
  miss: 'badge bg-mistake/10 text-mistake',
  'neutral-tag': 'badge bg-chesscom-100 text-chesscom-600 dark:bg-chesscom-700/40 dark:text-chesscom-300',
};

export interface BadgeProps {
  tone: BadgeTone;
  icon?: string;
  iconSize?: IconSize;
  title?: string;
  children: ReactNode;
  className?: never;
}

export function Badge({ tone, icon, iconSize = 'xs', title, children }: BadgeProps) {
  return (
    <span className={TONE_CLASSES[tone]} title={title}>
      {icon && <Icon name={icon} size={iconSize} />}
      {children}
    </span>
  );
}

export function ResultBadge({ result }: { result: string; className?: never }) {
  const cls =
    result === 'win'
      ? 'bg-green-500/15 text-green-500'
      : result === 'loss'
      ? 'bg-bad/15 text-bad'
      : 'bg-chesscom-100 text-chesscom-500 dark:bg-chesscom-700 dark:text-chesscom-300';
  const ch = result === 'win' ? 'W' : result === 'loss' ? 'L' : 'D';
  return (
    <span className={clsx('inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-xs font-bold', cls)}>
      {ch}
    </span>
  );
}

export type IconBoxTone =
  | 'board'
  | 'gold'
  | 'expired'
  | 'mistake'
  | 'muted'
  | 'empty'
  | 'locked'
  | 'gold-ring';

const ICON_BOX_TONES: Record<IconBoxTone, string> = {
  board: 'bg-board-dark/15 text-board-dark',
  gold: 'bg-gold-500/15 text-gold-600',
  expired: 'bg-chesscom-100 text-chesscom-400 dark:bg-chesscom-700/40 dark:text-chesscom-300',
  mistake: 'bg-mistake/15 text-mistake',
  muted: 'bg-chesscom-100 text-chesscom-500 dark:bg-chesscom-700 dark:text-chesscom-300',
  empty: 'bg-chesscom-100 text-chesscom-400 dark:bg-chesscom-800',
  locked: 'bg-chesscom-100 text-chesscom-400 dark:bg-chesscom-800',
  'gold-ring': 'bg-gold-500/15 text-gold-600 ring-1 ring-gold-500/30',
};

export interface IconBoxProps {
  icon: string;
  fallback?: string;
  tone: IconBoxTone;
  boxSize?: '7' | '9' | '10' | '14';
  iconSize?: IconSize;
  rounded?: 'lg' | 'xl' | '2xl' | 'full';
  as?: 'div' | 'span';
  title?: string;
  className?: never;
}

export function IconBox({
  icon,
  fallback,
  tone,
  boxSize = '10',
  iconSize = 'md',
  rounded = 'xl',
  as: Tag = 'div',
  title,
}: IconBoxProps) {
  const cls = clsx(
    Tag === 'span' ? 'inline-flex' : 'flex',
    boxSize === '7' && 'h-7 w-7',
    boxSize === '9' && 'h-9 w-9 shrink-0',
    boxSize === '10' && 'h-10 w-10 shrink-0',
    boxSize === '14' && 'h-14 w-14',
    'items-center justify-center',
    rounded === 'lg' && 'rounded-lg',
    rounded === 'xl' && 'rounded-xl',
    rounded === '2xl' && 'rounded-2xl',
    rounded === 'full' && 'rounded-full',
    ICON_BOX_TONES[tone],
  );
  return (
    <Tag className={cls} title={title}>
      <Icon name={icon} fallback={fallback} size={iconSize} />
    </Tag>
  );
}

export interface AvatarBadgeProps {
  emoji: string;
  online?: boolean;
  onlineTitle?: string;
  onlineLabel?: string;
  variant?: 'directory' | 'hero-lg' | 'hero-sm';
  className?: never;
}

export function AvatarBadge({
  emoji,
  online = false,
  onlineTitle,
  onlineLabel,
  variant = 'directory',
}: AvatarBadgeProps) {
  if (variant === 'hero-sm') {
    return (
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/15 text-2xl backdrop-blur">
        {emoji}
      </div>
    );
  }

  if (variant === 'hero-lg') {
    return (
      <div className="relative">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15 text-4xl backdrop-blur">
          {emoji}
        </div>
        {online && (
          <span className="absolute -bottom-1 -right-1 flex items-center gap-1 rounded-full bg-green-500 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white ring-2 ring-chesscom-900">
            {onlineLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <div className="relative shrink-0">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-chesscom-100 text-2xl dark:bg-chesscom-900/60">
        {emoji}
      </div>
      {online && (
        <span
          className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white bg-green-500 dark:border-chesscom-800"
          title={onlineTitle}
        />
      )}
    </div>
  );
}
