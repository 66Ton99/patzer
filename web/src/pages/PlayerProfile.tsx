// Player profile — the public record of one player, plus a challenge box and
// your personal head-to-head against them. Reachable from the Players
// directory or a "Challenge back" on a missed invitation.

import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { api } from '../api';
import { useAuth } from '../state/auth';
import { useLobby } from '../state/lobby';
import { fmtTimeControl } from '../lib/utils';
import {
  AvatarBadge,
  Button,
  Card,
  ErrorBanner,
  Field,
  Grid,
  GridCell,
  Heading,
  HeroBanner,
  HeroStat,
  Icon,
  ListCard,
  ListRow,
  Page,
  ResultBadge,
  Section,
  SegmentedControl,
  SkeletonBlock,
  Stack,
  Text,
  type TextTone,
} from '../components/ui';

const TIME_CONTROLS = ['untimed', 'bullet', 'blitz', 'rapid', 'classical'] as const;
const TIME_CLASSES = ['bullet', 'blitz', 'rapid', 'daily'] as const;

interface Rating {
  time_class: string;
  rating: number;
  rd: number;
  games_played: number;
  last_played_at: string | null;
  provisional: boolean;
}
interface RecentGame {
  id: number;
  white: string;
  black: string;
  result: string;
  user_color: 'white' | 'black' | null;
  time_control: string;
  time_class: string | null;
  opening_name: string | null;
  end_time: string;
  source: string;
}
interface Profile {
  player: { id: number; username: string; display_name: string; avatar_emoji: string; created_at: string; online: boolean; is_me: boolean };
  stats: { total: number; wins: number; losses: number; draws: number; win_rate: number | null; avg_accuracy: number | null; streak: { kind: 'win' | 'loss' | 'draw'; count: number } | null };
  ratings: Record<string, Rating>;
  recent_games: RecentGame[];
  head_to_head: { total: number; wins: number; losses: number; draws: number } | null;
}

