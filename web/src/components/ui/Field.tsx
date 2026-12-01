import type { ChangeEventHandler, FocusEventHandler, ReactNode } from 'react';
import { clsx } from 'clsx';
import { Icon } from './Icon';

export type FieldHelpTone = 'muted' | 'bad' | 'accent' | 'amber';

const HELP_TONE_CLASSES: Record<FieldHelpTone, string> = {
  muted: 'text-ink-400',
  bad: 'text-bad',
  accent: 'flex items-center gap-1 text-accent-600',
  amber: 'flex items-center gap-1 text-amber-600 dark:text-amber-400',
};

export interface SelectOption {
  value: string;
  label: string;
  lang?: string;
}

export interface FieldProps {
  as?: 'input' | 'select';
  id?: string;
  label?: ReactNode;
  labelRight?: ReactNode;
  type?: 'text' | 'password' | 'email' | 'number' | 'search';
  inputMode?: 'numeric' | 'text' | 'email' | 'url';
  value: string;
  onChange?: ChangeEventHandler<HTMLInputElement | HTMLSelectElement>;
  onFocus?: FocusEventHandler<HTMLInputElement>;
  placeholder?: string;
  autoComplete?: string;
  autoFocus?: boolean;
  readOnly?: boolean;
  disabled?: boolean;
  maxLength?: number;
  spellCheck?: boolean;
  mono?: boolean;
  uppercase?: boolean;
  size?: 'xs' | 'sm' | 'md';
  leadingIcon?: string;
  onClear?: () => void;
  clearLabel?: string;
  addon?: ReactNode;
  options?: readonly SelectOption[];
  help?: ReactNode;
  helpTone?: FieldHelpTone;
  helpIcon?: string;
  error?: ReactNode;
  errorIcon?: string;
  children?: ReactNode;
  className?: never;
}

export function Field({
  as = 'input',
  id,
  label,
  labelRight,
  type = 'text',
  inputMode,
  value,
  onChange,
  onFocus,
  placeholder,
  autoComplete,
  autoFocus,
  readOnly,
  disabled,
  maxLength,
  spellCheck,
  mono = false,
  uppercase = false,
  size = 'md',
  leadingIcon,
  onClear,
  clearLabel,
  addon,
  options,
  help,
  helpTone = 'muted',
  helpIcon,
  error,
  errorIcon,
  children,
}: FieldProps) {
  const inputCls = clsx(
    'input',
    mono && 'font-mono',
    uppercase && 'uppercase tracking-wider',
    size === 'xs' && 'text-xs',
    size === 'sm' && 'text-sm',
    leadingIcon && 'pl-8',
    onClear && 'pr-8',
  );

  const control =
    as === 'select' ? (
      <select
        id={id}
        className={inputCls}
        value={value}
        onChange={onChange}
        disabled={disabled}
      >
        {options
          ? options.map((opt) => (
              <option key={opt.value} value={opt.value} lang={opt.lang}>
                {opt.label}
              </option>
            ))
          : children}
      </select>
    ) : (
      <input
        id={id}
        className={inputCls}
        type={type === 'text' ? undefined : type}
        inputMode={inputMode}
        value={value}
        onChange={onChange}
        onFocus={onFocus}
        placeholder={placeholder}
        autoComplete={autoComplete}
        autoFocus={autoFocus}
        readOnly={readOnly}
        disabled={disabled}
        maxLength={maxLength}
        spellCheck={spellCheck}
      />
    );

  const wrappedControl =
    leadingIcon || onClear ? (
      <div className="relative min-w-0 flex-1">
        {leadingIcon && (
          <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-chesscom-400">
            <Icon name={leadingIcon} size="sm" />
          </span>
        )}
        {control}
        {onClear && value && (
          <button
            type="button"
            onClick={onClear}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-chesscom-400 hover:bg-chesscom-100 dark:hover:bg-chesscom-700"
            aria-label={clearLabel}
          >
            <Icon name="X" size="xs" />
          </button>
        )}
      </div>
    ) : addon ? (
      <div className="flex gap-2">
        {control}
        {addon}
      </div>
    ) : (
      control
    );

  if (!label && !labelRight && !help && !error) {
    return wrappedControl;
  }

  return (
    <div>
      {(label || labelRight) &&
        (labelRight ? (
          <div className="mb-1 flex items-center justify-between">
            {label && (
              <label className="label" htmlFor={id}>
                {label}
              </label>
            )}
            {labelRight}
          </div>
        ) : (
          <label className="label mb-1 block" htmlFor={id}>
            {label}
          </label>
        ))}
      {wrappedControl}
      {help && (
        <p className={clsx('mt-1 text-xs', HELP_TONE_CLASSES[helpTone])}>
          {helpIcon && <Icon name={helpIcon} size="sm" shrink />}
          {help}
        </p>
      )}
      {error && (
        <p role="alert" className={clsx('mt-1 text-xs text-bad', errorIcon && 'flex items-start gap-1')}>
          {errorIcon && <Icon name={errorIcon} size="sm" offsetTop="px" shrink />}
          {errorIcon ? <span>{error}</span> : error}
        </p>
      )}
    </div>
  );
}
