import { useTranslation } from 'react-i18next';
import ChessBoard from '../components/ChessBoard';
import Spinner from '../components/Spinner';
import type { Difficulty } from '../types';
import type { Challenge, LobbyUser } from '../state/lobby';
import { DIFFICULTIES, TIME_CONTROLS } from '../pages/Play';
import {
  BoardFrame,
  Button,
  Card,
  ChallengeItemRow,
  DifficultyOptionCard,
  Field,
  Grid,
  Heading,
  Icon,
  OpponentSelectList,
  Page,
  PlayConnectingBox,
  PlaySetupTabButton,
  Section,
  Stack,
  Text,
} from '../components/ui';

export { DIFFICULTIES, TIME_CONTROLS };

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
  incomingChallenges: Challenge[];
  outgoingChallenges: Challenge[];
  friendUsers: LobbyUser[];
  friendColor: 'white' | 'black' | 'random';
  setFriendColor: (c: 'white' | 'black' | 'random') => void;
  friendTc: typeof TIME_CONTROLS[number];
  setFriendTc: (tc: typeof TIME_CONTROLS[number]) => void;
  friendTarget: number | null;
  setFriendTarget: (id: number | null) => void;
  challengeBusy: boolean;
  onSendChallenge: () => void;
  onCancelChallenge: (id: number) => void;
  onAcceptChallenge: (id: number) => void;
  onDeclineChallenge: (id: number) => void;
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
  incomingChallenges,
  outgoingChallenges,
  friendUsers,
  friendColor,
  setFriendColor,
  friendTc,
  setFriendTc,
  friendTarget,
  setFriendTarget,
  challengeBusy,
  onSendChallenge,
  onCancelChallenge,
  onAcceptChallenge,
  onDeclineChallenge,
}: PlaySetupTemplateProps) {
  const { t } = useTranslation();

  return (
    <Page width="3xl" gap={4}>
      <Stack as="header" mode="block">
        <Heading level={1} size="page">
          {t('play.newGame')}
        </Heading>
        <Text variant="pageSub">{t('play.subtitle')}</Text>
      </Stack>

      {live && (live.bot || live.pvp.length > 0) && (
        <Card padding="md-lg" space={3}>
          <Text as="div" variant="label">
            {t('play.resume.title', { defaultValue: 'Continue where you left off' })}
          </Text>
          {live.bot && (
            <Stack direction="row" wrap align="center" gap={3}>
              <Icon name="Bot" size="lg" shrink tone="chesscom-500" />
              <Stack mode="block" minW0 flex1 textSize="sm">
                <Text as="div" weight="medium">
                  {t('play.resume.bot', {
                    difficulty: t(`play.diff.${live.bot.difficulty}`),
                    defaultValue: 'Against {{difficulty}}',
                  })}
                </Text>
                <Text as="div" size="xs" tone="ink-500">
                  {t('play.resume.detail', {
                    moves: Math.ceil(live.bot.ply / 2),
                    color: t(`play.${live.bot.user_color}`),
                    defaultValue: '{{moves}} moves in, you are {{color}}',
                  })}
                </Text>
              </Stack>
              <Button variant="primary" shrink icon="Swords" onClick={() => onResumeBot(live.bot!)}>
                {t('play.resume.action', { defaultValue: 'Resume' })}
              </Button>
              <Button variant="ghost" shrink size="xs" tone="ink-muted" onClick={onDiscardBot}>
                {t('play.resume.discard', { defaultValue: 'Discard' })}
              </Button>
            </Stack>
          )}
          {live.pvp.map((g) => (
            <Stack key={g.game_id} direction="row" wrap align="center" gap={3}>
              <Icon name="Users" size="lg" shrink tone="chesscom-500" />
              <Stack mode="block" minW0 flex1 textSize="sm">
                <Text as="div" truncate weight="medium">
                  {g.opponent}
                </Text>
                <Text as="div" size="xs" tone="ink-500">
                  {t('play.resume.detail', {
                    moves: Math.ceil(g.ply / 2),
                    color: t(`play.${g.user_color}`),
                    defaultValue: '{{moves}} moves in, you are {{color}}',
                  })}
                </Text>
              </Stack>
              <Button variant="primary" shrink icon="Swords" onClick={() => onResumePvp(g.game_id)}>
                {t('play.resume.action', { defaultValue: 'Resume' })}
              </Button>
            </Stack>
          ))}
        </Card>
      )}

      <Stack direction="row" gap={2}>
        <PlaySetupTabButton active={setupTab === 'bot'} icon="Bot" onClick={() => setSetupTab('bot')}>
          {t('play.tabBot')}
        </PlaySetupTabButton>
        <PlaySetupTabButton active={setupTab === 'friend'} icon="Users" onClick={() => setSetupTab('friend')}>
          {t('play.tabFriend')}
        </PlaySetupTabButton>
      </Stack>

      {setupTab === 'bot' && fromPos && (
        <Card padding="md-lg" gap={4} rowSmCenter>
          <BoardFrame variant="setup-mini" theme={userTheme ?? 'green'}>
            <ChessBoard fen={fromPos.at} orientation={fromColor} movable={false} />
          </BoardFrame>
          <Stack mode="space" minW0 flex1 gap={1.5}>
            <Text as="div" size="sm" weight="semibold">
              {t('play.fromPosition.title')}
            </Text>
            <Text size="xs" tone="muted">
              {t('play.fromPosition.desc', { color: t(`play.${fromColor}`) })}
            </Text>
            <Button variant="ghost" padX0 size="xs" tone="muted" onClick={onNormalGame}>
              {t('play.fromPosition.normal')}
            </Button>
          </Stack>
        </Card>
      )}

      {setupTab === 'bot' && (
        <Card padding="lg-xl" space={6}>
          <Stack mode="block">
            <Text as="div" variant="label" bottomMargin="2">
              {t('play.difficulty')}
            </Text>
            <Grid cols="2-sm-4" gap={2}>
              {DIFFICULTIES.map((d) => (
                <DifficultyOptionCard
                  key={d}
                  selected={difficulty === d}
                  title={t(`play.diff.${d}`)}
                  description={t(`play.diffDesc.${d}`)}
                  onClick={() => setDifficulty(d)}
                />
              ))}
            </Grid>
          </Stack>
          <Stack mode="block">
            <Text as="div" variant="label" bottomMargin="2">
              {t('play.color')}
            </Text>
            {fromPos ? (
              <Grid cols={2} gap={2}>
                {(['white', 'black'] as const).map((c) => (
                  <Button
                    key={c}
                    btnBase
                    variant={fromColor === c ? 'primary' : 'secondary'}
                    onClick={() => setFromColor(c)}
                  >
                    {t(`play.${c}`)}
                  </Button>
                ))}
              </Grid>
            ) : (
              <Grid cols={3} gap={2}>
                {(['white', 'random', 'black'] as const).map((c) => (
                  <Button
                    key={c}
                    btnBase
                    variant={color === c ? 'primary' : 'secondary'}
                    onClick={() => setColor(c)}
                  >
                    {t(`play.${c}`)}
                  </Button>
                ))}
              </Grid>
            )}
          </Stack>
          <Stack mode="block">
            <Text as="div" variant="label" bottomMargin="2">
              {t('play.timeControl')}
            </Text>
            <Stack direction="row" wrap gap={2}>
              {TIME_CONTROLS.map((t2) => (
                <Button
                  key={t2}
                  btnBase
                  variant={tc === t2 ? 'primary' : 'secondary'}
                  onClick={() => setTc(t2)}
                >
                  {t(`play.tc.${t2}`)}
                </Button>
              ))}
            </Stack>
          </Stack>
          <Button variant="primary" fullWidth size="base" icon="Swords" onClick={onStartBot}>
            {t('play.start')}
          </Button>
        </Card>
      )}

      {setupTab === 'friend' && (
        <FriendTab
          incoming={incomingChallenges}
          outgoing={outgoingChallenges}
          users={friendUsers}
          color={friendColor}
          setColor={setFriendColor}
          tc={friendTc}
          setTc={setFriendTc}
          target={friendTarget}
          setTarget={setFriendTarget}
          busy={challengeBusy}
          onSendChallenge={onSendChallenge}
          onCancel={onCancelChallenge}
          onAccept={onAcceptChallenge}
          onDecline={onDeclineChallenge}
        />
      )}
    </Page>
  );
}