export default function PlayerProfile() {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const nav = useNavigate();
  const { user } = useAuth();

  const { data, isLoading, isError } = useQuery({
    queryKey: ['player', id],
    queryFn: () => api.get<Profile>(`/api/players/${id}`),
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <Page width="4xl" gap={0}>
        <SkeletonBlock height="40" rounded="2xl" tone="soft" pulse />
      </Page>
    );
  }
  if (isError || !data) {
    return (
      <Page width="4xl" gap={4}>
        <BackLink />
        <Card variant="outline" padding="xl-8" emptyMessage>
          {t('players.notFound', { defaultValue: 'Player not found.' })}
        </Card>
      </Page>
    );
  }

  const { player, stats, ratings, recent_games, head_to_head } = data;
  const isMe = player.id === user?.id;

  return (
    <Page width="4xl" gap={5}>
      <BackLink />

      <HeroBanner padding="profile">
        <Stack direction="row" wrap align="center" gap={4}>
          <AvatarBadge
            emoji={player.avatar_emoji}
            online={player.online}
            onlineLabel={t('players.online', { defaultValue: 'on' })}
            variant="hero-lg"
          />
          <Stack mode="block" minW0 flex1>
            <Heading level={1} size="2xl-3xl" truncate>
              {player.display_name}
            </Heading>
            <Stack
              direction="row"
              wrap
              align="center"
              gapX={3}
              gapY={0.5}
              topMargin="0.5"
              textSize="sm"
              tone="white-70"
            >
              <Text as="span">@{player.username}</Text>
              <Text as="span" inlineRow>
                <Icon name="Calendar" size="sm" />
                {t('players.memberSince', {
                  defaultValue: 'Joined {{date}}',
                  date: new Date(player.created_at).toLocaleDateString(),
                })}
              </Text>
            </Stack>
          </Stack>
        </Stack>

        {stats.total > 0 ? (
          <Stack direction="row" wrap align="baseline" gapX={6} gapY={2} topMargin="5">
            <HeroStat value={stats.total.toLocaleString()} label={t('players.gamesShort', { defaultValue: 'games' })} inlineLabel />
            <HeroStat value={`${stats.win_rate ?? 0}%`} label={t('players.winRate', { defaultValue: 'win rate' })} inlineLabel />
            <Stack as="span" direction="inline-row" align="baseline" gap={1.5} mono textSize="sm">
              <Text as="span" weight="semibold" tone="green-300">{stats.wins}</Text>
              <Text as="span" tone="white-40">/</Text>
              <Text as="span" weight="semibold" tone="red-300">{stats.losses}</Text>
              <Text as="span" tone="white-40">/</Text>
              <Text as="span" weight="semibold" tone="white-80">{stats.draws}</Text>
              <Text as="span" size="xs" uppercase tracking="wider" tone="white-50" leftMargin="1">
                {t('players.wld', { defaultValue: 'W/L/D' })}
              </Text>
            </Stack>
            {stats.avg_accuracy != null && (
              <HeroStat value={`${stats.avg_accuracy}%`} label={t('players.accuracy', { defaultValue: 'accuracy' })} icon="Target" />
            )}
            {stats.streak && (
              <HeroStat
                value={`${stats.streak.count}`}
                label={t(`players.streak.${stats.streak.kind}`, { defaultValue: `${stats.streak.kind} streak` })}
                icon="Flame"
                glow={stats.streak.kind === 'win'}
              />
            )}
          </Stack>
        ) : (
          <Text size="sm" tone="white-70" topMargin="4">
            {t('players.noGamesYet', { defaultValue: 'No games played yet.' })}
          </Text>
        )}
      </HeroBanner>

      <Grid cols="1-lg-3" gap={5}>
        <GridCell colSpan="lg-2" space={5}>
          <Section variant="card-header-sm" title={t('players.ratingsTitle', { defaultValue: 'Ratings' })}>
            <Grid cols="2-sm-4" divide="chesscom">
              {TIME_CLASSES.map((tcId) => {
                const r = ratings[tcId];
                const played = r && r.games_played > 0;
                return (
                  <GridCell key={tcId} padding="md" textAlign="center">
                    <Text as="div" size="11" weight="semibold" uppercase tracking="wide" tone="subtle">
                      {t(`players.tc.${tcId}`, { defaultValue: tcId })}
                    </Text>
                    <Text
                      as="div"
                      mono
                      tabular
                      size="xl"
                      weight="bold"
                      topMargin="1"
                      tone={played ? 'primary' : 'faint-dark'}
                    >
                      {played ? r.rating : '—'}
                    </Text>
                    {played && (
                      <Text as="div" size="2xs" tone="subtle">
                        {r.provisional
                          ? t('players.provisional', { defaultValue: 'provisional' })
                          : `${r.games_played} ${t('players.gamesShort', { defaultValue: 'games' })}`}
                      </Text>
                    )}
                  </GridCell>
                );
              })}
            </Grid>
          </Section>

          <Section variant="plain-tight" title={t('players.recentGames', { defaultValue: 'Recent games' })}>
            {recent_games.length === 0 ? (
              <Card variant="outline" padding="xl" emptyMessage>
                {t('players.noRecent', { defaultValue: 'No games yet.' })}
              </Card>
            ) : (
              <ListCard>
                {recent_games.map((g) => {
                  const oppName = g.user_color === 'white' ? g.black : g.white;
                  return (
                    <ListRow key={g.id} to={isMe ? `/review/${g.id}` : undefined}>
                      <ResultBadge result={g.result} />
                      <Stack mode="block" minW0 flex1>
                        <Text as="div" size="sm" weight="medium" tone="primary" truncate>
                          {t('players.vs', { defaultValue: 'vs' })} {oppName || t('players.unknownOpp', { defaultValue: '—' })}
                        </Text>
                        <Text as="div" size="xs" tone="muted">
                          <Text as="span">{new Date(g.end_time).toLocaleDateString()}</Text>
                          <Text as="span" xMargin="1.5" tone="subtle">·</Text>
                          <Text as="span">{fmtTimeControl(g.time_control, t)}</Text>
                          {g.opening_name && (
                            <Text as="span" hiddenBelowSm>
                              <Text as="span" xMargin="1.5" tone="subtle">·</Text>
                              <Text as="span">{g.opening_name}</Text>
                            </Text>
                          )}
                        </Text>
                      </Stack>
                    </ListRow>
                  );
                })}
              </ListCard>
            )}
          </Section>
        </GridCell>

        <Stack mode="space" gap={5}>
          {head_to_head && (
            <Card as="section" padding="md">
              <Heading level={2} size="sm" tone="primary" bottomMargin="3">
                {t('players.h2hTitle', { defaultValue: 'Your head-to-head' })}
              </Heading>
              {head_to_head.total === 0 ? (
                <Text size="sm" tone="muted">
                  {t('players.h2hNone', { defaultValue: 'You haven’t played each other yet.' })}
                </Text>
              ) : (
                <Stack direction="row" align="center" justify="around" textAlign="center">
                  <H2HCol value={head_to_head.wins} label={t('players.h2hWins', { defaultValue: 'Wins' })} tone="green" />
                  <H2HCol value={head_to_head.draws} label={t('players.h2hDraws', { defaultValue: 'Draws' })} tone="subtle" />
                  <H2HCol value={head_to_head.losses} label={t('players.h2hLosses', { defaultValue: 'Losses' })} tone="bad" />
                </Stack>
              )}
            </Card>
          )}

          {!isMe && <ChallengeBox toUserId={player.id} displayName={player.display_name} onPlay={(gid) => nav(`/play?game=${gid}`)} />}
        </Stack>
      </Grid>
    </Page>
  );
}

