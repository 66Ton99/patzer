import type { FormEventHandler, ReactNode } from 'react';
import { clsx } from 'clsx';
import { Icon } from './Icon';

export interface FormProps {
  onSubmit: FormEventHandler<HTMLFormElement>;
  variant?: 'stack' | 'card';
  children: ReactNode;
  className?: never;
}

export function Form({ onSubmit, variant = 'stack', children }: FormProps) {
  const cls =
    variant === 'card'
      ? 'card space-y-4 p-6 shadow-lift'
      : 'space-y-3';
  return (
    <form onSubmit={onSubmit} className={cls}>
      {children}
    </form>
  );
}

export interface CheckboxFieldProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  label: ReactNode;
  className?: never;
}

export function CheckboxField({
  checked,
  onChange,
  disabled = false,
  label,
}: CheckboxFieldProps) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
      />
      {label}
    </label>
  );
}

export interface ToggleRowProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: ReactNode;
  hint?: ReactNode;
  disabled?: boolean;
  className?: never;
}

export function ToggleRow({
  checked,
  onChange,
  label,
  hint,
  disabled = false,
}: ToggleRowProps) {
  return (
    <label className={clsx('flex items-start justify-between gap-3', disabled && 'opacity-50')}>
      <div>
        <div className="text-sm font-medium">{label}</div>
        {hint && <div className="text-xs text-ink-400">{hint}</div>}
      </div>
      <input
        type="checkbox"
        className="mt-1 h-4 w-4 shrink-0"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
      />
    </label>
  );
}

export interface RadioCardOption<T extends string> {
  value: T;
  label: ReactNode;
  hint?: ReactNode;
}

export interface RadioCardGroupProps<T extends string> {
  name: string;
  legend: ReactNode;
  value: T;
  options: readonly RadioCardOption<T>[];
  onChange: (value: T) => void;
  className?: never;
}

export function RadioCardGroup<T extends string>({
  name,
  legend,
  value,
  options,
  onChange,
}: RadioCardGroupProps<T>) {
  return (
    <fieldset>
      <legend className="text-sm font-medium">{legend}</legend>
      <div className="mt-2 grid gap-2 sm:grid-cols-3">
        {options.map((opt) => (
          <label
            key={opt.value}
            className={clsx(
              'cursor-pointer rounded-xl border p-3 transition-colors',
              value === opt.value
                ? 'border-accent-500 bg-accent-500/10'
                : 'border-ink-200 hover:border-ink-300 dark:border-ink-700 dark:hover:border-ink-600',
            )}
          >
            <span className="flex items-center gap-2 text-sm font-medium">
              <input
                type="radio"
                name={name}
                value={opt.value}
                checked={value === opt.value}
                onChange={() => onChange(opt.value)}
              />
              {opt.label}
            </span>
            {opt.hint && <span className="mt-1 block text-xs text-ink-400">{opt.hint}</span>}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export interface StatusLineProps {
  ok: boolean;
  topMargin?: 2;
  size?: 'xs' | 'sm';
  inline?: boolean;
  children: ReactNode;
  className?: never;
}

export function StatusLine({
  ok,
  topMargin,
  size = 'sm',
  inline = false,
  children,
}: StatusLineProps) {
  const Tag = inline ? 'span' : 'div';
  const cls = clsx(
    topMargin === 2 && 'mt-2',
    inline ? 'inline-flex' : 'flex',
    'items-center gap-1',
    size === 'sm' && 'text-sm',
    ok ? 'text-accent-600' : 'text-bad',
  );
  return (
    <Tag className={cls}>
      <Icon name={ok ? 'CheckCircle2' : 'AlertCircle'} size={size === 'xs' ? 'xs' : 'md'} />
      {children}
    </Tag>
  );
}

export interface LoadingBoxProps {
  children: ReactNode;
  className?: never;
}

export function LoadingBox({ children }: LoadingBoxProps) {
  return (
    <div className="flex h-10 items-center gap-2 rounded-xl bg-ink-100 px-3 text-sm text-ink-500 dark:bg-ink-800">
      <Icon name="Loader2" size="md" spin />
      {children}
    </div>
  );
}

export interface StickyBarProps {
  children: ReactNode;
  className?: never;
}

export function StickyBar({ children }: StickyBarProps) {
  return <div className="sticky bottom-4 z-10 flex justify-end">{children}</div>;
}

export interface AuthStatusProps {
  variant?: 'result' | 'verifying';
  icon?: string;
  tone?: 'accent' | 'bad';
  children: ReactNode;
  className?: never;
}

export function AuthStatus({
  variant = 'result',
  icon = 'CheckCircle2',
  tone = 'accent',
  children,
}: AuthStatusProps) {
  if (variant === 'verifying') {
    return (
      <div className="flex flex-col items-center gap-3 py-4 text-ink-500">
        <Icon name="Loader2" size="3xl" spin />
        <p className="text-sm">{children}</p>
      </div>
    );
  }
  return (
    <div className="flex flex-col items-center gap-3 py-2 text-center">
      <Icon name={icon} size="4xl" tone={tone} />
      <p className="text-sm text-ink-600 dark:text-ink-300">{children}</p>
    </div>
  );
}

export interface DividerProps {
  label?: ReactNode;
  className?: never;
}

export function Divider({ label }: DividerProps) {
  if (!label) {
    return <hr className="border-ink-200 dark:border-ink-700" />;
  }
  return (
    <div className="flex items-center gap-3 text-xs uppercase tracking-wide text-ink-400">
      <span className="h-px flex-1 bg-ink-200 dark:bg-ink-700" />
      {label}
      <span className="h-px flex-1 bg-ink-200 dark:bg-ink-700" />
    </div>
  );
}

export interface StepperProps {
  steps: number;
  current: number;
  className?: never;
}

export function Stepper({ steps, current }: StepperProps) {
  const items: ReactNode[] = [];
  for (let i = 0; i < steps; i++) {
    const n = i + 1;
    const active = current === n;
    const done = current > n;
    if (i > 0) {
      items.push(<div key={`line-${n}`} className="h-px w-12 bg-ink-200 dark:bg-ink-700" />);
    }
    items.push(
      <span
        key={`dot-${n}`}
        className={clsx(
          'flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium transition-colors',
          active
            ? 'bg-ink-900 text-cream dark:bg-cream dark:text-ink-900'
            : done
            ? 'bg-accent-500 text-white'
            : 'bg-ink-200 text-ink-500 dark:bg-ink-700 dark:text-ink-300',
        )}
      >
        {done ? <Icon name="CheckCircle2" size="md" /> : n}
      </span>,
    );
  }
  return <ol className="mb-6 flex items-center justify-center gap-2">{items}</ol>;
}
