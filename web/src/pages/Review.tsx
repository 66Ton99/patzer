import { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../api';
import { useAuth } from '../state/auth';
import { fmtAccuracy, fmtTimeControl } from '../lib/utils';
import type { GameRow } from '../types';
import {
  Badge,
  Button,
  Card,
  CardLink,
  ErrorBanner,
  Field,
  Grid,
  IconBox,
  Page,
  SkeletonBlock,
  Stack,
  Text,
} from '../components/ui';

type ImportSource = 'chesscom' | 'lichess';

export default function Review() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const qc = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const [importMsg, setImportMsg] = useState<{ text: string; error?: boolean } | null>(null);
  const [q, setQ] = useState('');

  const bookmarkedOnly = searchParams.get('bookmarked') === '1';

  const { data, isLoading } = useQuery({
    queryKey: ['games', { bookmarkedOnly, q }],
    queryFn: () => {
      const params = new URLSearchParams({ limit: '100' });
      if (bookmarkedOnly) params.set('bookmarked', '1');
      if (q.trim()) params.set('q', q.trim());
      return api.get<{ games: GameRow[] }>(`/api/games?${params.toString()}`);
    },
  });

  const importMut = useMutation({
    mutationFn: (source: ImportSource) =>
      api.post<{ imported: number; total: number }>(`/api/games/import/${source}`, { limit: 20 }),
    onSuccess: (r) => {
      setImportMsg({ text: t('review.imported', { n: r.imported }) });
      qc.invalidateQueries({ queryKey: ['games'] });
      setTimeout(() => setImportMsg(null), 3000);
    },
    onError: (e) => {
      const code = (e as Error).message;
      setImportMsg({
        text: t(`review.importError.${code}`, { defaultValue: t('review.importError.generic') }),
        error: true,
      });
      setTimeout(() => setImportMsg(null), 6000);
    },
  });

  const sources: { source: ImportSource; username: string | null | undefined; label: string }[] = [
    { source: 'chesscom', username: user?.profile.chesscom_username, label: t('review.import') },
    { source: 'lichess', username: user?.profile.lichess_username, label: t('review.importLichess') },
  ];
  const linked = sources.filter((s) => s.username);

  const games = data?.games ?? [];
  const counts = useMemo(() => {
    const total = games.length;
    const starred = games.filter((g) => g.bookmarked).length;
    return { total, starred };
  }, [games]);

  function toggleBookmarkedOnly() {
    const next = new URLSearchParams(searchParams);
    if (bookmarkedOnly) next.delete('bookmarked');
    else next.set('bookmarked', '1');
    setSearchParams(next);
  }

  return (
    <Page
      width="5xl"
      gap={5}
      headerGap={3}
      title={t('review.title')}
      subtitle={t('review.subtitle', { defaultValue: 'Browse, analyze and learn from your games.' })}
      actions={
        linked.length > 0 ? (
          <Stack direction="row" wrap gap={2} selfStartBelowSm>
            {linked.map((s) => (
              <Button
                key={s.source}
                variant="primary"
                icon="Download"
                disabled={importMut.isPending}
                onClick={() => importMut.mutate(s.source)}
              >
                {importMut.isPending && importMut.variables === s.source
                  ? t('review.importing')
                  : `${s.label} (@${s.username})`}
              </Button>
            ))}
          </Stack>
        ) : (
          <Button to="/settings" variant="secondary" size="sm" icon="Settings">
            {t('review.setUsername', { defaultValue: 'Set Chess.com username' })}
          </Button>
        )
      }
    >
      {importMsg && (
        <ErrorBanner tone={importMsg.error ? 'bad-md' : 'board'}>
          {importMsg.text}
        </ErrorBanner>
      )}

      <Stack direction="row" wrap align="center" gap={2}>
        <Field
          leadingIcon="Search"
          size="sm"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t('review.searchPlaceholder', { defaultValue: 'Search players, opening, notes…' })}
          onClear={() => setQ('')}
          clearLabel={t('review.clearSearch')}
        />
        <Button
          variant="filter-chip"
          active={bookmarkedOnly}
          icon="Star"
          iconFilled={bookmarkedOnly ? 'gold' : undefined}
          title={t('review.starredOnly', { defaultValue: 'Starred only' })}
          onClick={toggleBookmarkedOnly}
        >
          {bookmarkedOnly
            ? t('review.starredFilterOn', { defaultValue: 'Starred only' })
            : t('review.starredFilterOff', { defaultValue: 'All games' })}
        </Button>
        <Text as="span" size="xs" tone="subtle">
          {counts.total} {t('review.games', { defaultValue: 'games' })}
          {counts.starred > 0 && ` · ${counts.starred} ★`}
        </Text>
      </Stack>

      {isLoading && (
        <Grid gap={2}>
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} padding="sm" skeletonRow>
              <SkeletonBlock height="10" width="10" rounded="lg" />
              <Stack mode="space" gap={1} flex1>
                <SkeletonBlock height="3" width="1/3" />
                <SkeletonBlock height="2" width="1/4" tone="soft" />
              </Stack>
            </Card>
          ))}
        </Grid>
      )}

      {!isLoading && games.length === 0 && (
        <Card padding="empty-lg" centered justifyCenter gap={3}>
          <IconBox icon="Inbox" tone="empty" boxSize="14" iconSize="xl" rounded="2xl" />
          <Text as="div" size="base" weight="semibold">
            {bookmarkedOnly
              ? t('review.noStarred', { defaultValue: 'No starred games yet' })
              : t('review.noGames')}
          </Text>
          {bookmarkedOnly ? (
            <Button variant="secondary" size="sm" onClick={toggleBookmarkedOnly}>
              {t('review.showAll', { defaultValue: 'Show all games' })}
            </Button>
          ) : (
            linked.length === 0 && (
              <Button to="/settings" variant="secondary" size="sm" icon="Settings">
                {t('review.noUsername')}
              </Button>
            )
          )}
        </Card>
      )}

      {!isLoading && games.length > 0 && (
        <Grid gap={2}>
          {games.map((g) => (
            <GameCard key={g.id} g={g} />
          ))}
        </Grid>
      )}
    </Page>
  );
}

