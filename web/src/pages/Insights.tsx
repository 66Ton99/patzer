// Insights v2 — the "Beyond Chess.com" analytics page. Activity heatmap,
// rating trajectory, opening repertoire, mistake taxonomy, time-class breakdown.
// All charts live in components/ui/Charts; calls /api/insights/v2.

import { useEffect, useMemo, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { api } from '../api';
import {
  AccuracyTrendChart,
  AchievementCard,
  ActivityHeatmapChart,
  Badge,
  BrilliantMoveRow,
  Button,
  Card,
  DataTable,
  Grid,
  Heading,
  Icon,
  Page,
  PhaseStatBox,
  ProgressBar,
  QualityBarRow,
  RatingTrajectoryChart,
  Section,
  SkeletonBlock,
  Stack,
  TableCell,
  TableRow,
  Text,
  TrajectoryLegendDot,
  WdlBar,
  type DataTableColumn,
  type MoveQualityKind,
  type TextTone,
} from '../components/ui';

type Achievement = {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: 'milestone' | 'mastery' | 'tactics' | 'streaks' | 'learning';
  unlocked: boolean;
  unlocked_at: string | null;
  progress: number;
  target: number;
};

type Color = 'white' | 'black';
interface OpeningRow {
  eco: string;
  name: string;
  color: Color;
  played: number;
  wins: number;
  draws: number;
  losses: number;
  avg_accuracy: number | null;
}
interface InsightsV2 {
  games_analyzed: number;
  activity_heatmap: { day: string; games: number; wins: number }[];
  rating_trajectory: Record<string, { t: string; r: number }[]>;
  time_class_stats: Record<string, { games: number; wins: number; draws: number; losses: number; avg_accuracy: number | null }>;
  opening_repertoire: OpeningRow[];
  mistake_taxonomy: {
    hung_pieces: number;
    back_rank: number;
    missed_mate: number;
    opening_pitfalls: number;
    endgame_drift: number;
    one_move_blunders: number;
    promising_to_losing: number;
  };
  phase_accuracy: { opening: number; middlegame: number; endgame: number };
  accuracy_trend: { t: string; acc: number; result: string | null }[];
  move_quality?: {
    counts: Record<string, number>;
    brilliant: { game_id: number; ply: number; san: string; end_time: string | null; opponent: string }[];
  };
}

export default function Insights() {
  const { t } = useTranslation();
  const { data, isLoading } = useQuery({
    queryKey: ['insights-v2'],
    queryFn: () => api.get<InsightsV2>('/api/insights/v2'),
  });
  const { data: achievementsData } = useQuery({
    queryKey: ['achievements'],
    queryFn: () => api.get<{ achievements: Achievement[] }>('/api/achievements'),
  });

  // Anchor-scroll into #achievements when the route hash is present.
  const achievementsRef = useRef<HTMLElement | null>(null);
  const location = useLocation();
  useEffect(() => {
    if (location.hash !== '#achievements') return;
    const id = window.setTimeout(() => {
      achievementsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
    return () => window.clearTimeout(id);
  }, [location.hash, achievementsData]);

  if (isLoading) return <Skeleton />;
  if (!data || data.games_analyzed === 0) {
    return (
      <Card centered gap={2} padding="empty">
        <Icon name="BarChart3" size="3xl" tone="muted" />
        <Text as="div" size="base" weight="semibold">
          {t('insights.empty', { defaultValue: 'No insights yet' })}
        </Text>
        <Text as="div" size="sm" tone="muted">
          {t('insights.emptyDesc', { defaultValue: 'Analyze a few games and your weak spots will show up here.' })}
        </Text>
        <Button to="/review" variant="primary" topMargin={2} size="sm">
          {t('review.title')}
        </Button>
      </Card>
    );
  }

  return (
    <Page width="full" gap={6}>
      <Stack as="header" mode="block">
        <Heading level={1} size="page">
          {t('insights.title', { defaultValue: 'Insights' })}
        </Heading>
        <Text variant="pageSub">
          {t('insights.subv2', { defaultValue: 'Patterns across your last {{n}} analyzed games.', n: data.games_analyzed })}
        </Text>
      </Stack>

      <AchievementsSection sectionRef={achievementsRef} achievements={achievementsData?.achievements ?? null} />

      <Grid cols="1-md-2" gap={4}>
        <PhaseAccuracyCard data={data.phase_accuracy} />
        <TimeClassCard data={data.time_class_stats} />
      </Grid>

      {data.move_quality && <MoveQualityCard data={data.move_quality} />}

      <ActivityHeatmap data={data.activity_heatmap} />

      <Grid cols="1-md-2" gap={4}>
        <RatingTrajectoryCard data={data.rating_trajectory} />
        <AccuracyTrendCard data={data.accuracy_trend} />
      </Grid>

      <Grid cols="1-lg-2" gap={4}>
        <MistakeTaxonomyCard data={data.mistake_taxonomy} />
        <OpeningRepertoireCard data={data.opening_repertoire} />
      </Grid>
    </Page>
  );
}

const QUALITY_ROWS: { key: MoveQualityKind; symbol: string }[] = [
  { key: 'brilliant', symbol: '!!' },
  { key: 'great', symbol: '!' },
  { key: 'best', symbol: '★' },
  { key: 'excellent', symbol: '✓' },
  { key: 'good', symbol: '·' },
  { key: 'book', symbol: '📖' },
  { key: 'inaccuracy', symbol: '?!' },
  { key: 'mistake', symbol: '?' },
  { key: 'miss', symbol: '✗' },
  { key: 'blunder', symbol: '??' },
];

/** "12." for White's move, "12…" for Black's. */
function moveNumber(ply: number): string {
  const n = Math.ceil(ply / 2);
  return ply % 2 === 1 ? `${n}.` : `${n}…`;
}

function MoveQualityCard({ data }: { data: NonNullable<InsightsV2['move_quality']> }) {
  const { t, i18n } = useTranslation();
  const total = QUALITY_ROWS.reduce((sum, r) => sum + (data.counts[r.key] ?? 0), 0);
  const max = Math.max(1, ...QUALITY_ROWS.map((r) => data.counts[r.key] ?? 0));
  const date = (s: string | null) => (s ? new Date(`${s.slice(0, 10)}T12:00:00`).toLocaleDateString(i18n.language) : '');
  return (
    <Section
      variant="card-insights"
      icon="Sparkles"
      kickerIconTone="brilliant"
      title={t('insights.moveQuality')}
      headerRightInline={
        <Text as="span" size="11" tone="subtle" leftMargin="auto">
          {t('insights.moveQualityTotal', { count: total })}
        </Text>
      }
    >
      <Grid cols="quality" gap={5}>
        <Stack mode="space" gap={1.5}>
          {QUALITY_ROWS.map((r) => {
            const n = data.counts[r.key] ?? 0;
            return (
              <QualityBarRow
                key={r.key}
                kind={r.key}
                symbol={r.symbol}
                label={t(`classification.${r.key}`)}
                count={n}
                pct={(n / max) * 100}
                share={total ? `${Math.round((n / total) * 100)}%` : '—'}
              />
            );
          })}
        </Stack>
        <Stack mode="block">
          <Text as="div" size="11" weight="semibold" uppercase tracking="wider" tone="muted" bottomMargin="1.5">
            {t('insights.brilliantMoves')}
          </Text>
          {data.brilliant.length === 0 ? (
            <Text as="div" size="xs" tone="muted" pad="soft-note">
              {t('insights.noBrilliant')}
            </Text>
          ) : (
            <Stack as="ul" mode="space" gap={1}>
              {data.brilliant.map((b) => (
                <BrilliantMoveRow
                  key={`${b.game_id}-${b.ply}`}
                  to={`/review/${b.game_id}?ply=${b.ply}`}
                  moveLabel={
                    <>
                      {moveNumber(b.ply)}
                      {b.san}!!
                    </>
                  }
                  opponentLabel={t('insights.vsOpponent', { name: b.opponent })}
                  dateLabel={date(b.end_time)}
                />
              ))}
            </Stack>
          )}
        </Stack>
      </Grid>
    </Section>
  );
}

function PhaseAccuracyCard({ data }: { data: InsightsV2['phase_accuracy'] }) {
  const { t } = useTranslation();
  return (
    <Section
      variant="card-insights"
      icon="Target"
      kickerIconTone="gold"
      title={t('insights.phaseAccuracy', { defaultValue: 'Phase accuracy' })}
    >
      <Grid cols={3} gap={2}>
        <PhaseStatBox label={t('review.opening', { defaultValue: 'Opening' })} value={data.opening} />
        <PhaseStatBox label={t('review.middlegame', { defaultValue: 'Middlegame' })} value={data.middlegame} />
        <PhaseStatBox label={t('review.endgame', { defaultValue: 'Endgame' })} value={data.endgame} />
      </Grid>
    </Section>
  );
}

function TimeClassCard({ data }: { data: InsightsV2['time_class_stats'] }) {
  const { t } = useTranslation();
  const order: { key: string; label: string }[] = [
    { key: 'bullet', label: t('players.tc.bullet') },
    { key: 'blitz', label: t('players.tc.blitz') },
    { key: 'rapid', label: t('players.tc.rapid') },
    { key: 'daily', label: t('players.tc.daily') },
  ];
  return (
    <Section
      variant="card-insights"
      icon="Activity"
      kickerIconTone="board"
      title={t('insights.timeClass', { defaultValue: 'By time class' })}
    >
      <Stack mode="space" gap={2}>
        {order.map(({ key, label }) => {
          const s = data[key];
          if (!s || s.games === 0) {
            return (
              <Stack key={key} direction="row" align="center" justify="between" textSize="xs" tone="subtle">
                <Text as="span">{label}</Text>
                <Text as="span">—</Text>
              </Stack>
            );
          }
          const wp = (s.wins / s.games) * 100;
          const dp = (s.draws / s.games) * 100;
          return (
            <Stack key={key} mode="block">
              <Stack direction="row" align="baseline" justify="between" bottomMargin="1" textSize="xs">
                <Text as="span" weight="medium" tone="secondary">
                  {label}
                </Text>
                <Text as="span" mono tabular tone="muted">
                  {t('insights.tcLine', { games: s.games, wins: s.wins, draws: s.draws, losses: s.losses })}
                  {s.avg_accuracy != null && <> · {s.avg_accuracy.toFixed(1)}%</>}
                </Text>
              </Stack>
              <WdlBar winPct={wp} drawPct={dp} />
            </Stack>
          );
        })}
      </Stack>
    </Section>
  );
}

function ActivityHeatmap({ data }: { data: InsightsV2['activity_heatmap'] }) {
  const { t } = useTranslation();
  const grid = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const totalDays = 53 * 7;
    const start = new Date(today);
    start.setDate(start.getDate() - (totalDays - 1));
    const dayMap = new Map<string, { games: number; wins: number }>();
    for (const r of data) dayMap.set(r.day, { games: r.games, wins: r.wins });

    const cells: { date: string; games: number; tooltip: string }[] = [];
    let max = 0;
    for (let i = 0; i < totalDays; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      const iso = d.toISOString().slice(0, 10);
      const v = dayMap.get(iso) ?? { games: 0, wins: 0 };
      max = Math.max(max, v.games);
      cells.push({
        date: iso,
        games: v.games,
        tooltip:
          t('insights.dayGames', { date: iso, count: v.games }) +
          (v.games > 0 ? t('insights.dayWins', { wins: v.wins }) : ''),
      });
    }
    return { cells, max };
  }, [data, t]);

  const totalGames = data.reduce((a, b) => a + b.games, 0);
  const totalWins = data.reduce((a, b) => a + b.wins, 0);

  return (
    <Section
      variant="card-insights"
      icon="Flame"
      kickerIconTone="mistake"
      title={t('insights.activity', { defaultValue: 'Activity' })}
      headerRight={
        <Text as="div" size="xs" tone="muted">
          {t('insights.activityFooter', {
            defaultValue: '{{games}} games · {{wins}} wins in last 12 months',
            games: totalGames,
            wins: totalWins,
          })}
        </Text>
      }
    >
      <ActivityHeatmapChart
        cells={grid.cells}
        max={grid.max}
        lessLabel={t('insights.less', { defaultValue: 'Less' })}
        moreLabel={t('insights.more', { defaultValue: 'More' })}
      />
    </Section>
  );
}

const TRAJECTORY_COLORS: Record<string, string> = {
  rapid: '#769656',
  blitz: '#e0a02b',
  bullet: '#c63b3a',
  daily: '#6c7a89',
};

function RatingTrajectoryCard({ data }: { data: InsightsV2['rating_trajectory'] }) {
  const { t } = useTranslation();
  const series = (['rapid', 'blitz', 'bullet', 'daily'] as const)
    .map((k) => ({
      key: k,
      color: TRAJECTORY_COLORS[k]!,
      points: (data[k] ?? []).map((p) => ({
        ...p,
        tooltip: `${t(`players.tc.${k}`)} ${p.r} · ${new Date(p.t).toLocaleDateString()}`,
      })),
    }))
    .filter((s) => s.points.length > 0);

  if (series.length === 0) {
    return (
      <Section
        variant="card-insights"
        icon="TrendingUp"
        kickerIconTone="board"
        title={t('insights.ratingTrend', { defaultValue: 'Rating trajectory' })}
      >
        <Text as="div" pad="py-6" align="center" size="xs" tone="subtle">
          {t('insights.noRatedGames', { defaultValue: 'No rated PvP games yet.' })}
        </Text>
      </Section>
    );
  }

  return (
    <Section
      variant="card-insights"
      icon="TrendingUp"
      kickerIconTone="board"
      title={t('insights.ratingTrend', { defaultValue: 'Rating trajectory' })}
      headerRight={
        <Stack direction="row" align="center" gap={2} textSize="11" tone="muted">
          {series.map((s) => (
            <TrajectoryLegendDot key={s.key} color={s.color} label={t(`players.tc.${s.key}`)} />
          ))}
        </Stack>
      }
    >
      <RatingTrajectoryChart series={series} />
    </Section>
  );
}

function AccuracyTrendCard({ data }: { data: InsightsV2['accuracy_trend'] }) {
  const { t } = useTranslation();
  if (data.length === 0) {
    return (
      <Section
        variant="card-insights"
        icon="Target"
        kickerIconTone="gold"
        title={t('insights.accuracyTrend', { defaultValue: 'Accuracy trend' })}
      >
        <Text as="div" pad="py-6" align="center" size="xs" tone="subtle">
          —
        </Text>
      </Section>
    );
  }
  const avg = data.reduce((a, b) => a + b.acc, 0) / data.length;
  const points = data.map((p) => ({
    acc: p.acc,
    result: p.result,
    tooltip: `${p.acc.toFixed(1)}% · ${p.result ? t(`insights.result.${p.result}`) : '—'} · ${new Date(p.t).toLocaleDateString()}`,
  }));
  return (
    <Section
      variant="card-insights"
      icon="Target"
      kickerIconTone="gold"
      title={t('insights.accuracyTrend', { defaultValue: 'Accuracy trend' })}
      headerRight={
        <Text as="span" mono size="xs" tabular tone="muted">
          {t('insights.avg', { defaultValue: 'avg' })} {avg.toFixed(1)}%
        </Text>
      }
    >
      <AccuracyTrendChart points={points} avg={avg} />
    </Section>
  );
}

function MistakeTaxonomyCard({ data }: { data: InsightsV2['mistake_taxonomy'] }) {
  const { t } = useTranslation();
  const buckets: { key: keyof InsightsV2['mistake_taxonomy']; label: string; desc: string }[] = [
    { key: 'hung_pieces', label: t('insights.tax.hung', { defaultValue: 'Hung pieces' }), desc: t('insights.tax.hungDesc', { defaultValue: '≥2 pawns of material lost' }) },
    { key: 'one_move_blunders', label: t('insights.tax.oneMove', { defaultValue: 'One-move blunders' }), desc: t('insights.tax.oneMoveDesc', { defaultValue: 'Sudden cliff edges' }) },
    { key: 'back_rank', label: t('insights.tax.backRank', { defaultValue: 'Back-rank weakness' }), desc: t('insights.tax.backRankDesc', { defaultValue: 'King exposed on home rank' }) },
    { key: 'missed_mate', label: t('insights.tax.missedMate', { defaultValue: 'Missed wins / mates' }), desc: t('insights.tax.missedMateDesc', { defaultValue: 'You had it — and walked away' }) },
    { key: 'opening_pitfalls', label: t('insights.tax.openingTrap', { defaultValue: 'Opening pitfalls' }), desc: t('insights.tax.openingTrapDesc', { defaultValue: 'Mistakes before move 15' }) },
    { key: 'endgame_drift', label: t('insights.tax.endgameDrift', { defaultValue: 'Endgame drift' }), desc: t('insights.tax.endgameDriftDesc', { defaultValue: 'Errors in technical positions' }) },
    { key: 'promising_to_losing', label: t('insights.tax.promisingLosing', { defaultValue: 'Squandered advantages' }), desc: t('insights.tax.promisingLosingDesc', { defaultValue: '+1.5 → flat in one move' }) },
  ];
  const max = Math.max(1, ...buckets.map((b) => data[b.key]));
  return (
    <Section
      variant="card-insights"
      icon="AlertTriangle"
      kickerIconTone="mistake"
      title={t('insights.taxonomy', { defaultValue: 'Mistake taxonomy' })}
      headerRight={
        <Button to="/train" variant="link-board">
          {t('insights.trainCta', { defaultValue: 'Train these →' })}
        </Button>
      }
    >
      <Stack mode="space" gap={1.5}>
        {buckets
          .sort((a, b) => data[b.key] - data[a.key])
          .map((b) => {
            const v = data[b.key];
            const pct = (v / max) * 100;
            return (
              <Grid key={b.key} cols="taxonomy" gap={2}>
                <Stack mode="block" minW0>
                  <Stack direction="row" align="baseline" justify="between" gap={2}>
                    <Text as="span" truncate size="xs" weight="medium" tone="secondary">
                      {b.label}
                    </Text>
                    <Text as="span" mono size="xs" tabular tone="muted">
                      {v}
                    </Text>
                  </Stack>
                  <ProgressBar value={pct} tone="mistake" height="1.5" topMargin="0.5" />
                  <Text as="div" truncate size="11" tone="subtle" topMargin="0.5">
                    {b.desc}
                  </Text>
                </Stack>
              </Grid>
            );
          })}
      </Stack>
    </Section>
  );
}

function OpeningRepertoireCard({ data }: { data: OpeningRow[] }) {
  const { t } = useTranslation();
  if (data.length === 0) {
    return (
      <Section
        variant="card-insights"
        icon="BookOpen"
        kickerIconTone="gold"
        title={t('insights.openings', { defaultValue: 'Top openings' })}
      >
        <Text as="div" pad="py-6" align="center" size="xs" tone="subtle">
          —
        </Text>
      </Section>
    );
  }
  const columns: DataTableColumn[] = [
    { key: 'opening', align: 'left', label: t('insights.opening', { defaultValue: 'Opening' }) },
    {
      key: 'side',
      align: 'center',
      nowrap: true,
      title: t('insights.sideTitle'),
      label: (
        <>
          <Text as="span" srOnly>
            {t('insights.side')}
          </Text>
          ♔/♚
        </>
      ),
    },
    { key: 'played', align: 'right', nowrap: true, label: t('insights.played', { defaultValue: 'Games' }) },
    { key: 'score', align: 'right', nowrap: true, label: t('insights.score', { defaultValue: 'Score' }) },
    { key: 'acc', align: 'right', nowrap: true, label: t('insights.acc', { defaultValue: 'Acc' }) },
  ];
  return (
    <Section
      variant="card-kicker"
      icon="BookOpen"
      kickerIconTone="gold"
      title={t('insights.openings', { defaultValue: 'Top openings' })}
    >
      <DataTable variant="openings" columns={columns}>
        {data.map((o) => {
          const total = Math.max(1, o.played);
          const score = (o.wins + 0.5 * o.draws) / total;
          const tone: TextTone = score >= 0.55 ? 'board' : score <= 0.4 ? 'mistake' : 'secondary';
          return (
            <TableRow key={`${o.color}|${o.eco}`} variant="chesscom">
              <TableCell pad="openings-first">
                <Stack direction="row" align="center" gap={1.5} truncate>
                  <Badge tone="eco">{o.eco}</Badge>
                  <Text as="span" truncate weight="medium" tone="chesscom-800">
                    {o.name}
                  </Text>
                </Stack>
              </TableCell>
              <TableCell pad="openings" align="center">
                {o.color === 'white' ? '♔' : '♚'}
              </TableCell>
              <TableCell pad="openings" align="right" mono tabular>
                {o.played}
              </TableCell>
              <TableCell pad="openings" align="right">
                <Text as="span" mono tabular tone={tone}>
                  {(score * 100).toFixed(0)}%
                </Text>
                <Text as="span" size="11" tone="subtle" leftMargin="1">
                  {o.wins}/{o.draws}/{o.losses}
                </Text>
              </TableCell>
              <TableCell pad="openings" align="right" nowrap mono tabular>
                {o.avg_accuracy != null ? `${o.avg_accuracy.toFixed(1)}` : '—'}
              </TableCell>
            </TableRow>
          );
        })}
      </DataTable>
    </Section>
  );
}

const AchievementsSection = ({
  achievements,
  sectionRef,
}: {
  achievements: Achievement[] | null;
  sectionRef: React.MutableRefObject<HTMLElement | null>;
}) => {
  const { t } = useTranslation();
  const list = achievements ?? [];
  const order: { key: Achievement['category']; label: string }[] = [
    { key: 'milestone', label: t('insights.ach.milestone', { defaultValue: 'Milestones' }) },
    { key: 'mastery', label: t('insights.ach.mastery', { defaultValue: 'Mastery' }) },
    { key: 'tactics', label: t('insights.ach.tactics', { defaultValue: 'Tactics' }) },
    { key: 'streaks', label: t('insights.ach.streaks', { defaultValue: 'Streaks' }) },
    { key: 'learning', label: t('insights.ach.learning') },
  ];
  const grouped = order
    .map((g) => ({ ...g, items: list.filter((a) => a.category === g.key) }))
    .filter((g) => g.items.length > 0);
  const unlocked = list.filter((a) => a.unlocked).length;

  return (
    <Section
      sectionRef={(node) => {
        sectionRef.current = node;
      }}
      id="achievements"
      variant="card-insights"
      icon="Award"
      kickerIconTone="gold"
      title={t('insights.achievements', { defaultValue: 'Achievements' })}
      headerRight={
        <Text as="span" mono size="11" tabular tone="muted">
          {unlocked}/{list.length || '—'} {t('insights.achUnlocked', { defaultValue: 'unlocked' })}
        </Text>
      }
    >
      {list.length === 0 ? (
        <Text as="div" pad="py-4" align="center" size="xs" tone="subtle">
          {t('insights.achEmpty', { defaultValue: 'Play and analyze games to start earning badges.' })}
        </Text>
      ) : (
        <Stack mode="space" gap={4}>
          {grouped.map((g) => (
            <Stack key={g.key} mode="block">
              <Text as="div" size="11" weight="semibold" uppercase tracking="wider" tone="muted" bottomMargin="1.5">
                {g.label}
              </Text>
              <Grid cols="2-sm-3-lg-4" gap={2}>
                {g.items.map((a) => (
                  <AchievementCard
                    key={a.id}
                    icon={a.icon}
                    title={t(`achievements.${a.id}.title`, { defaultValue: a.title })}
                    description={t(`achievements.${a.id}.description`, { defaultValue: a.description })}
                    unlocked={a.unlocked}
                    progress={a.progress}
                    target={a.target}
                    unlockedAtLabel={a.unlocked && a.unlocked_at ? new Date(a.unlocked_at).toLocaleDateString() : null}
                  />
                ))}
              </Grid>
            </Stack>
          ))}
        </Stack>
      )}
    </Section>
  );
};

function Skeleton() {
  return (
    <Page width="full" gap={4} pulse>
      <SkeletonBlock height="7" width="40" />
      <Grid cols="1-md-2" gap={4}>
        <SkeletonBlock height="28" rounded="xl" />
        <SkeletonBlock height="28" rounded="xl" />
      </Grid>
      <SkeletonBlock height="32" rounded="xl" />
      <Grid cols="1-md-2" gap={4}>
        <SkeletonBlock height="40" rounded="xl" />
        <SkeletonBlock height="40" rounded="xl" />
      </Grid>
    </Page>
  );
}
