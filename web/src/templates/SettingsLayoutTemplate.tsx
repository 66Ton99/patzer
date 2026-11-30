import type React from 'react';
import { useTranslation } from 'react-i18next';
import { LANGUAGES, type Language } from '../lib/languages';
import { Volume2, Save, User as UserIcon, Palette, Sparkles, Type, Check, Smile } from 'lucide-react';
import type { Profile, BoardTheme, SiteTheme, SoundSet, MoveSoundSet } from '../state/auth';

export const AVATARS = [
  { emoji: '♟', key: 'pawn' },
  { emoji: '♞', key: 'knight' },
  { emoji: '♝', key: 'bishop' },
  { emoji: '♜', key: 'rook' },
  { emoji: '♛', key: 'queen' },
  { emoji: '♚', key: 'king' },
  { emoji: '🦊', key: 'fox' },
  { emoji: '🐯', key: 'tiger' },
  { emoji: '🦁', key: 'lion' },
  { emoji: '🐻', key: 'bear' },
  { emoji: '🐼', key: 'panda' },
  { emoji: '🐰', key: 'rabbit' },
  { emoji: '🐶', key: 'dog' },
  { emoji: '🐱', key: 'cat' },
  { emoji: '🐹', key: 'hamster' },
  { emoji: '🐢', key: 'turtle' },
  { emoji: '🐧', key: 'penguin' },
  { emoji: '🐳', key: 'whale' },
  { emoji: '⭐', key: 'star' },
  { emoji: '🌟', key: 'glowingStar' },
] as const;

export type AvatarKey = (typeof AVATARS)[number]['key'];

