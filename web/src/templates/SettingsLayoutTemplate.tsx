import { useTranslation } from 'react-i18next';
import { LANGUAGES, type Language } from '../lib/languages';
import type { Profile, BoardTheme, SiteTheme, SoundSet, MoveSoundSet } from '../state/auth';
import { speak } from '../lib/tts';
import {
  AdminHintBanner,
  AvatarPickerField,
  AvatarPreviewBox,
  BoardThemeOptionCard,
  Button,
  CoachBehaviorCard,
  Field,
  FieldGroup,
  Grid,
  GridCell,
  Heading,
  IndentedStack,
  MoodPreviewCard,
  Page,
  RangeSlider,
  Section,
  SettingsCheckRow,
  SettingsStickySaveBar,
  SiteThemeOptionCard,
  SoundChoiceGroup,
  Stack,
  Text,
} from '../components/ui';

export interface AvatarItem {
  emoji: string;
  key: string;
}

export interface SettingsLayoutTemplateProps {
  form: Profile;
  set: <K extends keyof Profile>(k: K, v: Profile[K]) => void;
  userRole?: string;
  avatars: readonly AvatarItem[];
  langVoices: SpeechSynthesisVoice[];
  saved: boolean;
  dirty: boolean;
  save: () => void;
  hoveredAvatarKey: string | null;
  setHoveredAvatarKey: (key: string | null) => void;
  previewSoundSet: (s: SoundSet) => void;
  previewMoveSoundSet: (s: MoveSoundSet) => void;
}

