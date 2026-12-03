import type { ReactNode, Ref } from 'react';
import { clsx } from 'clsx';
import { Icon, type IconTone } from './Icon';

export type SectionIconTone =
  | 'accent'
  | 'amber'
  | 'emerald'
  | 'sky'
  | 'board'
  | 'gold'
  | 'purple'
  | 'blue'
  | 'pink';

const ICON_BOX_CLASSES: Record<SectionIconTone, string> = {
  accent: 'bg-accent-500/15 text-accent-600',
  amber: 'bg-amber-500/15 text-amber-600',
  emerald: 'bg-emerald-500/15 text-emerald-600',
  sky: 'bg-sky-500/15 text-sky-600',
  board: 'bg-board-dark/15 text-board-dark',
  gold: 'bg-gold-500/15 text-gold-600',
  purple: 'bg-purple-500/15 text-purple-600',
  blue: 'bg-blue-500/15 text-blue-600',
  pink: 'bg-pink-500/15 text-pink-600',
};

export interface SectionProps {
  as?: 'section' | 'div';
  id?: string;
  sectionRef?: Ref<HTMLElement>;
  variant?: 'card' | 'card-header-sm' | 'card-kicker' | 'card-insights' | 'plain' | 'plain-tight' | 'bare';
  headerVariant?: 'default' | 'admin';
  headerTitleAsDiv?: boolean;
  overflowHidden?: boolean;
  roundedTopHeader?: boolean;
  title?: ReactNode;
  titleTone?: 'muted' | 'board' | 'subtle';
  count?: number;
  description?: ReactNode;
  icon?: string;
  iconTone?: SectionIconTone;
  iconSpin?: boolean;
  kickerIconTone?: IconTone;
  badge?: ReactNode;
  headerRight?: ReactNode;
  headerRightInline?: ReactNode;
  gap?: 0 | 3 | 4 | 6;
  padding?: 'none' | 'md' | 'lg';
  bodyPreset?: 'default' | 'grid-2-p5' | 'divide-ink';
  scrollBody?: '70vh';
  topMargin?: 'none' | 'lg';
  children: ReactNode;
  className?: never;
}

export function SectionHeaderInline({
  label,
  count,
  tone = 'muted',
}: {
  label: ReactNode;
  count?: number;
  tone?: 'muted' | 'board' | 'subtle';
  className?: never;
}) {
  const toneCls =
    tone === 'board'
      ? 'text-board-dark'
      : tone === 'subtle'
      ? 'text-chesscom-400'
      : 'text-chesscom-500';
  return (
    <div className="flex items-baseline gap-2">
      <h2 className={clsx('text-xs font-semibold uppercase tracking-wider', toneCls)}>{label}</h2>
      {count !== undefined && <span className="text-[11px] text-chesscom-400">{count}</span>}
    </div>
  );
}

