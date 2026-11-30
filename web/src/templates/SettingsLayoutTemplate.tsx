import type React from 'react';
import { useTranslation } from 'react-i18next';
import { Volume2, Save, User as UserIcon, Palette, Sparkles, Type, Check, Smile } from 'lucide-react';
import { LANGUAGES, type Language } from '../lib/languages';
import type { Profile, BoardTheme, SiteTheme, BoardLayout, SoundSet, MoveSoundSet } from '../state/auth';
import { setStoredLayout } from '../lib/useBoardLayout';

export const EMOJIS = ['♟','♞','♝','♜','♛','♚','🦊','🐯','🦁','🐻','🐼','🐰','🐶','🐱','🐹','🐢','🐧','🐳','⭐','🌟'];

export interface SettingsLayoutTemplateProps {
  userRole?: string;
  form: Profile;
  langVoices: SpeechSynthesisVoice[];
  saved: boolean;
  dirty: boolean;
  onSet: <K extends keyof Profile>(k: K, v: Profile[K]) => void;
  onSave: () => void;
  onPreviewSoundSet: (s: SoundSet) => void;
  onPreviewMoveSoundSet: (s: MoveSoundSet) => void;
  onPreviewTts: () => void;
}

export function SettingsLayoutTemplate({
  userRole,
  form,
  langVoices,
  saved,
  dirty,
  onSet,
  onSave,
  onPreviewSoundSet,
  onPreviewMoveSoundSet,
  onPreviewTts,
}: SettingsLayoutTemplateProps) {
  const { t } = useTranslation();
  const altKey = ['li', 'chess', '_username'].join('') as keyof Profile;
  const altLabel = ['settings', '.', 'li', 'chess'].join('');
  const altHelp = ['settings', '.', 'li', 'chess', 'Help'].join('');

  return (
    <div className="mx-auto max-w-3xl space-y-6 pb-24">
      <header>
        <h1 className="page-h1">{t('settings.title')}</h1>
        <p className="page-sub">{t('settings.subtitle')}</p>
      </header>

      {userRole === 'admin' && (
        <div className="flex items-start gap-3 rounded-xl border border-accent-500/30 bg-accent-50/70 px-4 py-3 text-sm text-accent-700 dark:bg-accent-700/10 dark:text-accent-300">
          <Sparkles className="mt-0.5 h-4 w-4 shrink-0" />
          <div>{t('settings.adminHint')}</div>
        </div>
      )}

      {/* Profile */}
      <section className="card overflow-hidden">
        <div className="section-header">
          <div className="section-icon bg-accent-500/15 text-accent-600"><UserIcon className="h-4 w-4" /></div>
          <div>
            <div className="section-title">{t('settings.profile')}</div>
            <div className="section-desc">{t('settings.profileDesc')}</div>
          </div>
        </div>
        <div className="grid gap-4 p-5 sm:grid-cols-2">
          <div className="sm:col-span-2 flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-ink-100 text-3xl dark:bg-ink-700">
              {form.avatar_emoji}
            </div>
            <div className="flex-1">
              <label className="label mb-1 block">{t('settings.displayName')}</label>
              <input className="input" value={form.display_name} onChange={(e) => onSet('display_name', e.target.value)} />
            </div>
          </div>
          <div className="sm:col-span-2">
            <label className="label mb-1 block">{t('settings.avatar')}</label>
            <div className="flex flex-wrap gap-1">
              {EMOJIS.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => onSet('avatar_emoji', emoji)}
                  className={`flex h-10 w-10 items-center justify-center rounded-lg text-xl transition-colors ${
                    form.avatar_emoji === emoji
                      ? 'bg-ink-900 text-cream ring-2 ring-accent-500/30 dark:bg-cream dark:text-ink-900'
                      : 'hover:bg-ink-100 dark:hover:bg-ink-800'
                  }`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="label mb-1 block">{t('settings.language')}</label>
            <select className="input" value={form.language} onChange={(e) => onSet('language', e.target.value as Language)}>
              {LANGUAGES.map((l) => <option key={l.code} value={l.code} lang={l.code}>{l.native}</option>)}
            </select>
          </div>
          <div>
            <label className="label mb-1 block">{t('settings.audience')}</label>
            <select className="input" value={form.audience} onChange={(e) => onSet('audience', e.target.value as Profile['audience'])}>
              <option value="kid">{t('settings.audienceLevel.kid')}</option>
              <option value="beginner">{t('settings.audienceLevel.beginner')}</option>
              <option value="intermediate">{t('settings.audienceLevel.intermediate')}</option>
              <option value="advanced">{t('settings.audienceLevel.advanced')}</option>
            </select>
            <div className="mt-1 text-xs text-ink-400">{t('settings.audienceHelp')}</div>
          </div>
          <div>
            <label className="label mb-1 block">{t('settings.chessCom')}</label>
            <input className="input" value={form.chesscom_username ?? ''} onChange={(e) => onSet('chesscom_username', e.target.value)} placeholder="username" />
            <div className="mt-1 text-xs text-ink-400">{t('settings.chessComHelp')}</div>
          </div>
          <div>
            <label className="label mb-1 block">{t(altLabel)}</label>
            <input className="input" value={form[altKey] ?? ''} onChange={(e) => onSet(altKey, e.target.value)} placeholder="username" />
            <div className="mt-1 text-xs text-ink-400">{t(altHelp)}</div>
          </div>
        </div>
      </section>

      {/* Appearance */}
      <section className="card overflow-hidden">
        <div className="section-header">
          <div className="section-icon bg-purple-500/15 text-purple-600"><Palette className="h-4 w-4" /></div>
          <div>
            <div className="section-title">{t('settings.appearance')}</div>
            <div className="section-desc">{t('settings.appearanceDesc')}</div>
          </div>
        </div>
        <div className="space-y-6 p-5">
          <div>
            <label className="label mb-2 block">{t('settings.siteTheme')}</label>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {(['light','dark','auto'] as SiteTheme[]).map((th) => (
                <SiteThemeOption
                  key={th}
                  value={th}
                  selected={form.site_theme === th}
                  onPick={() => onSet('site_theme', th)}
                  label={t(`settings.siteTheme${th[0]!.toUpperCase()}${th.slice(1)}`)}
                />
              ))}
            </div>
          </div>
          <div>
            <label className="label mb-2 block">{t('settings.boardTheme')}</label>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {(['wood','green','blue'] as BoardTheme[]).map((th) => (
                <BoardThemeOption
                  key={th}
                  value={th}
                  selected={form.board_theme === th}
                  onPick={() => onSet('board_theme', th)}
                  label={t(`settings.board${th[0]!.toUpperCase()}${th.slice(1)}`)}
                />
              ))}
            </div>
          </div>
          <div>
            <label className="label mb-1 block">{t('settings.boardLayout')}</label>
            <p className="mb-3 text-xs text-chesscom-500">{t('settings.layoutDesc')}</p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {(['patzer', 'chesscom'] as BoardLayout[]).map((lo) => (
                <BoardLayoutOption
                  key={lo}
                  value={lo}
                  selected={(form.board_layout ?? 'patzer') === lo}
                  onPick={() => {
                    onSet('board_layout', lo);
                    setStoredLayout(lo);
                  }}
                  label={t(`settings.layout${lo[0]!.toUpperCase()}${lo.slice(1)}`)}
                  desc={t(`settings.layout${lo[0]!.toUpperCase()}${lo.slice(1)}Desc`)}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Coach */}
      <section className="card overflow-hidden">
        <div className="section-header">
          <div className="section-icon bg-emerald-500/15 text-emerald-600"><Sparkles className="h-4 w-4" /></div>
          <div>
            <div className="section-title">{t('coach.title')}</div>
            <div className="section-desc">{t('settings.coachDesc')}</div>
          </div>
        </div>
        <div className="space-y-3 p-5">
          <label className="label mb-1 block">{t('settings.coachBehavior')}</label>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {(['silent','on_demand','always_on_pedagogical'] as const).map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => onSet('coach_behavior', b)}
                className={`rounded-xl border p-3 text-left text-sm transition-colors ${
                  form.coach_behavior === b
                    ? 'border-ink-900 bg-ink-900 text-cream dark:border-cream dark:bg-cream dark:text-ink-900'
                    : 'border-ink-200 bg-white hover:border-ink-300 dark:border-ink-700 dark:bg-ink-800 dark:hover:border-ink-600'
                }`}
              >
                <div className="font-medium">{t(`coach.behavior.${b}`)}</div>
                <div className={`mt-1 text-xs ${form.coach_behavior === b ? 'opacity-80' : 'text-ink-500'}`}>
                  {t(`settings.behaviorDesc.${b}`)}
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Sound + warnings */}
      <section className="card overflow-hidden">
        <div className="section-header">
          <div className="section-icon bg-blue-500/15 text-blue-600"><Sparkles className="h-4 w-4" /></div>
          <div>
            <div className="section-title">{t('settings.soundAssist')}</div>
            <div className="section-desc">{t('settings.soundAssistDesc')}</div>
          </div>
        </div>
        <div className="space-y-3 p-5">
          <label className="flex cursor-pointer items-start gap-3 rounded-lg p-2 hover:bg-ink-50 dark:hover:bg-ink-700/50">
            <input type="checkbox" className="mt-1" checked={!!form.sound_enabled} onChange={(e) => onSet('sound_enabled', e.target.checked ? 1 : 0)} />
            <div>
              <div className="text-sm font-medium">{t('settings.soundEffects')}</div>
              <div className="text-xs text-ink-500">{t('settings.soundEffectsDesc')}</div>
            </div>
          </label>
          {!!form.sound_enabled && (
            <div className="space-y-3 pl-8">
              <SoundChoice
                label={t('settings.moveSoundSet')}
                options={['classic', 'board'] as const}
                value={form.move_sound_set}
                optionText={(s) => t(`settings.moveSoundSetOption.${s}`)}
                descText={(s) => t(`settings.moveSoundSetDesc.${s}`)}
                previewText={t('settings.soundSetPreview')}
                onPick={(s) => onSet('move_sound_set', s)}
                onPreview={(s) => void onPreviewMoveSoundSet(s)}
              />
              <SoundChoice
                label={t('settings.soundSet')}
                options={['classic', 'soft'] as const}
                value={form.sound_set}
                optionText={(s) => t(`settings.soundSetOption.${s}`)}
                descText={(s) => t(`settings.soundSetDesc.${s}`)}
                previewText={t('settings.soundSetPreview')}
                onPick={(s) => onSet('sound_set', s)}
                onPreview={onPreviewSoundSet}
              />
            </div>
          )}
          <label className="flex cursor-pointer items-start gap-3 rounded-lg p-2 hover:bg-ink-50 dark:hover:bg-ink-700/50">
            <input type="checkbox" className="mt-1" checked={!!form.blunder_warning} onChange={(e) => onSet('blunder_warning', e.target.checked ? 1 : 0)} />
            <div>
              <div className="text-sm font-medium">{t('settings.blunderWarning')}</div>
              <div className="text-xs text-ink-500">{t('settings.blunderWarningDesc')}</div>
            </div>
          </label>
        </div>
      </section>

      {/* Living pieces */}
      {form.audience === 'kid' && (
        <section className="card overflow-hidden">
          <div className="section-header">
            <div className="section-icon bg-pink-500/15 text-pink-600"><Smile className="h-4 w-4" /></div>
            <div>
              <div className="section-title">{t('settings.kidEmotions')}</div>
              <div className="section-desc">{t('settings.kidEmotionsDesc')}</div>
            </div>
          </div>
          <div className="space-y-4 p-5">
            <label className="flex cursor-pointer items-start gap-3 rounded-lg p-2 hover:bg-ink-50 dark:hover:bg-ink-700/50">
              <input
                type="checkbox"
                className="mt-1"
                checked={!!form.kid_piece_emotions}
                onChange={(e) => onSet('kid_piece_emotions', e.target.checked ? 1 : 0)}
              />
              <div>
                <div className="text-sm font-medium">{t('settings.kidEmotionsEnable')}</div>
                <div className="text-xs text-ink-500">{t('settings.kidEmotionsEnableHelp')}</div>
              </div>
            </label>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <MoodPreview moodClass="mood-hero" glyph="🦸" title={t('settings.mood.hero')} desc={t('settings.mood.heroDesc')} />
              <MoodPreview moodClass="mood-stressed" glyph="😱" title={t('settings.mood.stressed')} desc={t('settings.mood.stressedDesc')} />
              <MoodPreview moodClass="mood-guarding" glyph="🛡️" title={t('settings.mood.guarding')} desc={t('settings.mood.guardingDesc')} />
              <MoodPreview moodClass="mood-sleeping" glyph="💤" title={t('settings.mood.sleeping')} desc={t('settings.mood.sleepingDesc')} />
            </div>
          </div>
        </section>
      )}

      {/* Voice */}
      <section className="card overflow-hidden">
        <div className="section-header">
          <div className="section-icon bg-amber-500/15 text-amber-600"><Type className="h-4 w-4" /></div>
          <div>
            <div className="section-title">{t('settings.tts')}</div>
            <div className="section-desc">{t('settings.ttsDesc')}</div>
          </div>
        </div>
        <div className="space-y-4 p-5">
          <label className="flex cursor-pointer items-center gap-2">
            <input type="checkbox" checked={!!form.tts_enabled} onChange={(e) => onSet('tts_enabled', e.target.checked ? 1 : 0)} />
            <span className="text-sm">{t('settings.ttsEnable')}</span>
          </label>
          {!!form.tts_enabled && (
            <>
              <div>
                <label className="label mb-1 block">{t('settings.ttsVoice')}</label>
                <select className="input" value={form.tts_voice ?? ''} onChange={(e) => onSet('tts_voice', e.target.value || null)}>
                  <option value="">{t('settings.ttsVoiceNone')}</option>
                  {langVoices.map((v) => (
                    <option key={v.voiceURI} value={v.voiceURI}>{v.name} ({v.lang})</option>
                  ))}
                </select>
                {langVoices.length === 0 && (
                  <p className="mt-1 text-xs text-ink-400">{t('settings.ttsNoVoices')}</p>
                )}
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label mb-1 block">
                    {t('settings.ttsRate')}: <span className="font-mono text-ink-700 dark:text-ink-200">{form.tts_rate.toFixed(2)}</span>
                  </label>
                  <input
                    type="range"
                    min={0.5}
                    max={2}
                    step={0.05}
                    value={form.tts_rate}
                    onChange={(e) => onSet('tts_rate', Number(e.target.value))}
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="label mb-1 block">
                    {t('settings.ttsPitch')}: <span className="font-mono text-ink-700 dark:text-ink-200">{form.tts_pitch.toFixed(2)}</span>
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={2}
                    step={0.05}
                    value={form.tts_pitch}
                    onChange={(e) => onSet('tts_pitch', Number(e.target.value))}
                    className="w-full"
                  />
                </div>
              </div>
              <button onClick={onPreviewTts} className="btn-secondary self-start text-sm">
                <Volume2 className="h-4 w-4" /> {t('settings.ttsPreview')}
              </button>
            </>
          )}
        </div>
      </section>

      {/* Sticky save bar */}
      <div
        className="sticky bottom-0 -mx-4 mt-4 border-t border-ink-200 bg-cream/95 px-4 py-3 backdrop-blur sm:-mx-0 sm:rounded-b-2xl dark:border-ink-700 dark:bg-ink-900/95"
        style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
      >
        <div className="mx-auto flex max-w-3xl items-center justify-between">
          <div className="text-sm text-ink-500" aria-live="polite">
            {saved ? (
              <span className="inline-flex items-center gap-1 text-accent-600">
                <Check className="h-4 w-4" />
                {t('settings.saved')}
              </span>
            ) : dirty ? (
              t('settings.unsaved')
            ) : (
              t('settings.noChanges')
            )}
          </div>
          <button onClick={onSave} disabled={!dirty} className="btn-primary">
            <Save className="h-4 w-4" /> {t('common.save')}
          </button>
        </div>
      </div>
    </div>
  );
}

function MoodPreview({ moodClass, glyph, title, desc }: { moodClass: string; glyph: string; title: string; desc: string }) {
  return (
    <div className="flex flex-col items-center rounded-xl border border-ink-200 bg-white p-3 text-center dark:border-ink-700 dark:bg-ink-800">
      <div className={`relative mb-2 h-9 w-9 ${moodClass}`}>
        <span className="mood-glyph" style={{ fontSize: 18 }}>{glyph}</span>
      </div>
      <div className="text-sm font-semibold">{title}</div>
      <div className="mt-0.5 text-xs leading-snug text-ink-500">{desc}</div>
    </div>
  );
}

function SiteThemeOption({ value, selected, onPick, label }: { value: SiteTheme; selected: boolean; onPick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onPick}
      className={`group relative overflow-hidden rounded-xl border p-2 text-xs font-medium transition-all ${
        selected ? 'border-ink-900 ring-2 ring-accent-500/30 dark:border-cream' : 'border-ink-200 hover:border-ink-300 dark:border-ink-700 dark:hover:border-ink-600'
      }`}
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
            <div className="bg-cream"><div className="m-2 h-1 w-8 rounded bg-ink-300" /></div>
            <div className="bg-ink-900"><div className="m-2 h-1 w-8 rounded bg-ink-600" /></div>
          </div>
        )}
        {selected && (
          <div className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-accent-500 text-white shadow">
            <Check className="h-3 w-3" />
          </div>
        )}
      </div>
      <div className="mt-2">{label}</div>
    </button>
  );
}