export function SettingsLayoutTemplate({
  form,
  set,
  userRole,
  avatars,
  langVoices,
  saved,
  dirty,
  save,
  hoveredAvatarKey,
  setHoveredAvatarKey,
  previewSoundSet,
  previewMoveSoundSet,
}: SettingsLayoutTemplateProps) {
  const { t, i18n } = useTranslation();

  const selectedAvatar = avatars.find((a) => a.emoji === form.avatar_emoji);
  const selectedAvatarLabel = selectedAvatar ? t(`settings.avatars.${selectedAvatar.key}`) : undefined;
  const hoveredAvatarLabel = hoveredAvatarKey ? t(`settings.avatars.${hoveredAvatarKey}`) : undefined;
  const activeAvatarLabel = hoveredAvatarLabel ?? selectedAvatarLabel;

  return (
    <Page width="3xl" gap={6} bottomPad="24">
      <Stack as="header" mode="block">
        <Heading level={1} size="page">
          {t('settings.title')}
        </Heading>
        <Text variant="pageSub">{t('settings.subtitle')}</Text>
      </Stack>

      {userRole === 'admin' && <AdminHintBanner>{t('settings.adminHint')}</AdminHintBanner>}

      <Section
        icon="User"
        iconTone="accent"
        overflowHidden={false}
        roundedTopHeader
        headerTitleAsDiv
        title={t('settings.profile')}
        description={t('settings.profileDesc')}
        bodyPreset="grid-2-p5"
      >
        <GridCell colSpan="sm-2" rowCenterGap4>
          <AvatarPreviewBox emoji={form.avatar_emoji} title={selectedAvatarLabel} />
          <Stack mode="block" flex1>
            <Field
              unwrap
              label={t('settings.displayName')}
              value={form.display_name}
              onChange={(e) => set('display_name', e.target.value)}
            />
          </Stack>
        </GridCell>
        <AvatarPickerField
          label={t('settings.avatar')}
          activeAvatarLabel={activeAvatarLabel}
          selectedEmoji={form.avatar_emoji}
          options={avatars.map(({ emoji, key }) => ({
            emoji,
            key,
            label: t(`settings.avatars.${key}`),
          }))}
          onSelect={(emoji) => set('avatar_emoji', emoji)}
          onHover={setHoveredAvatarKey}
        />
        <Field
          as="select"
          label={t('settings.language')}
          value={form.language}
          onChange={(e) => set('language', e.target.value as Language)}
          options={LANGUAGES.map((l) => ({ value: l.code, label: l.native, lang: l.code }))}
        />
        <Field
          as="select"
          label={t('settings.audience')}
          value={form.audience}
          onChange={(e) => set('audience', e.target.value as Profile['audience'])}
          options={[
            { value: 'kid', label: t('settings.audienceLevel.kid') },
            { value: 'beginner', label: t('settings.audienceLevel.beginner') },
            { value: 'intermediate', label: t('settings.audienceLevel.intermediate') },
            { value: 'advanced', label: t('settings.audienceLevel.advanced') },
          ]}
          help={t('settings.audienceHelp')}
          helpTag="div"
        />
        <Field
          label={t('settings.chessCom')}
          value={form.chesscom_username ?? ''}
          onChange={(e) => set('chesscom_username', e.target.value)}
          placeholder="username"
          help={t('settings.chessComHelp')}
          helpTag="div"
        />
        <Field
          label={t('settings.lichess')}
          value={form.lichess_username ?? ''}
          onChange={(e) => set('lichess_username', e.target.value)}
          placeholder="username"
          help={t('settings.lichessHelp')}
          helpTag="div"
        />
      </Section>

      <Section
        icon="Palette"
        iconTone="purple"
        headerTitleAsDiv
        title={t('settings.appearance')}
        description={t('settings.appearanceDesc')}
        padding="lg"
        gap={6}
      >
        <FieldGroup label={t('settings.siteTheme')} labelBottom={2}>
          <Grid cols="1-sm-3" gap={3}>
            {(['light', 'dark', 'auto'] as SiteTheme[]).map((th) => (
              <SiteThemeOptionCard
                key={th}
                value={th}
                selected={form.site_theme === th}
                label={t(`settings.siteTheme${th[0]!.toUpperCase()}${th.slice(1)}`)}
                onPick={() => set('site_theme', th)}
              />
            ))}
          </Grid>
        </FieldGroup>
        <FieldGroup label={t('settings.boardTheme')} labelBottom={2}>
          <Grid cols="1-sm-3" gap={3}>
            {(['wood', 'green', 'blue'] as BoardTheme[]).map((th) => (
              <BoardThemeOptionCard
                key={th}
                value={th}
                selected={form.board_theme === th}
                label={t(`settings.board${th[0]!.toUpperCase()}${th.slice(1)}`)}
                onPick={() => set('board_theme', th)}
              />
            ))}
          </Grid>
        </FieldGroup>
      </Section>

      <Section
        icon="Sparkles"
        iconTone="emerald"
        headerTitleAsDiv
        title={t('coach.title')}
        description={t('settings.coachDesc')}
        padding="lg"
        gap={3}
      >
        <FieldGroup unwrap label={t('settings.coachBehavior')} labelBottom={1}>
          <Grid cols="1-sm-3" gap={2}>
            {(['silent', 'on_demand', 'always_on_pedagogical'] as const).map((b) => (
              <CoachBehaviorCard
                key={b}
                selected={form.coach_behavior === b}
                title={t(`coach.behavior.${b}`)}
                description={t(`settings.behaviorDesc.${b}`)}
                onPick={() => set('coach_behavior', b)}
              />
            ))}
          </Grid>
        </FieldGroup>
      </Section>

      <Section
        icon="Sparkles"
        iconTone="blue"
        headerTitleAsDiv
        title={t('settings.soundAssist')}
        description={t('settings.soundAssistDesc')}
        padding="lg"
        gap={3}
      >
        <SettingsCheckRow
          checked={!!form.sound_enabled}
          onChange={(checked) => set('sound_enabled', checked ? 1 : 0)}
          title={t('settings.soundEffects')}
          description={t('settings.soundEffectsDesc')}
        />
        {!!form.sound_enabled && (
          <IndentedStack>
            <SoundChoiceGroup
              label={t('settings.moveSoundSet')}
              options={['classic', 'board'] as const}
              value={form.move_sound_set}
              optionText={(s) => t(`settings.moveSoundSetOption.${s}`)}
              descText={(s) => t(`settings.moveSoundSetDesc.${s}`)}
              previewText={t('settings.soundSetPreview')}
              onPick={(s) => set('move_sound_set', s)}
              onPreview={(s) => void previewMoveSoundSet(s)}
            />
            <SoundChoiceGroup
              label={t('settings.soundSet')}
              options={['classic', 'soft'] as const}
              value={form.sound_set}
              optionText={(s) => t(`settings.soundSetOption.${s}`)}
              descText={(s) => t(`settings.soundSetDesc.${s}`)}
              previewText={t('settings.soundSetPreview')}
              onPick={(s) => set('sound_set', s)}
              onPreview={previewSoundSet}
            />
          </IndentedStack>
        )}
        <SettingsCheckRow
          checked={!!form.blunder_warning}
          onChange={(checked) => set('blunder_warning', checked ? 1 : 0)}
          title={t('settings.blunderWarning')}
          description={t('settings.blunderWarningDesc')}
        />
      </Section>

      {form.audience === 'kid' && (
        <Section
          icon="Smile"
          iconTone="pink"
          headerTitleAsDiv
          title={t('settings.kidEmotions')}
          description={t('settings.kidEmotionsDesc')}
          padding="lg"
          gap={4}
        >
          <SettingsCheckRow
            checked={!!form.kid_piece_emotions}
            onChange={(checked) => set('kid_piece_emotions', checked ? 1 : 0)}
            title={t('settings.kidEmotionsEnable')}
            description={t('settings.kidEmotionsEnableHelp')}
          />

          <Grid cols="2-sm-4" gap={3}>
            <MoodPreviewCard mood="hero" glyph="🦸" title={t('settings.mood.hero')} description={t('settings.mood.heroDesc')} />
            <MoodPreviewCard mood="stressed" glyph="😱" title={t('settings.mood.stressed')} description={t('settings.mood.stressedDesc')} />
            <MoodPreviewCard mood="guarding" glyph="🛡️" title={t('settings.mood.guarding')} description={t('settings.mood.guardingDesc')} />
            <MoodPreviewCard mood="sleeping" glyph="💤" title={t('settings.mood.sleeping')} description={t('settings.mood.sleepingDesc')} />
          </Grid>
        </Section>
      )}

      <Section
        icon="Type"
        iconTone="amber"
        headerTitleAsDiv
        title={t('settings.tts')}
        description={t('settings.ttsDesc')}
        padding="lg"
        gap={4}
      >
        <SettingsCheckRow
          inline
          checked={!!form.tts_enabled}
          onChange={(checked) => set('tts_enabled', checked ? 1 : 0)}
          title={t('settings.ttsEnable')}
        />
        {!!form.tts_enabled && (
          <>
            <Field
              as="select"
              label={t('settings.ttsVoice')}
              value={form.tts_voice ?? ''}
              onChange={(e) => set('tts_voice', e.target.value || null)}
              options={[
                { value: '', label: t('settings.ttsVoiceNone') },
                ...langVoices.map((v) => ({
                  value: v.voiceURI,
                  label: (
                    <>
                      {v.name} ({v.lang})
                    </>
                  ),
                })),
              ]}
              help={langVoices.length === 0 ? t('settings.ttsNoVoices') : undefined}
            />
            <Grid cols="1-sm-2" gap={4}>
              <RangeSlider
                variant="settings"
                label={t('settings.ttsRate')}
                value={form.tts_rate}
                formattedValue={form.tts_rate.toFixed(2)}
                min={0.5}
                max={2}
                step={0.05}
                onChange={(v) => set('tts_rate', v)}
              />
              <RangeSlider
                variant="settings"
                label={t('settings.ttsPitch')}
                value={form.tts_pitch}
                formattedValue={form.tts_pitch.toFixed(2)}
                min={0}
                max={2}
                step={0.05}
                onChange={(v) => set('tts_pitch', v)}
              />
            </Grid>
            <Button
              variant="secondary"
              selfStart
              size="sm"
              icon="Volume2"
              onClick={() => {
                const text = i18n.getFixedT(form.language)('settings.ttsPreviewText');
                speak(text, {
                  voice: form.tts_voice,
                  rate: form.tts_rate,
                  pitch: form.tts_pitch,
                  lang: form.language,
                });
              }}
            >
              {' '}
              {t('settings.ttsPreview')}
            </Button>
          </>
        )}
      </Section>

      <SettingsStickySaveBar
        saved={saved}
        dirty={dirty}
        savedLabel={t('settings.saved')}
        unsavedLabel={t('settings.unsaved')}
        noChangesLabel={t('settings.noChanges')}
        saveLabel={t('common.save')}
        onSave={save}
      />
    </Page>
  );
}