export interface SettingsLayoutTemplateProps {
  userRole?: string;
  form: Profile;
  langVoices: SpeechSynthesisVoice[];
  saved: boolean;
  dirty: boolean;
  hoveredAvatarKey: AvatarKey | null;
  onSet: <K extends keyof Profile>(key: K, val: Profile[K]) => void;
  onSave: () => void;
  onHoverAvatar: (key: AvatarKey | null) => void;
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
  hoveredAvatarKey,
  onSet,
  onSave,
  onHoverAvatar,
  onPreviewSoundSet,
  onPreviewMoveSoundSet,
  onPreviewTts,
}: SettingsLayoutTemplateProps) {
  const { t } = useTranslation();

  const selectedAvatar = AVATARS.find((a) => a.emoji === form.avatar_emoji);
  const activeAvatarKey = hoveredAvatarKey ?? selectedAvatar?.key ?? 'pawn';
  const activeAvatarLabel = t(`settings.avatars.${activeAvatarKey}`);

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
            <div
              className="flex h-16 w-16 items-center justify-center rounded-2xl bg-ink-100 text-3xl dark:bg-ink-700"
              title={activeAvatarLabel}
            >
              {form.avatar_emoji}
            </div>
            <div className="flex-1">
              <label className="label mb-1 block">{t('settings.displayName')}</label>
              <input className="input" value={form.display_name} onChange={(e) => onSet('display_name', e.target.value)} />
            </div>
          </div>
          <div className="sm:col-span-2">
            <div className="mb-1 flex items-baseline gap-2">
              <label className="label">{t('settings.avatar')}</label>
              <span className="text-xs text-ink-500">
                · {t(`settings.avatars.${activeAvatarKey}`)}
              </span>
            </div>
            <div className="flex flex-wrap gap-1">
              {AVATARS.map(({ emoji, key }) => {
                const label = t(`settings.avatars.${key}`);
                return (
                  <button
                    key={emoji}
                    type="button"
                    aria-label={label}
                    onClick={() => onSet('avatar_emoji', emoji)}
                    onMouseEnter={() => onHoverAvatar(key)}
                    onMouseLeave={() => onHoverAvatar(null)}
                    onFocus={() => onHoverAvatar(key)}
                    onBlur={() => onHoverAvatar(null)}
                    className={`group relative flex h-10 w-10 items-center justify-center rounded-lg text-xl transition-colors
                      ${form.avatar_emoji === emoji ? 'bg-ink-900 text-cream ring-2 ring-accent-500/30 dark:bg-cream dark:text-ink-900' : 'hover:bg-ink-100 dark:hover:bg-ink-800'}`}
                  >
                    <span>{emoji}</span>
                    <span
                      role="tooltip"
                      className="pointer-events-none absolute -top-8 left-1/2 z-20 hidden -translate-x-1/2 whitespace-nowrap rounded-md bg-ink-900 px-2 py-0.5 text-xs text-white shadow-md group-hover:block group-focus:block dark:bg-cream dark:text-ink-900"
                    >
                      {label}
                    </span>
                  </button>
                );
              })}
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
              <option value="kid">{t('settings.audienceKid')}</option>
              <option value="beginner">{t('settings.audienceBeginner')}</option>
              <option value="intermediate">{t('settings.audienceIntermediate')}</option>
              <option value="advanced">{t('settings.audienceAdvanced')}</option>
            </select>
          </div>
          <div>
            <label className="label mb-1 block">{t('settings.lichessUsername')}</label>
            <input className="input" placeholder="e.g. magnuscarlsen" value={form.lichess_username ?? ''}
              onChange={(e) => onSet('lichess_username', e.target.value)} />
            <p className="mt-1 text-xs text-ink-500">{t('settings.lichessHelp')}</p>
          </div>
          <div>
            <label className="label mb-1 block">{t('settings.chesscomUsername')}</label>
            <input className="input" placeholder="e.g. magnuscarlsen" value={form.chesscom_username ?? ''}
              onChange={(e) => onSet('chesscom_username', e.target.value)} />
            <p className="mt-1 text-xs text-ink-500">{t('settings.chesscomHelp')}</p>
          </div>
        </div>
      </section>

      {/* Appearance */}
      <section className="card overflow-hidden">
        <div className="section-header">
          <div className="section-icon bg-amber-500/15 text-amber-600 dark:text-amber-400"><Palette className="h-4 w-4" /></div>
          <div>
            <div className="section-title">{t('settings.appearance')}</div>
            <div className="section-desc">{t('settings.appearanceDesc')}</div>
          </div>
        </div>
        <div className="space-y-4 p-5">
          <div>
            <label className="label mb-2 block">{t('settings.siteTheme')}</label>
            <div className="grid grid-cols-3 gap-3">
              {(['auto','light','dark'] as const).map((th) => (
                <SiteThemeOption key={th} value={th} selected={form.site_theme === th} onPick={() => onSet('site_theme', th)} label={t(`settings.theme${th[0].toUpperCase()}${th.slice(1)}`)} />
              ))}
            </div>
          </div>
          <div>
            <label className="label mb-2 block">{t('settings.boardTheme')}</label>
            <div className="grid grid-cols-3 gap-3">
              {(['wood','green','blue'] as const).map((th) => (
                <BoardThemeOption key={th} value={th} selected={form.board_theme === th} onPick={() => onSet('board_theme', th)} label={t(`settings.theme${th[0].toUpperCase()}${th.slice(1)}`)} />
              ))}
            </div>
          </div>
          <div>
            <label className="label mb-1 block">{t('settings.pieceSet')}</label>
            <select className="input" value={form.piece_set} onChange={(e) => onSet('piece_set', e.target.value as Profile['piece_set'])}>
              <option value="cburnett">cburnett ({t('settings.pieceLichess')})</option>
              <option value="merida">merida</option>
              <option value="alpha">alpha</option>
              <option value="cheq">cheq</option>
              <option value="leipzig">leipzig</option>
            </select>
          </div>
        </div>
      </section>

      {/* AI Coach */}
      <section className="card overflow-hidden">
        <div className="section-header">
          <div className="section-icon bg-purple-500/15 text-purple-600 dark:text-purple-400"><Sparkles className="h-4 w-4" /></div>
          <div>
            <div className="section-title">{t('settings.aiCoach')}</div>
            <div className="section-desc">{t('settings.aiCoachDesc')}</div>
          </div>
        </div>
        <div className="space-y-4 p-5">
          <div>
            <label className="label mb-1 block">{t('settings.coachBehavior')}</label>
            <select className="input" value={form.coach_behavior} onChange={(e) => onSet('coach_behavior', e.target.value as Profile['coach_behavior'])}>
              <option value="always">{t('settings.coachAlways')}</option>
              <option value="on_demand">{t('settings.coachOnDemand')}</option>
              <option value="silent">{t('settings.coachSilent')}</option>
            </select>
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={!!form.blunder_warning} onChange={(e) => onSet('blunder_warning', e.target.checked ? 1 : 0)} className="rounded" />
            <span className="text-sm">{t('settings.blunderWarning')}</span>
          </label>
          <div className="rounded-xl border border-ink-200 bg-ink-50/50 p-4 dark:border-ink-700 dark:bg-ink-800/40">
            <label className="flex items-start gap-2 cursor-pointer">
              <input type="checkbox" checked={!!form.kid_piece_emotions} onChange={(e) => onSet('kid_piece_emotions', e.target.checked ? 1 : 0)} className="mt-1 rounded" />
              <div>
                <span className="text-sm font-medium flex items-center gap-1.5">
                  <Smile className="h-4 w-4 text-accent-500" />
                  {t('settings.kidEmotions')}
                </span>
                <p className="mt-1 text-xs text-ink-500 leading-relaxed">
                  {t('settings.kidEmotionsDesc')}
                </p>
              </div>
            </label>
            {form.kid_piece_emotions ? (
              <div className="mt-3 pt-3 border-t border-ink-200 dark:border-ink-700">
                <div className="text-xs font-medium text-ink-600 dark:text-ink-400 mb-2">
                  {t('settings.kidEmotionsMoodsTitle')}:
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <MoodPreview moodClass="piece-mood-in-danger" glyph="😨" title={t('settings.kidMoodThreatened')} desc={t('settings.kidMoodThreatenedDesc')} />
                  <MoodPreview moodClass="piece-mood-attacker" glyph="😼" title={t('settings.kidMoodAttacking')} desc={t('settings.kidMoodAttackingDesc')} />
                  <MoodPreview moodClass="piece-mood-defender" glyph="🛡️" title={t('settings.kidMoodDefending')} desc={t('settings.kidMoodDefendingDesc')} />
                  <MoodPreview moodClass="piece-mood-active" glyph="✨" title={t('settings.kidMoodActive')} desc={t('settings.kidMoodActiveDesc')} />
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {/* Sound & Voice */}
      <section className="card overflow-hidden">
        <div className="section-header">
          <div className="section-icon bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"><Volume2 className="h-4 w-4" /></div>
          <div>
            <div className="section-title">{t('settings.soundVoice')}</div>
            <div className="section-desc">{t('settings.soundVoiceDesc')}</div>
          </div>
        </div>
        <div className="space-y-4 p-5">
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={!!form.sound_enabled} onChange={(e) => onSet('sound_enabled', e.target.checked ? 1 : 0)} className="rounded" />
            <span className="text-sm font-medium">{t('settings.soundEffects')}</span>
          </label>
          {form.sound_enabled ? (
            <div className="space-y-3 rounded-xl border border-ink-200 bg-ink-50/50 p-4 dark:border-ink-700 dark:bg-ink-800/40">
              <SoundChoice
                label={t('settings.moveSoundSet')}
                options={['classic', 'board'] as const}
                value={form.move_sound_set}
                optionText={(s) => t(`settings.moveSoundSetOption.${s}`)}
                descText={(s) => t(`settings.moveSoundSetDesc.${s}`)}
                previewText={t('settings.soundSetPreview')}
                onPick={(s) => onSet('move_sound_set', s)}
                onPreview={onPreviewMoveSoundSet}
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
          ) : null}

          <div className="border-t border-ink-100 pt-3 dark:border-ink-700/60" />

          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={!!form.tts_enabled} onChange={(e) => onSet('tts_enabled', e.target.checked ? 1 : 0)} className="rounded" />
            <span className="text-sm font-medium">{t('settings.tts')}</span>
          </label>
          {form.tts_enabled && (
            <>
              <div>
                <label className="label mb-1 block">{t('settings.ttsVoice')}</label>
                <select className="input" value={form.tts_voice ?? ''} onChange={(e) => onSet('tts_voice', e.target.value || null)}>
                  <option value="">{t('settings.ttsDefaultVoice')}</option>
                  {langVoices.map((v) => (
                    <option key={v.name} value={v.name}>{v.name} ({v.lang})</option>
                  ))}
                </select>
                {langVoices.length === 0 && (
                  <p className="mt-1 text-xs text-ink-400">{t('settings.ttsNoVoices')}</p>
                )}
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label mb-1 block">{t('settings.ttsRate')}: <span className="font-mono text-ink-700 dark:text-ink-200">{form.tts_rate.toFixed(2)}</span></label>
                  <input type="range" min={0.5} max={2} step={0.05} value={form.tts_rate} onChange={(e) => onSet('tts_rate', Number(e.target.value))} className="w-full" />
                </div>
                <div>
                  <label className="label mb-1 block">{t('settings.ttsPitch')}: <span className="font-mono text-ink-700 dark:text-ink-200">{form.tts_pitch.toFixed(2)}</span></label>
                  <input type="range" min={0} max={2} step={0.05} value={form.tts_pitch} onChange={(e) => onSet('tts_pitch', Number(e.target.value))} className="w-full" />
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
      <div className="sticky bottom-0 -mx-4 mt-4 border-t border-ink-200 bg-cream/95 px-4 py-3 backdrop-blur sm:-mx-0 sm:rounded-b-2xl dark:border-ink-700 dark:bg-ink-900/95"
           style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}>
        <div className="mx-auto flex max-w-3xl items-center justify-between">
          <div className="text-sm text-ink-500" aria-live="polite">
            {saved ? <span className="inline-flex items-center gap-1 text-accent-600"><Check className="h-4 w-4" />{t('settings.saved')}</span>
              : dirty ? t('settings.unsaved') : t('settings.noChanges')}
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
    <button type="button" onClick={onPick}
      className={`group relative overflow-hidden rounded-xl border p-2 text-xs font-medium transition-all
        ${selected ? 'border-ink-900 ring-2 ring-accent-500/30 dark:border-cream' : 'border-ink-200 hover:border-ink-300 dark:border-ink-700 dark:hover:border-ink-600'}`}>
      <div className="relative h-16 overflow-hidden rounded-lg">
        {value === 'light' && <div className="h-full w-full bg-gradient-to-br from-cream to-amber-50">
          <div className="absolute inset-x-2 top-2 h-1 rounded bg-ink-200" />
          <div className="absolute inset-x-2 top-4 h-1 w-12 rounded bg-ink-300" />
          <div className="absolute bottom-2 left-2 h-3 w-3 rounded-full bg-accent-500" />
        </div>}
        {value === 'dark' && <div className="h-full w-full bg-gradient-to-br from-ink-900 to-ink-800">
          <div className="absolute inset-x-2 top-2 h-1 rounded bg-ink-700" />
          <div className="absolute inset-x-2 top-4 h-1 w-12 rounded bg-ink-600" />
          <div className="absolute bottom-2 left-2 h-3 w-3 rounded-full bg-accent-500" />
        </div>}
        {value === 'auto' && <div className="grid h-full w-full grid-cols-2">
          <div className="bg-cream"><div className="m-2 h-1 w-8 rounded bg-ink-300" /></div>
          <div className="bg-ink-900"><div className="m-2 h-1 w-8 rounded bg-ink-600" /></div>
        </div>}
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
    wood:  { l: '#f0d9b5', d: '#b58863' },
    green: { l: '#eeeed2', d: '#769656' },
    blue:  { l: '#dee3e6', d: '#788a94' },
  }[value];
  return (
    <button type="button" onClick={onPick}
      className={`group relative overflow-hidden rounded-xl border p-2 text-xs font-medium transition-all
        ${selected ? 'border-ink-900 ring-2 ring-accent-500/30 dark:border-cream' : 'border-ink-200 hover:border-ink-300 dark:border-ink-700 dark:hover:border-ink-600'}`}>
      <div className="relative">
        <div className="grid aspect-square w-full grid-cols-8 grid-rows-8 overflow-hidden rounded-lg shadow-inner">
          {Array.from({ length: 64 }).map((_, i) => {
            const x = i % 8; const y = Math.floor(i / 8);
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

function SoundChoice<T extends string>({ label, options, value, optionText, descText, previewText, onPick, onPreview }: {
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
          <div key={o} className={`flex items-start gap-2 rounded-xl border p-3 text-sm transition-colors
            ${value === o
              ? 'border-ink-900 bg-ink-900 text-cream dark:border-cream dark:bg-cream dark:text-ink-900'
              : 'border-ink-200 bg-white hover:border-ink-300 dark:border-ink-700 dark:bg-ink-800 dark:hover:border-ink-600'}`}>
            <button type="button" onClick={() => onPick(o)} className="min-w-0 flex-1 text-left">
              <div className="font-medium">{optionText(o)}</div>
              <div className={`mt-1 text-xs ${value === o ? 'opacity-80' : 'text-ink-500'}`}>{descText(o)}</div>
            </button>
            <button type="button" onClick={() => onPreview(o)} className="shrink-0 rounded-md p-1 opacity-80 hover:opacity-100"
              title={previewText} aria-label={previewText}>
              <Volume2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