function ChallengeBox({ toUserId, displayName, onPlay: _onPlay }: { toUserId: number; displayName: string; onPlay: (gameId: number) => void }) {
  const { t } = useTranslation();
  const lobby = useLobby();
  const [color, setColor] = useState<'white' | 'black' | 'random'>('random');
  const [tc, setTc] = useState<typeof TIME_CONTROLS[number]>('rapid');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  const pending = lobby.outgoing.find((c) => c.to.id === toUserId);

  async function send() {
    setBusy(true);
    try {
      await api.post('/api/challenges', { to_user_id: toUserId, color, time_control: tc });
      await lobby.refreshChallenges();
      setSent(true);
    } finally {
      setBusy(false);
    }
  }
  async function cancel() {
    if (!pending) return;
    await api.del(`/api/challenges/${pending.id}`);
    await lobby.refreshChallenges();
    setSent(false);
  }

  if (pending) {
    return (
      <Card as="section" padding="md">
        <Heading level={2} size="sm" tone="primary" bottomMargin="2">
          {t('players.challengeTitle', { defaultValue: 'Challenge' })}
        </Heading>
        <ErrorBanner tone="amber-wait" icon="Loader2" iconSpin>
          <Text as="span" flex1>
            {t('players.waitingFor', { defaultValue: 'Waiting for {{name}}…', name: displayName })}
          </Text>
        </ErrorBanner>
        <Button variant="outline-cancel" onClick={cancel}>
          {t('common.cancel', { defaultValue: 'Cancel' })}
        </Button>
      </Card>
    );
  }

  const colorOptions = (['white', 'random', 'black'] as const).map((cOpt) => ({
    value: cOpt,
    label: t(`play.${cOpt}`, { defaultValue: cOpt }),
  }));
  const tcOptions = TIME_CONTROLS.map((tt) => ({
    value: tt,
    label: t(`play.tc.${tt}`, { defaultValue: tt }),
  }));

  return (
    <Card as="section" padding="md">
      <Heading level={2} size="sm" tone="primary" bottomMargin="3" icon="Swords" iconTone="board" gap="1.5">
        {t('players.challengeTitle', { defaultValue: 'Challenge' })} {displayName}
      </Heading>
      <Stack mode="space" gap={3}>
        <Stack mode="block">
          <Text as="div" size="11" weight="semibold" uppercase tracking="wide" tone="muted" bottomMargin="1">
            {t('play.color', { defaultValue: 'Color' })}
          </Text>
          <SegmentedControl value={color} options={colorOptions} onChange={setColor} variant="grid-3" />
        </Stack>
        <Field
          variant="directory-select"
          label={t('play.timeControl', { defaultValue: 'Time control' })}
          value={tc}
          onChange={(e) => setTc(e.target.value as typeof TIME_CONTROLS[number])}
          options={tcOptions}
        />
        <Button
          variant="cta-full"
          onClick={send}
          disabled={busy}
          loading={busy}
          icon={sent ? 'Check' : 'Swords'}
        >
          {t('players.sendChallenge', { defaultValue: 'Send challenge' })}
        </Button>
        <Text size="11" tone="subtle" align="center">
          {t('players.challengeHint', { defaultValue: 'They’ll get a live invitation if online.' })}
        </Text>
      </Stack>
    </Card>
  );
}

function H2HCol({ value, label, tone }: { value: number; label: string; tone: TextTone }) {
  return (
    <Stack mode="block">
      <Text as="div" mono tabular size="2xl" weight="bold" tone={tone}>{value}</Text>
      <Text as="div" size="11" uppercase tracking="wide" tone="subtle">{label}</Text>
    </Stack>
  );
}

function BackLink() {
  const { t } = useTranslation();
  return (
    <Button to="/players" variant="back" icon="ArrowLeft">
      {t('players.backToPlayers', { defaultValue: 'All players' })}
    </Button>
  );
}
