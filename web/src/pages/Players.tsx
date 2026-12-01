// Players — the social directory. Browse everyone on this Patzer instance,
// see their record at a glance, sort the leaderboard, and jump into a full
// profile. Also surfaces *missed invitations* (challenges that expired before
// you answered) so the social loop closes.

import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { api } from '../api';
import { useAuth } from '../state/auth';
import {
  AvatarBadge,
  Badge,
  Button,
  Card,
  CardLink,
  Field,
  Grid,
  Heading,
  Icon,
  ListRow,
  MissedInvitesCard,
  MotionBox,
  Page,
  SegmentedControl,
  SkeletonBlock,
  Stack,
  Text,
} from '../components/ui';

interface PlayerSummary {
  id: number;
  username: string;
  display_name: string;
  avatar_emoji: string;
  created_at: string;
  online: boolean;
  is_me: boolean;
  total: number;
  wins: number;
  losses: number;
  draws: number;
  win_rate: number | null;
  best_rating: number | null;
  last_played_at: string | null;
}

interface HistoryChallenge {
  id: number;
  status: string;
  color: string;
  time_control: string;
  created_at: string;
  direction: 'incoming' | 'outgoing';
  missed: boolean;
  from: { id: number; username: string; display_name: string; avatar_emoji: string };
  to: { id: number; username: string; display_name: string; avatar_emoji: string };
}

type SortKey = 'rating' | 'winrate' | 'games' | 'name';

export default function Players() {
  const { t } = useTranslation();
  const [q, setQ] = useState('');
  const [sort, setSort] = useState<SortKey>('rating');

  const { data, isLoading } = useQuery({
    queryKey: ['players'],
    queryFn: () => api.get<{ players: PlayerSummary[] }>('/api/players'),
    refetchInterval: 30_000,
  });
  const { data: history } = useQuery({
    queryKey: ['challenges', 'history'],
    queryFn: () => api.get<{ challenges: HistoryChallenge[] }>('/api/challenges/history?limit=40'),
    refetchInterval: 30_000,
  });

  const players = data?.players ?? [];
  const missed = (history?.challenges ?? []).filter((c) => c.missed).slice(0, 6);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    const base = s
      ? players.filter((p) => p.display_name.toLowerCase().includes(s) || p.username.toLowerCase().includes(s))
      : players;
    return [...base].sort((a, b) => {
      // Online players always float to the top within the chosen sort.
      if (a.online !== b.online) return a.online ? -1 : 1;
      switch (sort) {
        case 'rating': return (b.best_rating ?? -1) - (a.best_rating ?? -1);
        case 'winrate': return (b.win_rate ?? -1) - (a.win_rate ?? -1);
        case 'games': return b.total - a.total;
        case 'name': return a.display_name.localeCompare(b.display_name);
      }
    });
  }, [players, q, sort]);

  const onlineCount = players.filter((p) => p.online).length;
  const sortOptions = (['rating', 'winrate', 'games', 'name'] as const).map((k) => ({
    value: k,
    label: t(`players.sort.${k}`, {
      defaultValue: { rating: 'Rating', winrate: 'Win %', games: 'Games', name: 'Name' }[k],
    }),
  }));

  return (
    <Page width="5xl" gap={6}>
      <MotionBox preset="header-row">
        <Stack mode="block">
          <Heading level={1} size="2xl" tracking="tight" tone="primary">
            {t('players.title', { defaultValue: 'Players' })}
          </Heading>
          <Text size="sm" tone="muted" topMargin="0.5">
            {t('players.subtitle', {
              defaultValue: '{{n}} players · {{online}} online',
              n: players.length,
              online: onlineCount,
            })}
          </Text>
        </Stack>
      </MotionBox>

      {missed.length > 0 && (
        <MissedInvitesCard
          title={t('players.missedTitle', { defaultValue: 'Missed invitations' })}
          count={missed.length}
        >
          {missed.map((c) => (
            <ListRow key={c.id} padding="missed">
              <Text as="span" size="xl">{c.from.avatar_emoji}</Text>
              <Stack mode="block" minW0 flex1>
                <Text as="div" weight="medium" tone="primary" truncate>
                  {c.from.display_name}
                </Text>
                <Stack direction="row" align="center" gap={1.5} textSize="xs" tone="muted">
                  <Icon name="Clock" size="xs" />
                  {t(`play.tc.${c.time_control}`, { defaultValue: c.time_control })}
                  <Text as="span" tone="subtle">·</Text>
                  {new Date(c.created_at).toLocaleDateString()}
                </Stack>
              </Stack>
              <Button to={`/players/${c.from.id}`} variant="cta-xs" icon="Swords">
                {t('players.challengeBack', { defaultValue: 'Challenge back' })}
              </Button>
            </ListRow>
          ))}
        </MissedInvitesCard>
      )}

      <Stack direction="row" wrap align="center" gap={2}>
        <Field
          variant="directory-search"
          leadingIcon="Search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t('players.searchPlaceholder', { defaultValue: 'Search players…' })}
        />
        <SegmentedControl value={sort} options={sortOptions} onChange={setSort} />
      </Stack>

      {isLoading ? (
        <Grid cols="1-sm-2" gap={2}>
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonBlock key={i} height="72px" rounded="xl" tone="soft" pulse />
          ))}
        </Grid>
      ) : filtered.length === 0 ? (
        <Card variant="outline" padding="xl-8" emptyMessage>
          {q
            ? t('players.noMatch', { defaultValue: 'No players match “{{q}}”.', q })
            : t('players.empty', { defaultValue: 'No other players yet. Ask an admin to create more accounts.' })}
        </Card>
      ) : (
        <Grid as="ul" cols="1-sm-2" gap={2}>
          {filtered.map((p, i) => (
            <PlayerCard key={p.id} p={p} rank={sort === 'rating' && !q ? i : null} />
          ))}
        </Grid>
      )}
    </Page>
  );
}