export function PlayConnectingTemplate() {
  const { t } = useTranslation();
  return (
    <PlayConnectingBox>
      <Spinner size="lg" label={t('play.connecting')} />
    </PlayConnectingBox>
  );
}

interface FriendTabProps {
  incoming: Challenge[];
  outgoing: Challenge[];
  users: LobbyUser[];
  color: 'white' | 'black' | 'random';
  setColor: (c: 'white' | 'black' | 'random') => void;
  tc: typeof TIME_CONTROLS[number];
  setTc: (tc: typeof TIME_CONTROLS[number]) => void;
  target: number | null;
  setTarget: (id: number | null) => void;
  busy: boolean;
  onSendChallenge: () => void;
  onCancel: (id: number) => void;
  onAccept: (id: number) => void;
  onDecline: (id: number) => void;
}

function FriendTab({
  incoming,
  outgoing,
  users,
  color,
  setColor,
  tc,
  setTc,
  target,
  setTarget,
  busy,
  onSendChallenge,
  onCancel,
  onAccept,
  onDecline,
}: FriendTabProps) {
  const { t } = useTranslation();

  return (
    <Stack mode="space" gap={4}>
      {incoming.length > 0 && (
        <Section
          as="div"
          icon="Swords"
          iconTone="accent"
          headerTitleAsDiv
          title={t('challenge.incomingList')}
          bodyPreset="divide-ink"
        >
          {incoming.map((c) => (
            <ChallengeItemRow
              key={c.id}
              avatarEmoji={c.from.avatar_emoji}
              displayName={c.from.display_name}
              detail={
                <>
                  {t(`play.${c.color}`)} · {t(`play.tc.${c.time_control}`)}
                </>
              }
              actions={
                <>
                  <Button variant="ghost" size="icon-2" icon="X" onClick={() => onDecline(c.id)} />
                  <Button variant="primary" size="xs" icon="Check" iconSize="md" onClick={() => onAccept(c.id)}>
                    {t('challenge.accept')}
                  </Button>
                </>
              }
            />
          ))}
        </Section>
      )}

      {outgoing.length > 0 && (
        <Section
          as="div"
          icon="Loader2"
          iconSpin
          iconTone="amber"
          headerTitleAsDiv
          title={t('challenge.waiting')}
          bodyPreset="divide-ink"
        >
          {outgoing.map((c) => (
            <ChallengeItemRow
              key={c.id}
              avatarEmoji={c.to.avatar_emoji}
              displayName={c.to.display_name}
              detail={
                <>
                  {t(`play.${c.color}`)} · {t(`play.tc.${c.time_control}`)}
                </>
              }
              actions={
                <Button variant="secondary" size="xs" onClick={() => onCancel(c.id)}>
                  {t('common.cancel')}
                </Button>
              }
            />
          ))}
        </Section>
      )}

      <Section
        as="div"
        icon="Users"
        iconTone="purple"
        headerTitleAsDiv
        title={t('challenge.players')}
        description={t('challenge.playersDesc')}
        padding="lg"
        gap={3}
      >
        <Grid cols="1-sm-2" gap={3}>
          <Stack mode="block">
            <Text as="div" variant="label" bottomMargin="1">
              {t('challenge.opponentColor')}
            </Text>
            <Grid cols={3} gap={1}>
              {(['white', 'random', 'black'] as const).map((c) => (
                <Button
                  key={c}
                  btnBase
                  size="xs"
                  variant={color === c ? 'primary' : 'secondary'}
                  onClick={() => setColor(c)}
                >
                  {t(`play.${c}`)}
                </Button>
              ))}
            </Grid>
          </Stack>
          <Stack mode="block">
            <Text as="div" variant="label" bottomMargin="1">
              {t('play.timeControl')}
            </Text>
            <Field
              as="select"
              value={tc}
              onChange={(e) => setTc(e.target.value as typeof TIME_CONTROLS[number])}
              options={TIME_CONTROLS.map((tt) => ({ value: tt, label: t(`play.tc.${tt}`) }))}
            />
          </Stack>
        </Grid>
        {users.length === 0 ? (
          <Card variant="ink-empty">{t('challenge.noPlayers')}</Card>
        ) : (
          <OpponentSelectList
            items={users.map((u) => ({
              id: u.id,
              avatarEmoji: u.avatar_emoji,
              displayName: u.display_name,
              username: u.username,
              online: u.online,
            }))}
            selectedId={target}
            onSelect={setTarget}
          />
        )}
        <Button
          variant="primary"
          fullWidth
          disabled={!target || busy}
          icon={busy ? 'Loader2' : 'Swords'}
          iconSpin={busy}
          onClick={onSendChallenge}
        >
          {t('challenge.send')}
        </Button>
      </Section>
    </Stack>
  );
}
