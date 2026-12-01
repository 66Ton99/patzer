import type { ReactNode } from 'react';
import { clsx } from 'clsx';
import { Icon } from './Icon';

export type SectionIconTone = 'accent' | 'amber' | 'emerald' | 'sky' | 'board' | 'gold';

const ICON_BOX_CLASSES: Record<SectionIconTone, string> = {
  accent: 'bg-accent-500/15 text-accent-600',
  amber: 'bg-amber-500/15 text-amber-600',
  emerald: 'bg-emerald-500/15 text-emerald-600',
  sky: 'bg-sky-500/15 text-sky-600',
  board: 'bg-board-dark/15 text-board-dark',
  gold: 'bg-gold-500/15 text-gold-600',
};

export interface SectionProps {
  id?: string;
  variant?: 'card' | 'plain';
  title?: ReactNode;
  description?: ReactNode;
  icon?: string;
  iconTone?: SectionIconTone;
  badge?: ReactNode;
  gap?: 3 | 4;
  padding?: 'none' | 'md' | 'lg';
  topMargin?: 'none' | 'lg';
  children: ReactNode;
  className?: never;
}

export function Section({
  id,
  variant = 'card',
  title,
  description,
  icon,
  iconTone = 'accent',
  badge,
  gap = 4,
  padding = 'lg',
  topMargin = 'none',
  children,
}: SectionProps) {
  if (variant === 'plain') {
    return (
      <section
        id={id}
        className={clsx(topMargin === 'lg' && 'mt-10', gap === 3 && 'space-y-3', gap === 4 && 'space-y-4') || undefined}
      >
        {title && (
          <div className="flex items-baseline gap-2">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-chesscom-500">{title}</h2>
            {badge}
          </div>
        )}
        {children}
      </section>
    );
  }

  return (
    <section id={id} className={clsx('card overflow-hidden', topMargin === 'lg' && 'mt-10')}>
      {(title || description || icon || badge) && (
        <div className="section-header">
          {icon && (
            <div className={clsx('section-icon', ICON_BOX_CLASSES[iconTone])}>
              <Icon name={icon} size="md" />
            </div>
          )}
          <div className={clsx(badge ? 'flex-1' : undefined)}>
            {title && <h2 className="section-title">{title}</h2>}
            {description && <p className="section-desc">{description}</p>}
          </div>
          {badge}
        </div>
      )}
      <div
        className={
          padding === 'none'
            ? undefined
            : clsx(
                gap === 3 ? 'space-y-3' : 'space-y-4',
                padding === 'md' ? 'p-4' : 'p-5',
              )
        }
      >
        {children}
      </div>
    </section>
  );
}
