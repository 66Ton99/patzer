import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { api } from '../api';
import { useAuth, type Profile, type SoundSet, type MoveSoundSet } from '../state/auth';
import { getVoices, onVoicesReady } from '../lib/tts';
import { moveSoundsReady, playSound, setMoveSoundSet, setSoundSet } from '../lib/sounds';
import { SettingsLayoutTemplate } from '../templates/SettingsLayoutTemplate';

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

export default function Settings() {
  const { i18n } = useTranslation();
  const { user, refresh } = useAuth();
  const [form, setForm] = useState<Profile | null>(null);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [saved, setSaved] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [hoveredAvatarKey, setHoveredAvatarKey] = useState<AvatarKey | null>(null);

  useEffect(() => { if (user) setForm({ ...user.profile }); }, [user]);
  useEffect(() => onVoicesReady(() => setVoices(getVoices())), []);

  if (!form) return null;

  function set<K extends keyof Profile>(k: K, v: Profile[K]) {
    setForm((f) => f ? { ...f, [k]: v } : f);
    setSaved(false); setDirty(true);
  }

  async function save() {
    if (!form) return;
    await api.patch('/api/settings/profile', {
      display_name: form.display_name,
      avatar_emoji: form.avatar_emoji,
      language: form.language,
      audience: form.audience,
      chesscom_username: form.chesscom_username || null,
      lichess_username: form.lichess_username || null,
      coach_behavior: form.coach_behavior,
      tts_enabled: !!form.tts_enabled,
      tts_voice: form.tts_voice,
      tts_rate: form.tts_rate,
      tts_pitch: form.tts_pitch,
      board_theme: form.board_theme,
      piece_set: form.piece_set,
      site_theme: form.site_theme,
      sound_enabled: !!form.sound_enabled,
      sound_set: form.sound_set,
      move_sound_set: form.move_sound_set,
      blunder_warning: !!form.blunder_warning,
      kid_piece_emotions: !!form.kid_piece_emotions,
    });
    await i18n.changeLanguage(form.language);
    await refresh();
    setSaved(true); setDirty(false);
    setTimeout(() => setSaved(false), 1800);
  }

  const langVoices = voices.filter((v) => v.lang.toLowerCase().startsWith(form.language));

  // Play check then game-end in the given set, then fall back to the saved
  // set so an unsaved preview doesn't leak into the next game.
  function previewSoundSet(s: SoundSet) {
    setSoundSet(s);
    playSound('check');
    window.setTimeout(() => playSound('game_end'), 700);
    window.setTimeout(() => setSoundSet(user?.profile.sound_set ?? 'classic'), 2500);
  }

  // Same idea for moves: a move, a capture and a castle in the given set.
  // Waits for the recordings first so 'board' isn't previewed as the synth.
  async function previewMoveSoundSet(s: MoveSoundSet) {
    setMoveSoundSet(s);
    await moveSoundsReady();
    playSound('move');
    window.setTimeout(() => playSound('capture'), 550);
    window.setTimeout(() => playSound('castle'), 1100);
    window.setTimeout(() => setMoveSoundSet(user?.profile.move_sound_set ?? 'classic'), 2000);
  }

  return (
    <SettingsLayoutTemplate
      form={form}
      set={set}
      userRole={user?.role}
      avatars={AVATARS}
      langVoices={langVoices}
      saved={saved}
      dirty={dirty}
      save={save}
      hoveredAvatarKey={hoveredAvatarKey}
      setHoveredAvatarKey={(k) => setHoveredAvatarKey(k as AvatarKey | null)}
      previewSoundSet={previewSoundSet}
      previewMoveSoundSet={previewMoveSoundSet}
    />
  );
}
