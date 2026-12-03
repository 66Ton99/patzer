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
  label: ReactNode;
  lang?: string;
}

export interface FieldProps {
  as?: 'input' | 'select' | 'textarea';
  variant?: 'default' | 'directory-search' | 'directory-select';
  id?: string;
  label?: ReactNode;
  labelRight?: ReactNode;
  type?: 'text' | 'password' | 'email' | 'number' | 'search';
  inputMode?: 'numeric' | 'text' | 'email' | 'url';
  value: string;
  onChange?: ChangeEventHandler<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>;
  onFocus?: FocusEventHandler<HTMLInputElement>;
  onBlur?: FocusEventHandler<HTMLInputElement | HTMLTextAreaElement>;
  placeholder?: string;
  autoComplete?: string;
  autoFocus?: boolean;
  readOnly?: boolean;
  disabled?: boolean;
  maxLength?: number;
  spellCheck?: boolean;
  flex1?: boolean;
  notesArea?: boolean;
  mono?: boolean;
  uppercase?: boolean;
  size?: 'xs' | 'sm' | 'md';
  leadingIcon?: string;
  onClear?: () => void;
  clearLabel?: string;
  addon?: ReactNode;
  options?: readonly SelectOption[];
  help?: ReactNode;
  helpTag?: 'p' | 'div';
  helpTone?: FieldHelpTone;
  helpIcon?: string;
  helpRelaxed?: boolean;
  error?: ReactNode;
  errorIcon?: string;
  footer?: ReactNode;
  unwrap?: boolean;
  children?: ReactNode;
  className?: never;
}

export interface FieldGroupProps {
  id?: string;
  label: ReactNode;
  labelBottom?: 1 | 2;
  unwrap?: boolean;
  children: ReactNode;
  className?: never;
}

export function FieldGroup({ id, label, labelBottom = 1, unwrap = false, children }: FieldGroupProps) {
  const content = (
    <>
      <label className={clsx('label block', labelBottom === 2 ? 'mb-2' : 'mb-1')} htmlFor={id}>
        {label}
      </label>
      {children}
    </>
  );
  return unwrap ? content : <div>{content}</div>;
}

