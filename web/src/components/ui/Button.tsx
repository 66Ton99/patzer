import type { MouseEventHandler, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { clsx } from 'clsx';
import { Icon, type IconSize, type IconTone } from './Icon';

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'ghost'
  | 'danger'
  | 'tab'
  | 'segment'
  | 'filter-chip'
  | 'star-toggle'
  | 'bare-row'
  | 'cta-xs'
  | 'cta-full'
  | 'hero-cta'
  | 'learn-cta'
  | 'hero-ghost'
  | 'outline-cancel'
  | 'back'
  | 'back-subtle'
  | 'link'
  | 'link-block'
  | 'link-accent'
  | 'link-accent-xs'
  | 'link-board'
  | 'link-muted'
  | 'link-subtle'
  | 'link-external'
  | 'lang';

export type ButtonSize = 'xs' | 'sm' | 'md' | 'base' | 'icon' | 'icon-1' | 'icon-2';

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'btn-primary',
  secondary: 'btn-secondary',
  ghost: 'btn-ghost',
  danger: 'btn-danger',
  tab: 'tab-pill flex items-center gap-1.5',
  segment: 'rounded-md px-2.5 py-1.5 font-medium transition-colors',
  'filter-chip': 'inline-flex items-center gap-1.5 rounded-md border px-3 py-2 text-xs font-medium transition-colors',
  'star-toggle': 'rounded-md p-1.5 transition-colors',
  'bare-row': 'flex w-full items-center gap-2 text-left',
  'cta-xs':
    'inline-flex items-center gap-1.5 rounded-md bg-green-500 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-green-600',
  'cta-full':
    'flex w-full items-center justify-center gap-2 rounded-lg bg-green-500 py-2.5 text-sm font-bold text-white shadow-soft transition-all hover:bg-green-600 hover:shadow-lift disabled:opacity-60',
  'hero-cta':
    'group inline-flex items-center gap-2 rounded-md bg-green-500 px-5 py-2.5 text-sm font-bold text-white shadow-soft transition-all hover:bg-green-600 hover:shadow-lift focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500/50 focus-visible:ring-offset-2 focus-visible:ring-offset-chesscom-900',
  'learn-cta':
    'group inline-flex items-center gap-2 rounded-md bg-green-500 px-5 py-2.5 text-sm font-bold text-white shadow-soft transition-all hover:bg-green-600 hover:shadow-lift',
  'hero-ghost':
    'inline-flex items-center gap-2 rounded-md bg-white/10 px-4 py-2 text-xs font-medium text-white/90 backdrop-blur transition-colors hover:bg-white/15 hover:text-white',
  'outline-cancel':
    'mt-2 w-full rounded-lg border border-chesscom-200 py-2 text-sm font-medium text-chesscom-600 transition-colors hover:bg-chesscom-50 dark:border-chesscom-700 dark:hover:bg-chesscom-900/40',
  back:
    'inline-flex items-center gap-1.5 text-sm font-medium text-chesscom-500 transition-colors hover:text-chesscom-900 dark:hover:text-chesscom-100',
  'back-subtle':
    'inline-flex items-center gap-1.5 text-sm text-chesscom-500 hover:text-chesscom-800 dark:hover:text-chesscom-200',
  link: 'font-medium underline',
  'link-block': 'mt-1 block font-medium underline',
  'link-accent': 'font-medium text-accent-600 hover:underline',
  'link-accent-xs': 'text-xs text-accent-600 hover:underline',
  'link-board': 'text-xs font-medium text-board-dark hover:underline',
  'link-muted': 'text-ink-500 hover:underline',
  'link-subtle': 'text-ink-500 hover:text-ink-700 dark:hover:text-ink-200',
  'link-external': 'underline underline-offset-2 hover:text-chesscom-600 dark:hover:text-chesscom-200',
  lang: 'px-2 py-1',
};

export interface ButtonProps {
  variant?: ButtonVariant;
  btnBase?: boolean;
  size?: ButtonSize;
  tone?: 'default' | 'bad' | 'muted' | 'ink-muted';
  active?: boolean;
  fullWidth?: boolean;
  shrink?: boolean;
  selfStart?: boolean;
  padX0?: boolean;
  leftAuto?: boolean;
  flex?: 1 | 2;
  justify?: 'center';
  nowrap?: boolean;
  topMargin?: 2 | 3 | 5;
  shadow?: 'lg';
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  loading?: boolean;
  icon?: string;
  iconRight?: string;
  iconSize?: IconSize;
  iconRightSize?: IconSize;
  iconTone?: IconTone;
  iconSpin?: boolean;
  iconFilled?: 'current' | 'gold';
  iconRightNudge?: boolean;
  to?: string;
  href?: string;
  target?: string;
  rel?: string;
  title?: string;
  lang?: string;
  role?: string;
  'aria-label'?: string;
  'aria-selected'?: boolean;
  'aria-live'?: 'polite' | 'assertive' | 'off';
  onClick?: MouseEventHandler<HTMLElement>;
  children?: ReactNode;
  className?: never;
}

