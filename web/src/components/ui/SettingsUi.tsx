import type { ReactNode } from 'react';
import { clsx } from 'clsx';
import { Icon } from './Icon';

export interface AdminHintBannerProps {
  children: ReactNode;
  className?: never;
}

export function AdminHintBanner({ children }: AdminHintBannerProps) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-accent-500/30 bg-accent-50/70 px-4 py-3 text-sm text-accent-700 dark:bg-accent-700/10 dark:text-accent-300">
      <Icon name="Sparkles" size="md" offsetTop="0.5" shrink />
      <div>{children}</div>
    </div>
  );
}

export interface AvatarPreviewBoxProps {
  emoji: string;
  title?: string;
  className?: never;
}

export function AvatarPreviewBox({ emoji, title }: AvatarPreviewBoxProps) {
  return (
    <div
      title={title}
      className="flex h-16 w-16 items-center justify-center rounded-2xl bg-ink-100 text-3xl dark:bg-ink-700"
    >
      {emoji}
    </div>
  );
}

export interface AvatarPickerOption {
  emoji: string;
  key: string;
  label: string;
}

export interface AvatarPickerFieldProps {
  label: string;
  activeAvatarLabel?: string;
  selectedEmoji: string;
  options: readonly AvatarPickerOption[];
  onSelect: (emoji: string) => void;
  onHover: (key: string | null) => void;
  className?: never;
}