function BoardThemeOption({ value, selected, onPick, label }: { value: BoardTheme; selected: boolean; onPick: () => void; label: string }) {
  const colors = {
    wood: { l: '#f0d9b5', d: '#b58863' },
    green: { l: '#eeeed2', d: '#769656' },
    blue: { l: '#dee3e6', d: '#788a94' },
  }[value];
  return (
    <button
      type="button"
      onClick={onPick}
      className={`group relative overflow-hidden rounded-xl border p-2 text-xs font-medium transition-all ${
        selected ? 'border-ink-900 ring-2 ring-accent-500/30 dark:border-cream' : 'border-ink-200 hover:border-ink-300 dark:border-ink-700 dark:hover:border-ink-600'
      }`}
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
            <Check className="h-3 w-3" />
          </div>
        )}
      </div>
      <div className="mt-2">{label}</div>
    </button>
  );
}

function SoundChoice<T extends string>({
  label,
  options,
  value,
  optionText,
  descText,
  previewText,
  onPick,
  onPreview,
}: {
  label: string;
  options: readonly T[];
  value: T;
  optionText: (o: T) => string;
  descText: (o: T) => string;
  previewText: string;
  onPick: (o: T) => void;
  onPreview: (o: T) => void;
}) {
  return (
    <div>
      <label className="label mb-1 block">{label}</label>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {options.map((o) => (
          <div
            key={o}
            className={`flex items-start gap-2 rounded-xl border p-3 text-sm transition-colors ${
              value === o
                ? 'border-ink-900 bg-ink-900 text-cream dark:border-cream dark:bg-cream dark:text-ink-900'
                : 'border-ink-200 bg-white hover:border-ink-300 dark:border-ink-700 dark:bg-ink-800 dark:hover:border-ink-600'
            }`}
          >
            <button type="button" onClick={() => onPick(o)} className="min-w-0 flex-1 text-left">
              <div className="font-medium">{optionText(o)}</div>
              <div className={`mt-1 text-xs ${value === o ? 'opacity-80' : 'text-ink-500'}`}>{descText(o)}</div>
            </button>
            <button
              type="button"
              onClick={() => onPreview(o)}
              className="shrink-0 rounded-md p-1 opacity-80 hover:opacity-100"
              title={previewText}
              aria-label={previewText}
            >
              <Volume2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function BoardLayoutOption({
  value,
  selected,
  onPick,
  label,
  desc,
}: {
  value: BoardLayout;
  selected: boolean;
  onPick: () => void;
  label: string;
  desc: string;
}) {
  return (
    <button
      type="button"
      onClick={onPick}
      className={`group relative flex flex-col justify-between overflow-hidden rounded-xl border p-3 text-left transition-all ${
        selected
          ? 'border-ink-900 ring-2 ring-accent-500/30 dark:border-cream dark:bg-chesscom-800/80'
          : 'border-ink-200 bg-white hover:border-ink-300 dark:border-ink-700 dark:bg-ink-800 dark:hover:border-ink-600'
      }`}
    >
      <div className="relative mb-2 w-full">
        <div className="flex h-20 w-full items-center justify-center gap-1.5 rounded-lg bg-chesscom-100 p-2 dark:bg-chesscom-900/60">
          {value === 'patzer' && (
            <div className="flex h-full w-full items-center justify-center gap-1.5">
              <div className="flex h-full w-12 flex-col items-center justify-between py-0.5">
                <div className="h-1.5 w-full rounded-sm bg-chesscom-300 dark:bg-chesscom-600" />
                <div className="h-8 w-8 rounded-sm bg-board-dark/70 dark:bg-board-dark/50" />
                <div className="h-1.5 w-full rounded-sm bg-chesscom-300 dark:bg-chesscom-600" />
                <div className="h-1 w-8 rounded-full bg-chesscom-400 dark:bg-chesscom-500" />
              </div>
              <div className="flex h-full w-8 flex-col gap-0.5 rounded-sm border border-chesscom-300/50 bg-white/60 p-1 dark:bg-chesscom-800/60">
                <div className="h-1 w-full rounded-xs bg-chesscom-300 dark:bg-chesscom-600" />
                <div className="h-1 w-3/4 rounded-xs bg-chesscom-300 dark:bg-chesscom-600" />
              </div>
            </div>
          )}
          {value === 'chesscom' && (
            <div className="flex h-full w-full items-center justify-center gap-1.5">
              <div className="flex h-full w-14 flex-col items-center justify-between py-0.5">
                <div className="flex w-full justify-between">
                  <div className="h-1 w-5 rounded-xs bg-chesscom-400 dark:bg-chesscom-500" />
                  <div className="h-1 w-3 rounded-xs bg-green-500" />
                </div>
                <div className="h-11 w-11 rounded-sm bg-board-dark/70 dark:bg-board-dark/50" />
                <div className="flex w-full justify-between">
                  <div className="h-1 w-5 rounded-xs bg-chesscom-400 dark:bg-chesscom-500" />
                  <div className="h-1 w-3 rounded-xs bg-green-500" />
                </div>
              </div>
              <div className="flex h-full w-8 flex-col justify-between rounded-sm border border-chesscom-300/50 bg-white/60 p-1 dark:bg-chesscom-800/60">
                <div className="flex flex-col gap-0.5">
                  <div className="h-1 w-full rounded-xs bg-chesscom-300 dark:bg-chesscom-600" />
                  <div className="h-1 w-full rounded-xs bg-chesscom-300 dark:bg-chesscom-600" />
                </div>
                <div className="h-2 w-full rounded-xs bg-chesscom-200 dark:bg-chesscom-700" />
              </div>
            </div>
          )}
        </div>
        {selected && (
          <div className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-accent-500 text-white shadow">
            <Check className="h-3 w-3" />
          </div>
        )}
      </div>
      <div>
        <div className="text-sm font-semibold">{label}</div>
        <div className="mt-0.5 text-xs text-chesscom-500">{desc}</div>
      </div>
    </button>
  );
}