export function Field({
  as = 'input',
  variant = 'default',
  id,
  label,
  labelRight,
  type = 'text',
  inputMode,
  value,
  onChange,
  onFocus,
  onBlur,
  placeholder,
  autoComplete,
  autoFocus,
  readOnly,
  disabled,
  maxLength,
  spellCheck,
  flex1 = false,
  notesArea = false,
  mono = false,
  uppercase = false,
  size = 'md',
  leadingIcon,
  onClear,
  clearLabel,
  addon,
  options,
  help,
  helpTag = 'p',
  helpTone = 'muted',
  helpIcon,
  helpRelaxed = false,
  error,
  errorIcon,
  footer,
  unwrap = false,
  children,
}: FieldProps) {
  if (variant === 'directory-search') {
    return (
      <div className="relative min-w-[12rem] flex-1">
        <Icon
          name={leadingIcon ?? 'Search'}
          size="md"
          tone="muted"
          placement="input-left-3"
        />
        <input
          value={value}
          onChange={onChange as ChangeEventHandler<HTMLInputElement>}
          placeholder={placeholder}
          className="w-full rounded-lg border border-chesscom-200 bg-white py-2 pl-9 pr-3 text-sm outline-none transition-colors focus:border-board-dark dark:border-chesscom-700 dark:bg-chesscom-800"
        />
      </div>
    );
  }

  if (variant === 'directory-select') {
    return (
      <div>
        {label && (
          <div className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-chesscom-500">
            {label}
          </div>
        )}
        <select
          id={id}
          value={value}
          onChange={onChange as ChangeEventHandler<HTMLSelectElement>}
          disabled={disabled}
          className="w-full rounded-lg border border-chesscom-200 bg-white px-3 py-2 text-sm outline-none focus:border-board-dark dark:border-chesscom-700 dark:bg-chesscom-800"
        >
          {options
            ? options.map((opt) => (
                <option key={opt.value} value={opt.value} lang={opt.lang}>
                  {opt.label}
                </option>
              ))
            : children}
        </select>
      </div>
    );
  }

  const inputCls = clsx(
    'input',
    flex1 && 'flex-1',
    notesArea && 'min-h-[88px] w-full resize-y',
    mono && 'font-mono',
    uppercase && 'uppercase tracking-wider',
    size === 'xs' && 'text-xs',
    size === 'sm' && 'text-sm',
    leadingIcon && 'pl-8',
    onClear && 'pr-8',
  );

  const control =
    as === 'textarea' ? (
      <textarea
        id={id}
        className={inputCls}
        value={value}
        onChange={onChange as ChangeEventHandler<HTMLTextAreaElement>}
        onBlur={onBlur as FocusEventHandler<HTMLTextAreaElement>}
        placeholder={placeholder}
        readOnly={readOnly}
        disabled={disabled}
      />
    ) : as === 'select' ? (
      <select
        id={id}
        className={inputCls}
        value={value}
        onChange={onChange as ChangeEventHandler<HTMLSelectElement>}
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
        onChange={onChange as ChangeEventHandler<HTMLInputElement>}
        onFocus={onFocus}
        onBlur={onBlur as FocusEventHandler<HTMLInputElement>}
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
          <Icon name={leadingIcon} size="sm" tone="muted" placement="input-left-2.5" />
        )}
        {control}
        {onClear && value && (
          <button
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

  if (!label && !labelRight && !help && !error && !footer) {
    return wrappedControl;
  }

  const HelpTag = helpTag;
  const body = (
    <>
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
        <HelpTag className={clsx('mt-1 text-xs', helpRelaxed && 'leading-relaxed', HELP_TONE_CLASSES[helpTone])}>
          {helpIcon && <Icon name={helpIcon} size="sm" shrink />}
          {help}
        </HelpTag>
      )}
      {error && (
        <p role="alert" className={clsx('mt-1 text-xs text-bad', errorIcon && 'flex items-start gap-1')}>
          {errorIcon && <Icon name={errorIcon} size="sm" offsetTop="px" shrink />}
          {errorIcon ? <span>{error}</span> : error}
        </p>
      )}
      {footer}
    </>
  );

  return unwrap ? body : <div>{body}</div>;
}

export interface RangeSliderProps {
  variant?: 'lab' | 'settings' | 'review';
  label: ReactNode;
  value: number;
  formattedValue?: string;
  min: number;
  max: number;
  step?: number;
  ticks?: readonly string[];
  onChange: (value: number) => void;
  className?: never;
}

export function RangeSlider({
  variant = 'lab',
  label,
  value,
  formattedValue,
  min,
  max,
  step,
  ticks,
  onChange,
}: RangeSliderProps) {
  if (variant === 'settings') {
    return (
      <div>
        <label className="label mb-1 block">
          {label}: <span className="font-mono text-ink-700 dark:text-ink-200">{formattedValue ?? value}</span>
        </label>
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="w-full"
        />
      </div>
    );
  }

  if (variant === 'review') {
    return (
      <>
        <div className="mb-2 flex items-center justify-between">
          <label className="label">{label}</label>
          <span className="font-mono text-sm font-semibold tabular-nums">{value}</span>
        </div>
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="w-full"
        />
        {ticks && (
          <div className="mt-1 flex justify-between text-[11px] text-chesscom-400">
            {ticks.map((tk, i) => (
              <span key={i}>{tk}</span>
            ))}
          </div>
        )}
      </>
    );
  }

  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between text-xs">
        <span className="text-chesscom-500">{label}</span>
        <span className="font-mono tabular-nums text-chesscom-700 dark:text-chesscom-200">{value}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-board-dark"
      />
    </div>
  );
}
