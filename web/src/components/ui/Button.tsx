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
  | 'link'
  | 'link-accent'
  | 'link-muted'
  | 'lang';

export type ButtonSize = 'xs' | 'sm' | 'md' | 'icon';

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'btn-primary',
  secondary: 'btn-secondary',
  ghost: 'btn-ghost',
  danger: 'btn-danger',
  tab: 'tab-pill flex items-center gap-1.5',
  segment: 'rounded-md px-2.5 py-1.5 font-medium transition-colors',
  link: 'font-medium underline',
  'link-accent': 'font-medium text-accent-600 hover:underline',
  'link-muted': 'text-ink-500 hover:underline',
  lang: 'px-2 py-1',
};

export interface ButtonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  tone?: 'default' | 'bad' | 'muted' | 'ink-muted';
  active?: boolean;
  fullWidth?: boolean;
  flex?: 1 | 2;
  justify?: 'center';
  nowrap?: boolean;
  shadow?: 'lg';
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  loading?: boolean;
  icon?: string;
  iconRight?: string;
  iconSize?: IconSize;
  iconTone?: IconTone;
  to?: string;
  href?: string;
  target?: string;
  rel?: string;
  title?: string;
  lang?: string;
  role?: string;
  'aria-label'?: string;
  'aria-selected'?: boolean;
  onClick?: MouseEventHandler<HTMLElement>;
  children?: ReactNode;
  className?: never;
}

export function Button({
  variant = 'primary',
  size = 'md',
  tone = 'default',
  active = false,
  fullWidth = false,
  flex,
  justify,
  nowrap = false,
  shadow,
  type = 'button',
  disabled = false,
  loading = false,
  icon,
  iconRight,
  iconSize,
  iconTone,
  to,
  href,
  target,
  rel,
  title,
  lang,
  role,
  'aria-label': ariaLabel,
  'aria-selected': ariaSelected,
  onClick,
  children,
}: ButtonProps) {
  const resolvedIconSize: IconSize = iconSize ?? (size === 'xs' ? 'sm' : 'md');

  const cls = clsx(
    VARIANT_CLASSES[variant],
    variant === 'tab' && active && 'is-active',
    variant === 'segment' &&
      (active
        ? 'bg-chesscom-900 text-white dark:bg-chesscom-100 dark:text-chesscom-900'
        : 'text-chesscom-500 hover:text-chesscom-900 dark:hover:text-chesscom-100'),
    variant === 'lang' &&
      (active ? 'text-ink-700 underline dark:text-ink-200' : 'hover:text-ink-700'),
    size === 'xs' && 'text-xs',
    size === 'sm' && 'text-sm',
    size === 'icon' && 'p-1.5',
    nowrap && 'whitespace-nowrap',
    fullWidth && 'w-full',
    flex === 1 && 'flex-1',
    flex === 2 && 'flex-[2]',
    justify === 'center' && 'justify-center',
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
        icon && <Icon name={icon} size={resolvedIconSize} tone={iconTone} />
      )}
      {children}
      {iconRight && <Icon name={iconRight} size={resolvedIconSize} tone={iconTone} />}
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
    >
      {content}
    </button>
  );
}
