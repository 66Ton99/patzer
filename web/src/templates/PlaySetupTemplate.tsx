import type React from 'react';
import { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Bot, Users as UsersIcon, Swords, Loader2, X, Check } from 'lucide-react';
import ChessBoard from '../components/ChessBoard';
import Spinner from '../components/Spinner';
import { useLobby } from '../state/lobby';
import { useAuth } from '../state/auth';
import { api } from '../api';
import type { Difficulty } from '../types';

export const DIFFICULTIES: Difficulty[] = ['kid', 'beginner', 'easy', 'medium', 'hard', 'master', 'stockfish'];
export const TIME_CONTROLS = ['untimed', 'bullet', 'blitz', 'rapid', 'classical'] as const;

export interface ResumableBot {
  difficulty: Difficulty;
  user_color: 'white' | 'black';
  time_control: string;
  ply: number;
  updated_at: string;
}

export interface ResumablePvp {
  game_id: number;
  opponent: string;
  user_color: 'white' | 'black';
  time_control: string;
  ply: number;
  updated_at: string;
}

export interface LiveGames {
  bot: ResumableBot | null;
  pvp: ResumablePvp[];
}

export interface PlaySetupTemplateProps {
  live: LiveGames | null;
  setupTab: 'bot' | 'friend';
  setSetupTab: (t: 'bot' | 'friend') => void;
  fromPos: { fen: string; moves: string[]; at: string; color: 'white' | 'black' } | null;
  fromColor: 'white' | 'black';
  setFromColor: (c: 'white' | 'black') => void;
  difficulty: Difficulty;
  setDifficulty: (d: Difficulty) => void;
  color: 'white' | 'black' | 'random';
  setColor: (c: 'white' | 'black' | 'random') => void;
  tc: typeof TIME_CONTROLS[number];
  setTc: (tc: typeof TIME_CONTROLS[number]) => void;
  userTheme?: string;
  onStartBot: () => void;
  onResumeBot: (bot: ResumableBot) => void;
  onDiscardBot: () => void;
  onResumePvp: (gameId: number) => void;
  onNormalGame: () => void;
  onFriendChallengeAccepted: (gameId: number) => void;
}