function GameCard({ g }: { g: GameRow }) {
  const { t } = useTranslation();
  const qc = useQueryClient();
  const star = useMutation({
    mutationFn: (next: boolean) => api.patch(`/api/games/${g.id}/bookmark`, { bookmarked: next }),
    onMutate: (next: boolean) => {
      qc.setQueriesData<{ games: GameRow[] }>({ queryKey: ['games'] }, (old) =>
        old ? { games: old.games.map((row) => (row.id === g.id ? { ...row, bookmarked: next ? 1 : 0 } : row)) } : old,
      );
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ['games'] }),
  });
  const isStarred = !!g.bookmarked;

  return (
    <Card variant="hover" groupRow>
      <CardLink to={`/review/${g.id}`} variant="row">
        <ResultIcon r={g.result} />
        <Stack mode="block" minW0 flex1>
          <Stack direction="row" wrap align="baseline" gapX={2} textSize="sm">
            <Text as="span" weight="semibold" truncate tone={g.user_color === 'white' ? 'primary' : 'secondary'}>
              {g.white}
            </Text>
            <Text as="span" tone="subtle">{t('players.vs')}</Text>
            <Text as="span" weight="semibold" truncate tone={g.user_color === 'black' ? 'primary' : 'secondary'}>
              {g.black}
            </Text>
            <Text as="span" size="xs" tone="subtle">
              · {fmtTimeControl(g.time_control, t)}
            </Text>
            {g.opening_name && (
              <Text as="span" size="xs" tone="subtle" truncate hiddenBelowSm>
                · {g.opening_name}
              </Text>
            )}
          </Stack>
          <Stack direction="row" align="center" gap={2} topMargin="0.5" textSize="xs" tone="muted">
            <Text as="span">{new Date(g.end_time).toLocaleDateString()}</Text>
            <Text as="span">·</Text>
            <Text as="span">{t(`review.source.${g.source}`, { defaultValue: g.source })}</Text>
            {!!g.from_position && (
              <Badge tone="pill">{t('review.fromPosition')}</Badge>
            )}
            {g.notes && (
              <Text as="span" italic tone="subtle" leftMargin="1">
                · {t('review.hasNote')}
              </Text>
            )}
          </Stack>
        </Stack>
        {g.analyzed ? (
          <Stack mode="block" textAlign="right" textSize="xs">
            <Text as="div" size="11" uppercase tracking="wider" tone="subtle">
              {t('review.accuracy')}
            </Text>
            <Text as="div" mono size="sm" weight="semibold" tabular>
              <Text as="span" tone="secondary">{fmtAccuracy(g.accuracy_white)}</Text>
              <Text as="span" xMargin="1" tone="subtle">/</Text>
              <Text as="span" tone="secondary">{fmtAccuracy(g.accuracy_black)}</Text>
            </Text>
          </Stack>
        ) : (
          <Badge tone="chesscom" icon="BookOpen">
            review
          </Badge>
        )}
      </CardLink>
      <Button
        variant="star-toggle"
        active={isStarred}
        icon="Star"
        iconFilled={isStarred ? 'gold' : undefined}
        title={isStarred ? 'Unstar' : 'Star'}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          star.mutate(!isStarred);
        }}
      />
    </Card>
  );
}

function ResultIcon({ r }: { r: string }) {
  if (r === 'win') return <IconBox icon="Trophy" tone="board" boxSize="10" rounded="xl" />;
  if (r === 'loss') return <IconBox icon="Frown" tone="mistake" boxSize="10" rounded="xl" />;
  return <IconBox icon="Equal" tone="muted" boxSize="10" rounded="xl" />;
}