function PlayerCard({ p, rank }: { p: PlayerSummary; rank: number | null }) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const isMe = p.id === user?.id;
  return (
    <Stack as="li" mode="block">
      <CardLink to={`/players/${p.id}`} variant="player">
        <AvatarBadge emoji={p.avatar_emoji} online={p.online} onlineTitle={t('players.onlineTitle')} />

        <Stack mode="block" minW0 flex1>
          <Stack direction="row" align="center" gap={1.5}>
            {rank !== null && rank < 3 && (
              <Icon
                name="Crown"
                size="sm"
                shrink
                tone={rank === 0 ? 'gold' : rank === 1 ? 'muted' : 'amber-700'}
              />
            )}
            <Text as="span" weight="semibold" tone="primary" truncate>
              {p.display_name}
            </Text>
            {isMe && (
              <Badge tone="board-tag">
                {t('players.you', { defaultValue: 'You' })}
              </Badge>
            )}
          </Stack>
          <Stack direction="row" align="center" gap={2} topMargin="0.5" textSize="xs" tone="muted">
            <Text as="span" truncate>@{p.username}</Text>
            {p.total > 0 && (
              <>
                <Text as="span" tone="faint">·</Text>
                <Text as="span" tabular>
                  {p.total} {t('players.gamesShort', { defaultValue: 'games' })}
                </Text>
                {p.win_rate != null && (
                  <>
                    <Text as="span" tone="faint">·</Text>
                    <Text as="span" tabular>{p.win_rate}%</Text>
                  </>
                )}
              </>
            )}
          </Stack>
        </Stack>

        <Stack direction="row" shrink align="center" gap={2}>
          {p.best_rating != null && (
            <Stack mode="block" textAlign="right">
              <Stack direction="row" align="center" justify="end" gap={1} tone="primary-mono-bold">
                <Icon name="Trophy" size="xs" tone="gold" />
                {p.best_rating}
              </Stack>
              <Text as="div" size="2xs" uppercase tracking="wide" tone="subtle">
                {t('players.rating', { defaultValue: 'rating' })}
              </Text>
            </Stack>
          )}
          <Icon name="ChevronRight" size="md" tone="chesscom-300" nudgeOnGroupHover />
        </Stack>
      </CardLink>
    </Stack>
  );
}