export function PlaySetupTemplate({
  live,
  setupTab,
  setSetupTab,
  fromPos,
  fromColor,
  setFromColor,
  difficulty,
  setDifficulty,
  color,
  setColor,
  tc,
  setTc,
  userTheme,
  onStartBot,
  onResumeBot,
  onDiscardBot,
  onResumePvp,
  onNormalGame,
  onFriendChallengeAccepted,
}: PlaySetupTemplateProps) {
  const { t } = useTranslation();

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <header>
        <h1 className="page-h1">{t('play.newGame')}</h1>
        <p className="page-sub">{t('play.subtitle')}</p>
      </header>

      {/* Games you walked away from. */}
      {live && (live.bot || live.pvp.length > 0) && (
        <div className="card space-y-3 p-4 sm:p-5">
          <div className="label">{t('play.resume.title', { defaultValue: 'Continue where you left off' })}</div>
          {live.bot && (
            <div className="flex flex-wrap items-center gap-3">
              <Bot className="h-5 w-5 shrink-0 text-chesscom-500" />
              <div className="min-w-0 flex-1 text-sm">
                <div className="font-medium">
                  {t('play.resume.bot', {
                    difficulty: t(`play.diff.${live.bot.difficulty}`),
                    defaultValue: 'Against {{difficulty}}',
                  })}
                </div>
                <div className="text-xs text-ink-500">
                  {t('play.resume.detail', {
                    moves: Math.ceil(live.bot.ply / 2),
                    color: t(`play.${live.bot.user_color}`),
                    defaultValue: '{{moves}} moves in, you are {{color}}',
                  })}
                </div>
              </div>
              <button onClick={() => onResumeBot(live.bot!)} className="btn-primary shrink-0">
                <Swords className="h-4 w-4" />{t('play.resume.action', { defaultValue: 'Resume' })}
              </button>
              <button onClick={onDiscardBot} className="btn-ghost shrink-0 text-xs text-ink-500">
                {t('play.resume.discard', { defaultValue: 'Discard' })}
              </button>
            </div>
          )}
          {live.pvp.map((g) => (
            <div key={g.game_id} className="flex flex-wrap items-center gap-3">
              <UsersIcon className="h-5 w-5 shrink-0 text-chesscom-500" />
              <div className="min-w-0 flex-1 text-sm">
                <div className="truncate font-medium">{g.opponent}</div>
                <div className="text-xs text-ink-500">
                  {t('play.resume.detail', {
                    moves: Math.ceil(g.ply / 2),
                    color: t(`play.${g.user_color}`),
                    defaultValue: '{{moves}} moves in, you are {{color}}',
                  })}
                </div>
              </div>
              <button onClick={() => onResumePvp(g.game_id)} className="btn-primary shrink-0">
                <Swords className="h-4 w-4" />{t('play.resume.action', { defaultValue: 'Resume' })}
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="flex gap-2">
        <TabButton active={setupTab === 'bot'} onClick={() => setSetupTab('bot')} icon={Bot}>
          {t('play.tabBot')}
        </TabButton>
        <TabButton active={setupTab === 'friend'} onClick={() => setSetupTab('friend')} icon={UsersIcon}>
          {t('play.tabFriend')}
        </TabButton>
      </div>

      {setupTab === 'bot' && fromPos && (
        <div className="card flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5">
          <div className={`w-40 shrink-0 self-center board-theme-${userTheme ?? 'green'}`}>
            <ChessBoard fen={fromPos.at} orientation={fromColor} movable={false} />
          </div>
          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="text-sm font-semibold">{t('play.fromPosition.title')}</div>
            <p className="text-xs text-chesscom-500">{t('play.fromPosition.desc', { color: t(`play.${fromColor}`) })}</p>
            <button onClick={onNormalGame} className="btn-ghost px-0 text-xs text-chesscom-500">
              {t('play.fromPosition.normal')}
            </button>
          </div>
        </div>
      )}

      {setupTab === 'bot' && (
        <div className="card space-y-6 p-5 sm:p-6">
          <div>
            <div className="label mb-2">{t('play.difficulty')}</div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {DIFFICULTIES.map((d) => (
                <button
                  key={d}
                  onClick={() => setDifficulty(d)}
                  className={`rounded-md border p-3 text-left transition-colors ${
                    difficulty === d
                      ? 'border-green-500 bg-green-500 text-white shadow-soft'
                      : 'border-chesscom-200 bg-white hover:border-chesscom-300 dark:border-chesscom-700 dark:bg-chesscom-800 dark:hover:border-chesscom-600'
                  }`}
                >
                  <div className="text-sm font-semibold">{t(`play.diff.${d}`)}</div>
                  <div className={`mt-1 text-xs ${difficulty === d ? 'opacity-90' : 'text-chesscom-500'}`}>
                    {t(`play.diffDesc.${d}`)}
                  </div>
                </button>
              ))}
            </div>
          </div>
          <div>
            <div className="label mb-2">{t('play.color')}</div>
            {fromPos ? (
              <div className="grid grid-cols-2 gap-2">
                {(['white', 'black'] as const).map((c) => (
                  <button
                    key={c}
                    onClick={() => setFromColor(c)}
                    className={`btn ${fromColor === c ? 'btn-primary' : 'btn-secondary'}`}
                  >
                    {t(`play.${c}`)}
                  </button>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-2">
                {(['white', 'random', 'black'] as const).map((c) => (
                  <button
                    key={c}
                    onClick={() => setColor(c)}
                    className={`btn ${color === c ? 'btn-primary' : 'btn-secondary'}`}
                  >
                    {t(`play.${c}`)}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div>
            <div className="label mb-2">{t('play.timeControl')}</div>
            <div className="flex flex-wrap gap-2">
              {TIME_CONTROLS.map((t2) => (
                <button
                  key={t2}
                  onClick={() => setTc(t2)}
                  className={`btn ${tc === t2 ? 'btn-primary' : 'btn-secondary'}`}
                >
                  {t(`play.tc.${t2}`)}
                </button>
              ))}
            </div>
          </div>
          <button onClick={onStartBot} className="btn-primary w-full text-base">
            <Swords className="h-4 w-4" />{t('play.start')}
          </button>
        </div>
      )}

      {setupTab === 'friend' && <FriendTab onChallengeAccepted={onFriendChallengeAccepted} />}
    </div>
  );
}

export function PlayConnectingTemplate() {
  const { t } = useTranslation();
  return (
    <div className="mx-auto max-w-md py-12 text-center">
      <Spinner size="lg" label={t('play.connecting')} />
    </div>
  );
}

function TabButton({
  active,
  onClick,
  icon: Icon,
  children,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ElementType;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors ${
        active
          ? 'bg-chesscom-900 text-white dark:bg-chesscom-100 dark:text-chesscom-900'
          : 'bg-chesscom-100 text-chesscom-700 hover:bg-chesscom-200 dark:bg-chesscom-800 dark:text-chesscom-200 dark:hover:bg-chesscom-700'
      }`}
    >
      <Icon className="h-4 w-4" /> {children}
    </button>
  );
}

function FriendTab({ onChallengeAccepted }: { onChallengeAccepted: (gameId: number) => void }) {
  const { t } = useTranslation();
  const lobby = useLobby();
  const { user } = useAuth();
  const [color, setColor] = useState<'white' | 'black' | 'random'>('random');
  const [tc, setTc] = useState<typeof TIME_CONTROLS[number]>('rapid');
  const [target, setTarget] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);

  // Sort: online first, then by name
  const users = useMemo(() => {
    const onlineSet = lobby.online;
    return [...lobby.users].sort((a, b) => {
      const ao = onlineSet.has(a.id) ? 1 : 0;
      const bo = onlineSet.has(b.id) ? 1 : 0;
      if (ao !== bo) return bo - ao;
      return a.display_name.localeCompare(b.display_name);
    });
  }, [lobby.users, lobby.online]);

  async function sendChallenge() {
    if (!target) return;
    setBusy(true);
    try {
      await api.post('/api/challenges', { to_user_id: target, color, time_control: tc });
      await lobby.refreshChallenges();
    } finally {
      setBusy(false);
    }
  }

  async function cancel(id: number) {
    await api.del(`/api/challenges/${id}`);
    await lobby.refreshChallenges();
  }

  async function accept(id: number) {
    const r = await api.post<{ game_id: number }>(`/api/challenges/${id}/accept`);
    await lobby.refreshChallenges();
    onChallengeAccepted(r.game_id);
  }

  async function decline(id: number) {
    await api.post(`/api/challenges/${id}/decline`);
    await lobby.refreshChallenges();
  }

  return (
    <div className="space-y-4">
      {lobby.incoming.length > 0 && (
        <div className="card overflow-hidden">
          <div className="section-header">
            <div className="section-icon bg-accent-500/15 text-accent-600">
              <Swords className="h-4 w-4" />
            </div>
            <div>
              <div className="section-title">{t('challenge.incomingList')}</div>
            </div>
          </div>
          <div className="divide-y divide-ink-100 dark:divide-ink-700">
            {lobby.incoming.map((c) => (
              <div key={c.id} className="flex items-center gap-3 p-3 text-sm">
                <span className="text-2xl">{c.from.avatar_emoji}</span>
                <div className="flex-1 min-w-0">
                  <div className="truncate font-medium">{c.from.display_name}</div>
                  <div className="text-xs text-ink-500">
                    {t(`play.${c.color}`)} · {t(`play.tc.${c.time_control}`)}
                  </div>
                </div>
                <button onClick={() => decline(c.id)} className="btn-ghost p-2">
                  <X className="h-4 w-4" />
                </button>
                <button onClick={() => accept(c.id)} className="btn-primary text-xs">
                  <Check className="h-4 w-4" />
                  {t('challenge.accept')}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {lobby.outgoing.length > 0 && (
        <div className="card overflow-hidden">
          <div className="section-header">
            <div className="section-icon bg-accent-500/15 text-accent-600">
              <Loader2 className="h-4 w-4 animate-spin" />
            </div>
            <div>
              <div className="section-title">{t('challenge.outgoingList')}</div>
            </div>
          </div>
          <div className="divide-y divide-ink-100 dark:divide-ink-700">
            {lobby.outgoing.map((c) => (
              <div key={c.id} className="flex items-center gap-3 p-3 text-sm">
                <span className="text-2xl">{c.to.avatar_emoji}</span>
                <div className="flex-1 min-w-0">
                  <div className="truncate font-medium">{c.to.display_name}</div>
                  <div className="text-xs text-ink-500">
                    {t(`play.${c.color}`)} · {t(`play.tc.${c.time_control}`)}
                  </div>
                </div>
                <button onClick={() => cancel(c.id)} className="btn-secondary text-xs">
                  {t('challenge.cancel')}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Online users */}
      <div className="card overflow-hidden">
        <div className="section-header">
          <div className="section-icon bg-accent-500/15 text-accent-600">
            <UsersIcon className="h-4 w-4" />
          </div>
          <div>
            <div className="section-title">{t('challenge.players')}</div>
            <div className="section-desc">{t('challenge.playersDesc')}</div>
          </div>
        </div>
        <div className="space-y-3 p-5">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <div className="label mb-1">{t('challenge.opponentColor')}</div>
              <div className="grid grid-cols-3 gap-1">
                {(['white', 'random', 'black'] as const).map((c) => (
                  <button
                    key={c}
                    onClick={() => setColor(c)}
                    className={`btn text-xs ${color === c ? 'btn-primary' : 'btn-secondary'}`}
                  >
                    {t(`play.${c}`)}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div className="label mb-1">{t('play.timeControl')}</div>
              <select
                className="input"
                value={tc}
                onChange={(e) => setTc(e.target.value as typeof TIME_CONTROLS[number])}
              >
                {TIME_CONTROLS.map((tt) => (
                  <option key={tt} value={tt}>
                    {t(`play.tc.${tt}`)}
                  </option>
                ))}
              </select>
            </div>
          </div>
          {users.length === 0 ? (
            <div className="rounded-xl bg-ink-100 p-4 text-center text-sm text-ink-500 dark:bg-ink-800">
              {t('challenge.noPlayers')}
            </div>
          ) : (
            <div className="max-h-72 space-y-1 overflow-auto">
              {users.map((u) => (
                <button
                  key={u.id}
                  onClick={() => setTarget(u.id)}
                  className={`flex w-full items-center gap-3 rounded-md px-3 py-2 text-left transition-colors ${
                    target === u.id
                      ? 'bg-chesscom-900 text-white dark:bg-chesscom-100 dark:text-chesscom-900'
                      : 'hover:bg-chesscom-100 dark:hover:bg-chesscom-800'
                  }`}
                >
                  <span className="text-xl">{u.avatar_emoji}</span>
                  <div className="flex-1">
                    <div className="text-sm font-medium">{u.display_name}</div>
                    <div className="text-xs opacity-70">@{u.username}</div>
                  </div>
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${u.online ? 'bg-green-500' : 'bg-chesscom-400/60'}`}
                    title={u.online ? 'online' : 'offline'}
                  />
                </button>
              ))}
            </div>
          )}
          <button onClick={sendChallenge} disabled={!target || busy} className="btn-primary w-full">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Swords className="h-4 w-4" />}
            {t('challenge.send')}
          </button>
        </div>
      </div>

      {void user}
    </div>
  );
}