export function AvatarPickerField({
  label,
  activeAvatarLabel,
  selectedEmoji,
  options,
  onSelect,
  onHover,
}: AvatarPickerFieldProps) {
  return (
    <div className="sm:col-span-2">
      <label className="label mb-1 flex items-center gap-1.5">
        <span>{label}</span>
        {activeAvatarLabel && (
          <span className="font-normal normal-case tracking-normal text-ink-500 dark:text-ink-300">
            · {activeAvatarLabel}
          </span>
        )}
      </label>
      <div className="flex flex-wrap gap-1">
        {options.map(({ emoji, key, label: itemLabel }) => (
          <button
            key={emoji}
            type="button"
            aria-label={itemLabel}
            onClick={() => onSelect(emoji)}
            onMouseEnter={() => onHover(key)}
            onMouseLeave={() => onHover(null)}
            onFocus={() => onHover(key)}
            onBlur={() => onHover(null)}
            className={clsx(
              'group relative flex h-10 w-10 items-center justify-center rounded-lg text-xl transition-colors',
              selectedEmoji === emoji
                ? 'bg-ink-900 text-cream ring-2 ring-accent-500/30 dark:bg-cream dark:text-ink-900'
                : 'hover:bg-ink-100 dark:hover:bg-ink-800',
            )}
          >
            <span aria-hidden="true">{emoji}</span>
            <span
              role="tooltip"
              className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-1.5 -translate-x-1/2 whitespace-nowrap rounded-md bg-ink-900 px-2 py-0.5 text-xs font-medium text-cream opacity-0 shadow-sm transition-opacity duration-75 group-hover:opacity-100 group-focus-visible:opacity-100 dark:bg-cream dark:text-ink-900"
            >
              {itemLabel}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

export interface SiteThemeOptionProps {
  value: 'light' | 'dark' | 'auto';
  selected: boolean;
  label: string;
  onPick: () => void;
  className?: never;
}

export function SiteThemeOptionCard({ value, selected, label, onPick }: SiteThemeOptionProps) {
  return (
    <button
      type="button"
      onClick={onPick}
      className={clsx(
        'group relative overflow-hidden rounded-xl border p-2 text-xs font-medium transition-all',
        selected
          ? 'border-ink-900 ring-2 ring-accent-500/30 dark:border-cream'
          : 'border-ink-200 hover:border-ink-300 dark:border-ink-700 dark:hover:border-ink-600',
      )}
    >
      <div className="relative h-16 overflow-hidden rounded-lg">
        {value === 'light' && (
          <div className="h-full w-full bg-gradient-to-br from-cream to-amber-50">
            <div className="absolute inset-x-2 top-2 h-1 rounded bg-ink-200" />
            <div className="absolute inset-x-2 top-4 h-1 w-12 rounded bg-ink-300" />
            <div className="absolute bottom-2 left-2 h-3 w-3 rounded-full bg-accent-500" />
          </div>
        )}
        {value === 'dark' && (
          <div className="h-full w-full bg-gradient-to-br from-ink-900 to-ink-800">
            <div className="absolute inset-x-2 top-2 h-1 rounded bg-ink-700" />
            <div className="absolute inset-x-2 top-4 h-1 w-12 rounded bg-ink-600" />
            <div className="absolute bottom-2 left-2 h-3 w-3 rounded-full bg-accent-500" />
          </div>
        )}
        {value === 'auto' && (
          <div className="grid h-full w-full grid-cols-2">
            <div className="bg-cream">
              <div className="m-2 h-1 w-8 rounded bg-ink-300" />
            </div>
            <div className="bg-ink-900">
              <div className="m-2 h-1 w-8 rounded bg-ink-600" />
            </div>
          </div>
        )}
        {selected && (
          <div className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-accent-500 text-white shadow">
            <Icon name="Check" size="xs" />
          </div>
        )}
      </div>
      <div className="mt-2">{label}</div>
    </button>
  );
}

const BOARD_SWATCH_COLORS = {
  wood: { l: '#f0d9b5', d: '#b58863' },
  green: { l: '#eeeed2', d: '#769656' },
  blue: { l: '#dee3e6', d: '#788a94' },
} as const;

export interface BoardThemeOptionProps {
  value: 'wood' | 'green' | 'blue';
  selected: boolean;
  label: string;
  onPick: () => void;
  className?: never;
}

export function BoardThemeOptionCard({ value, selected, label, onPick }: BoardThemeOptionProps) {
  const colors = BOARD_SWATCH_COLORS[value];
  return (
    <button
      type="button"
      onClick={onPick}
      className={clsx(
        'group relative overflow-hidden rounded-xl border p-2 text-xs font-medium transition-all',
        selected
          ? 'border-ink-900 ring-2 ring-accent-500/30 dark:border-cream'
          : 'border-ink-200 hover:border-ink-300 dark:border-ink-700 dark:hover:border-ink-600',
      )}
    >
      <div className="relative">
        <div className="grid aspect-square w-full grid-cols-8 grid-rows-8 overflow-hidden rounded-lg shadow-inner">
          {Array.from({ length: 64 }).map((_, i) => {
            const x = i % 8;
            const y = Math.floor(i / 8);
            const isDark = (x + y) % 2 === 1;
            return <div key={i} style={{ background: isDark ? colors.d : colors.l }} />;
          })}
        </div>
        {selected && (
          <div className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-accent-500 text-white shadow">
            <Icon name="Check" size="xs" />
          </div>
        )}
      </div>
      <div className="mt-2">{label}</div>
    </button>
  );
}

export interface CoachBehaviorCardProps {
  selected: boolean;
  title: string;
  description: string;
  onPick: () => void;
  className?: never;
}

export function CoachBehaviorCard({ selected, title, description, onPick }: CoachBehaviorCardProps) {
  return (
    <button
      type="button"
      onClick={onPick}
      className={clsx(
        'rounded-xl border p-3 text-left text-sm transition-colors',
        selected
          ? 'border-ink-900 bg-ink-900 text-cream dark:border-cream dark:bg-cream dark:text-ink-900'
          : 'border-ink-200 bg-white hover:border-ink-300 dark:border-ink-700 dark:bg-ink-800 dark:hover:border-ink-600',
      )}
    >
      <div className="font-medium">{title}</div>
      <div className={clsx('mt-1 text-xs', selected ? 'opacity-80' : 'text-ink-500')}>{description}</div>
    </button>
  );
}

export interface SettingsCheckRowProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  title: string;
  description?: string;
  inline?: boolean;
  className?: never;
}

export function SettingsCheckRow({
  checked,
  onChange,
  title,
  description,
  inline = false,
}: SettingsCheckRowProps) {
  if (inline) {
    return (
      <label className="flex cursor-pointer items-center gap-2">
        <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
        <span className="text-sm">{title}</span>
      </label>
    );
  }
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-lg p-2 hover:bg-ink-50 dark:hover:bg-ink-700/50">
      <input
        type="checkbox"
        className="mt-1"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      <div>
        <div className="text-sm font-medium">{title}</div>
        {description && <div className="text-xs text-ink-500">{description}</div>}
      </div>
    </label>
  );
}

export interface SoundChoiceGroupProps<T extends string> {
  label: string;
  options: readonly T[];
  value: T;
  optionText: (o: T) => string;
  descText: (o: T) => string;
  previewText: string;
  onPick: (o: T) => void;
  onPreview: (o: T) => void;
  indent?: boolean;
  className?: never;
}

export function SoundChoiceGroup<T extends string>({
  label,
  options,
  value,
  optionText,
  descText,
  previewText,
  onPick,
  onPreview,
}: SoundChoiceGroupProps<T>) {
  return (
    <div>
      <label className="label mb-1 block">{label}</label>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {options.map((o) => (
          <div
            key={o}
            className={clsx(
              'flex items-start gap-2 rounded-xl border p-3 text-sm transition-colors',
              value === o
                ? 'border-ink-900 bg-ink-900 text-cream dark:border-cream dark:bg-cream dark:text-ink-900'
                : 'border-ink-200 bg-white hover:border-ink-300 dark:border-ink-700 dark:bg-ink-800 dark:hover:border-ink-600',
            )}
          >
            <button type="button" onClick={() => onPick(o)} className="min-w-0 flex-1 text-left">
              <div className="font-medium">{optionText(o)}</div>
              <div className={clsx('mt-1 text-xs', value === o ? 'opacity-80' : 'text-ink-500')}>{descText(o)}</div>
            </button>
            <button
              type="button"
              onClick={() => onPreview(o)}
              className="shrink-0 rounded-md p-1 opacity-80 hover:opacity-100"
              title={previewText}
              aria-label={previewText}
            >
              <Icon name="Volume2" size="md" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function IndentedStack({ children }: { children: ReactNode; className?: never }) {
  return <div className="space-y-3 pl-8">{children}</div>;
}

export interface MoodPreviewCardProps {
  mood: 'hero' | 'stressed' | 'guarding' | 'sleeping';
  glyph: string;
  title: string;
  description: string;
  className?: never;
}

export function MoodPreviewCard({ mood, glyph, title, description }: MoodPreviewCardProps) {
  return (
    <div className="flex flex-col items-center rounded-xl border border-ink-200 bg-white p-3 text-center dark:border-ink-700 dark:bg-ink-800">
      <div className={clsx('relative mb-2 h-9 w-9', `mood-${mood}`)}>
        <span className="mood-glyph" style={{ fontSize: 18 }}>
          {glyph}
        </span>
      </div>
      <div className="text-sm font-semibold">{title}</div>
      <div className="mt-0.5 text-xs leading-snug text-ink-500">{description}</div>
    </div>
  );
}

export interface SettingsStickySaveBarProps {
  saved: boolean;
  dirty: boolean;
  savedLabel: string;
  unsavedLabel: string;
  noChangesLabel: string;
  saveLabel: string;
  onSave: () => void;
  className?: never;
}

export function SettingsStickySaveBar({
  saved,
  dirty,
  savedLabel,
  unsavedLabel,
  noChangesLabel,
  saveLabel,
  onSave,
}: SettingsStickySaveBarProps) {
  return (
    <div
      className="sticky bottom-0 -mx-4 mt-4 border-t border-ink-200 bg-cream/95 px-4 py-3 backdrop-blur sm:-mx-0 sm:rounded-b-2xl dark:border-ink-700 dark:bg-ink-900/95"
      style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
    >
      <div className="mx-auto flex max-w-3xl items-center justify-between">
        <div className="text-sm text-ink-500" aria-live="polite">
          {saved ? (
            <span className="inline-flex items-center gap-1 text-accent-600">
              <Icon name="Check" size="md" />
              {savedLabel}
            </span>
          ) : dirty ? (
            unsavedLabel
          ) : (
            noChangesLabel
          )}
        </div>
        <button onClick={onSave} disabled={!dirty} className="btn-primary">
          <Icon name="Save" size="md" /> {saveLabel}
        </button>
      </div>
    </div>
  );
}