export function Button({
  variant = 'primary',
  btnBase = false,
  size = 'md',
  tone = 'default',
  active = false,
  fullWidth = false,
  shrink = false,
  selfStart = false,
  padX0 = false,
  leftAuto = false,
  flex,
  justify,
  nowrap = false,
  topMargin,
  shadow,
  type,
  disabled = false,
  loading = false,
  icon,
  iconRight,
  iconSize,
  iconRightSize,
  iconTone,
  iconSpin = false,
  iconFilled,
  iconRightNudge = false,
  to,
  href,
  target,
  rel,
  title,
  lang,
  role,
  'aria-label': ariaLabel,
  'aria-selected': ariaSelected,
  'aria-live': ariaLive,
  onClick,
  children,
}: ButtonProps) {
  const resolvedIconSize: IconSize =
    iconSize ??
    (size === 'xs' || variant === 'cta-xs' || variant === 'hero-ghost' || variant === 'filter-chip' ? 'sm' : 'md');
  const resolvedRightSize: IconSize = iconRightSize ?? resolvedIconSize;

  const cls = clsx(
    btnBase && 'btn',
    VARIANT_CLASSES[variant],
    variant === 'tab' && active && 'is-active',
    variant === 'filter-chip' &&
      (active
        ? 'border-gold-500 bg-gold-500/10 text-gold-700 dark:text-gold-400'
        : 'border-chesscom-200 bg-white text-chesscom-600 hover:bg-chesscom-50 dark:border-chesscom-700 dark:bg-chesscom-800 dark:text-chesscom-300'),
    variant === 'star-toggle' &&
      (active
        ? 'text-gold-500 hover:bg-gold-500/15'
        : 'text-chesscom-300 opacity-0 hover:bg-chesscom-100 hover:text-gold-500 group-hover:opacity-100 dark:hover:bg-chesscom-700'),
    variant === 'segment' &&
      (active
        ? 'bg-chesscom-900 text-white dark:bg-chesscom-100 dark:text-chesscom-900'
        : 'text-chesscom-500 hover:text-chesscom-900 dark:hover:text-chesscom-100'),
    variant === 'lang' &&
      (active ? 'text-ink-700 underline dark:text-ink-200' : 'hover:text-ink-700'),
    topMargin === 2 && 'mt-2',
    topMargin === 3 && 'mt-3',
    topMargin === 5 && 'mt-5',
    leftAuto && 'ml-auto',
    fullWidth && 'w-full',
    shrink && 'shrink-0',
    selfStart && 'self-start',
    padX0 && 'px-0',
    flex === 1 && 'flex-1',
    flex === 2 && 'flex-[2]',
    justify === 'center' && 'justify-center',
    nowrap && 'whitespace-nowrap',
    size === 'xs' && 'text-xs',
    size === 'sm' && 'text-sm',
    size === 'base' && 'text-base',
    size === 'icon' && 'p-1.5',
    size === 'icon-1' && 'p-1',
    size === 'icon-2' && 'p-2',
    tone === 'bad' && 'text-bad',
    tone === 'muted' && 'text-chesscom-500',
    tone === 'ink-muted' && 'text-ink-500',
    shadow === 'lg' && 'shadow-lg shadow-ink-900/10',
  );

  const content = (
    <>
      {loading ? (
        <Icon name="Loader2" size={resolvedIconSize} spin />
      ) : (
        icon && (
          <Icon
            name={icon}
            size={resolvedIconSize}
            tone={iconTone}
            spin={iconSpin}
            filled={iconFilled}
          />
        )
      )}
      {children}
      {iconRight && (
        <Icon
          name={iconRight}
          size={resolvedRightSize}
          tone={iconTone}
          nudgeOnGroupHover={iconRightNudge}
        />
      )}
    </>
  );

  if (to) {
    return (
      <Link to={to} className={cls} title={title} aria-label={ariaLabel} onClick={onClick}>
        {content}
      </Link>
    );
  }

  if (href) {
    return (
      <a
        href={href}
        target={target}
        rel={rel}
        className={cls}
        title={title}
        aria-label={ariaLabel}
        onClick={onClick}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={cls}
      title={title}
      lang={lang}
      role={role}
      aria-label={ariaLabel}
      aria-selected={ariaSelected}
      aria-live={ariaLive}
    >
      {content}
    </button>
  );
}
