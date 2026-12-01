import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { clsx } from 'clsx';
import { Icon } from './Icon';

export interface MissedInvitesCardProps {
  title: string;
  count: number;
  children: ReactNode;
  className?: never;
}

export function MissedInvitesCard({ title, count, children }: MissedInvitesCardProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="overflow-hidden rounded-2xl border border-amber-500/30 bg-amber-500/5 dark:border-amber-500/20"
    >
      <div className="flex items-center gap-2 border-b border-amber-500/20 px-4 py-2.5">
        <Icon name="Inbox" size="md" tone="amber" />
        <span className="text-sm font-semibold text-chesscom-900 dark:text-chesscom-100">{title}</span>
        <span className="font-mono text-[11px] tabular-nums text-amber-700/80 dark:text-amber-500/80">{count}</span>
      </div>
      <ul className="divide-y divide-amber-500/10">{children}</ul>
    </motion.section>
  );
}

export interface ListCardProps {
  children: ReactNode;
  className?: never;
}

export function ListCard({ children }: ListCardProps) {
  return (
    <ul className="divide-y divide-chesscom-100 overflow-hidden rounded-xl border border-chesscom-200 bg-white shadow-soft dark:divide-chesscom-800 dark:border-chesscom-700 dark:bg-chesscom-800">
      {children}
    </ul>
  );
}

export interface ListRowProps {
  to?: string;
  padding?: 'compact' | 'missed' | 'home';
  children: ReactNode;
  className?: never;
}

export function ListRow({ to, padding = 'compact', children }: ListRowProps) {
  if (padding === 'missed') {
    return <li className="flex items-center gap-3 px-4 py-2.5 text-sm">{children}</li>;
  }

  const innerCls =
    padding === 'home'
      ? 'flex items-center gap-3 px-3 py-2.5 transition-colors hover:bg-chesscom-50 dark:hover:bg-chesscom-900/40 sm:px-4 sm:py-3'
      : 'flex items-center gap-3 px-3 py-2.5 sm:px-4';

  return (
    <li>
      {to ? (
        padding === 'home' ? (
          <Link to={to} className={innerCls}>
            {children}
          </Link>
        ) : (
          <Link
            to={to}
            className="block transition-colors hover:bg-chesscom-50 dark:hover:bg-chesscom-900/40"
          >
            <div className={innerCls}>{children}</div>
          </Link>
        )
      ) : (
        <div className={innerCls}>{children}</div>
      )}
    </li>
  );
}

export interface CardLinkProps {
  to: string;
  variant?: 'player' | 'tile' | 'compact' | 'row';
  children: ReactNode;
  className?: never;
}

export function CardLink({ to, variant = 'tile', children }: CardLinkProps) {
  const cls = clsx(
    variant === 'player' &&
      'group flex items-center gap-3 rounded-xl border border-chesscom-200 bg-white p-3 shadow-soft transition-all hover:border-board-dark/40 hover:shadow-lift dark:border-chesscom-700 dark:bg-chesscom-800',
    variant === 'tile' && 'card-hover flex h-full items-start gap-3 p-4',
    variant === 'compact' && 'card-hover flex items-center gap-2 p-3 text-xs',
    variant === 'row' && 'flex flex-1 items-center gap-3 sm:gap-4',
  );
  return (
    <Link to={to} className={cls}>
      {children}
    </Link>
  );
}

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
}

export interface SegmentedControlProps<T extends string> {
  value: T;
  options: readonly SegmentedOption<T>[];
  onChange: (value: T) => void;
  variant?: 'pill-bar' | 'grid-3' | 'provider-bar';
  className?: never;
}

export function SegmentedControl<T extends string>({
  value,
  options,
  onChange,
  variant = 'pill-bar',
}: SegmentedControlProps<T>) {
  if (variant === 'grid-3') {
    return (
      <div className="grid grid-cols-3 gap-1">
        {options.map((opt) => (
          <button
            key={opt.value}
            onClick={() => onChange(opt.value)}
            className={clsx(
              'rounded-md px-2 py-1.5 text-xs font-medium transition-colors',
              value === opt.value
                ? 'bg-chesscom-900 text-white dark:bg-chesscom-100 dark:text-chesscom-900'
                : 'bg-chesscom-100 text-chesscom-700 hover:bg-chesscom-200 dark:bg-chesscom-800 dark:text-chesscom-200',
            )}
          >
            {opt.label}
          </button>
        ))}
      </div>
    );
  }

  if (variant === 'provider-bar') {
    return (
      <div className="inline-flex rounded-xl border border-ink-200 p-1 dark:border-ink-700">
        {options.map((opt) => (
          <button
            key={opt.value}
            onClick={() => onChange(opt.value)}
            className={clsx(
              'rounded-lg px-3 py-1.5 text-sm font-medium transition-colors',
              value === opt.value
                ? 'bg-accent-500 text-white'
                : 'text-ink-500 hover:text-ink-700 dark:hover:text-ink-200',
            )}
          >
            {opt.label}
          </button>
        ))}
      </div>
    );
  }

  return (
    <div className="flex rounded-lg border border-chesscom-200 bg-white p-0.5 text-xs dark:border-chesscom-700 dark:bg-chesscom-800">
      {options.map((opt) => (
        <button
          key={opt.value}
          onClick={() => onChange(opt.value)}
          className={clsx(
            'rounded-md px-2.5 py-1.5 font-medium transition-colors',
            value === opt.value
              ? 'bg-chesscom-900 text-white dark:bg-chesscom-100 dark:text-chesscom-900'
              : 'text-chesscom-500 hover:text-chesscom-900 dark:hover:text-chesscom-100',
          )}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