export function Section({
  as = 'section',
  id,
  sectionRef,
  variant = 'card',
  headerVariant = 'default',
  headerTitleAsDiv = false,
  overflowHidden = true,
  roundedTopHeader = false,
  title,
  titleTone = 'muted',
  count,
  description,
  icon,
  iconTone = 'accent',
  iconSpin = false,
  kickerIconTone = 'board',
  badge,
  headerRight,
  headerRightInline,
  gap = 4,
  padding = 'lg',
  bodyPreset = 'default',
  scrollBody,
  topMargin = 'none',
  children,
}: SectionProps) {
  if (variant === 'card-insights') {
    return (
      <section ref={sectionRef} id={id} className="card p-4">
        {headerRight !== undefined ? (
          <div className="mb-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {icon && <Icon name={icon} size="md" tone={kickerIconTone} />}
              <h2 className="text-xs font-semibold uppercase tracking-wider text-chesscom-500">{title}</h2>
            </div>
            {headerRight}
          </div>
        ) : (
          <div className="mb-3 flex items-center gap-2">
            {icon && <Icon name={icon} size="md" tone={kickerIconTone} />}
            <h2 className="text-xs font-semibold uppercase tracking-wider text-chesscom-500">{title}</h2>
            {headerRightInline}
          </div>
        )}
        {children}
      </section>
    );
  }
  if (variant === 'card-kicker') {
    return (
      <section ref={sectionRef} id={id} className="card overflow-hidden">
        {title && (
          <div className="flex items-center gap-2 border-b border-chesscom-200 px-4 py-3 dark:border-chesscom-700">
            {icon && <Icon name={icon} size="md" tone={kickerIconTone} />}
            <h2 className="text-xs font-semibold uppercase tracking-wider text-chesscom-500">{title}</h2>
          </div>
        )}
        {scrollBody === '70vh' ? (
          <div className="max-h-[70vh] overflow-y-auto p-2">{children}</div>
        ) : (
          children
        )}
      </section>
    );
  }
  if (variant === 'bare') {
    return (
      <section ref={sectionRef} id={id} className={topMargin === 'lg' ? 'mt-10' : undefined}>
        {children}
      </section>
    );
  }

  if (variant === 'plain-tight') {
    return (
      <section id={id}>
        {title && (
          <h2 className="mb-2 text-sm font-semibold text-chesscom-900 dark:text-chesscom-100">{title}</h2>
        )}
        {children}
      </section>
    );
  }

  if (variant === 'plain') {
    return (
      <section
        id={id}
        className={clsx(topMargin === 'lg' && 'mt-10', gap === 3 && 'space-y-3', gap === 4 && 'space-y-4') || undefined}
      >
        {title && <SectionHeaderInline label={title} count={count} tone={titleTone} />}
        {children}
      </section>
    );
  }

  if (variant === 'card-header-sm') {
    return (
      <section id={id} className="card overflow-hidden">
        {title && (
          <div className="border-b border-chesscom-100 px-4 py-3 dark:border-chesscom-700">
            <h2 className="text-sm font-semibold text-chesscom-900 dark:text-chesscom-100">{title}</h2>
          </div>
        )}
        {children}
      </section>
    );
  }

  const Tag = as;
  const TitleTag = headerTitleAsDiv ? 'div' : 'h2';
  const DescTag = headerTitleAsDiv ? 'div' : 'p';

  const bodyCls =
    bodyPreset === 'grid-2-p5'
      ? 'grid gap-4 p-5 sm:grid-cols-2'
      : bodyPreset === 'divide-ink'
      ? 'divide-y divide-ink-100 dark:divide-ink-700'
      : padding === 'none'
      ? undefined
      : clsx(
          gap === 3 ? 'space-y-3' : gap === 4 ? 'space-y-4' : gap === 6 ? 'space-y-6' : undefined,
          padding === 'md' ? 'p-4' : 'p-5',
        );

  return (
    <Tag id={id} className={clsx('card', overflowHidden && 'overflow-hidden', topMargin === 'lg' && 'mt-10')}>
      {(title || description || icon || badge) &&
        (headerVariant === 'admin' ? (
          <div className="flex items-center gap-3 border-b border-ink-100 bg-ink-50/60 px-5 py-3 dark:border-ink-700 dark:bg-ink-900/40">
            {icon && (
              <div className={clsx('flex h-9 w-9 items-center justify-center rounded-lg', ICON_BOX_CLASSES[iconTone])}>
                <Icon name={icon} size="md" spin={iconSpin} />
              </div>
            )}
            <div className={badge ? 'flex-1' : undefined}>
              {title && <h2 className="font-semibold">{title}</h2>}
              {description && <p className="text-xs text-ink-500">{description}</p>}
            </div>
            {badge}
          </div>
        ) : (
          <div className={clsx('section-header', roundedTopHeader && 'rounded-t-lg')}>
            {icon && (
              <div className={clsx('section-icon', ICON_BOX_CLASSES[iconTone])}>
                <Icon name={icon} size="md" spin={iconSpin} />
              </div>
            )}
            <div className={badge ? 'flex-1' : undefined}>
              {title && <TitleTag className="section-title">{title}</TitleTag>}
              {description && <DescTag className="section-desc">{description}</DescTag>}
            </div>
            {badge}
          </div>
        ))}
      <div className={bodyCls}>{children}</div>
    </Tag>
  );
}
