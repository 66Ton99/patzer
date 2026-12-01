import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../state/auth';
import { api } from '../api';
import { fmtAccuracy, fmtTimeControl } from '../lib/utils';
import { goalText } from '../lib/goalText';
import type { GameRow } from '../types';
import { LEARN_QUERY_KEY } from '../components/learn/LessonPlayer';
import { fetchLearnProgress, suggestedLesson, useLearnContent } from './Learn';
import { levelOf } from '../learn/engine';
import { localDay } from '../lib/openingTrainer';
import {
  AvatarBadge,
  Button,
  CardLink,
  Grid,
  Heading,
  HeroBanner,
  HeroStat,
  Icon,
  IconBox,
  ListCard,
  ListRow,
  MotionBox,
  Page,
  ProgressBar,
  ResultBadge,
  Section,
  Stack,
  Text,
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

type PlanGoal = {
  id: number;
  kind: 'puzzles_solve' | 'opening_play' | 'review_games' | 'accuracy' | 'win_streak';
  title: string;
  description: string;
  target: number;
  progress: number;
  status: 'active' | 'completed' | 'expired';
  icon: string;
  created_at: string;
  completes_at: string;
  metadata: Record<string, unknown> | null;
};

interface Stats {
  total: number;
  wins: number;
  losses: number;
  draws: number;
  avg_accuracy: number | null;
  streak: { kind: 'win' | 'loss' | 'draw'; count: number } | null;
}

export default function Home() {
  const { t } = useTranslation();
  const { user } = useAuth();

  const { data: gamesData } = useQuery({
    queryKey: ['games', 'home'],
    queryFn: () => api.get<{ games: GameRow[] }>('/api/games?limit=5'),
  });
  const { data: stats } = useQuery({
    queryKey: ['stats', 'me'],
    queryFn: () => api.get<Stats>('/api/stats/me'),
  });
  const { data: planData } = useQuery({
    queryKey: ['plan-home'],
    queryFn: () => api.get<{ goals: PlanGoal[] }>('/api/plan'),
  });
  const { data: achievementsData } = useQuery({
    queryKey: ['achievements-home'],
    queryFn: () => api.get<{ achievements: Achievement[] }>('/api/achievements'),
  });

  const games = gamesData?.games ?? [];

  return (
    <Page width="6xl" gap={6}>
      <Hero
        displayName={user?.profile.display_name ?? ''}
        avatar={user?.profile.avatar_emoji ?? '♟'}
        stats={stats ?? null}
        tagline={t('app.tagline')}
      />

      <ContinueRow
        goals={planData?.goals ?? null}
        achievements={achievementsData?.achievements ?? null}
      />

      <RecentGames games={games} />
    </Page>
  );
}

function Hero({
  displayName,
  avatar,
  stats,
  tagline,
}: {
  displayName: string;
  avatar: string;
  stats: Stats | null;
  tagline: string;
}) {
  const { t } = useTranslation();
  const hour = new Date().getHours();
  const greetingKey = hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening';
  const greeting = t(`home.greet.${greetingKey}`, {
    defaultValue:
      greetingKey === 'morning'
        ? 'Good morning'
        : greetingKey === 'afternoon'
        ? 'Good afternoon'
        : 'Good evening',
  });

  const hasGames = stats && stats.total > 0;
  const winPct = stats && stats.total ? Math.round((stats.wins / stats.total) * 100) : 0;

  return (
    <HeroBanner padding="home" checkerPattern>
      <Stack mode="block" minW0>
        <Stack direction="row" align="center" gap={3}>
          <AvatarBadge emoji={avatar} variant="hero-sm" />
          <Stack mode="block" minW0>
            <Text as="div" size="xs" uppercase tracking="0.18em" tone="white-55">
              {greeting}
            </Text>
            <Heading level={1} size="2xl-3xl" truncate>
              {displayName}
            </Heading>
          </Stack>
        </Stack>

        {hasGames ? (
          <Stack direction="row" wrap align="baseline" gapX={5} gapY={1} topMargin="5" textSize="sm" tone="white-75">
            <HeroStat value={stats!.total.toLocaleString()} label={t('home.statGames', { defaultValue: 'games' })} />
            <HeroStat value={`${winPct}%`} label={t('home.statWinRate', { defaultValue: 'win rate' })} />
            {stats!.avg_accuracy != null && (
              <HeroStat value={`${stats!.avg_accuracy}%`} label={t('home.statAccuracy', { defaultValue: 'accuracy' })} />
            )}
            {stats!.streak && (
              <HeroStat
                value={`${stats!.streak.count}`}
                label={t(`home.streak.${stats!.streak.kind}`, { defaultValue: `${stats!.streak.kind} streak` })}
                glow={stats!.streak.kind === 'win'}
              />
            )}
          </Stack>
        ) : (
          <Text size="sm" leading="relaxed" tone="white-75" maxWidth="xl" topMargin="4">
            {tagline}
          </Text>
        )}
      </Stack>

      <Stack direction="row-md-col-end" gap={2}>
        <Button
          to="/play"
          variant="hero-cta"
          icon="Swords"
          iconRight="ArrowRight"
          iconRightSize="sm"
          iconRightNudge
        >
          {t('home.playTitle')}
        </Button>
        <Button to="/review" variant="hero-ghost" icon="BookOpen">
          {t('home.reviewTitle')}
        </Button>
      </Stack>
    </HeroBanner>
  );
}

function ContinueRow({
  goals,
  achievements,
}: {
  goals: PlanGoal[] | null;
  achievements: Achievement[] | null;
}) {
  return (
    <Section variant="bare">
      <Grid cols="2-lg-4" gap={3}>
        <MotionBox preset="tile-stagger" index={0}>
          <LearnTile />
        </MotionBox>
        <MotionBox preset="tile-stagger" index={1}>
          <DailyPuzzleTile />
        </MotionBox>
        <MotionBox preset="tile-stagger" index={2}>
          <PlanTile goals={goals} />
        </MotionBox>
        <MotionBox preset="tile-stagger" index={3}>
          <AchievementsTile achievements={achievements} />
        </MotionBox>
      </Grid>
    </Section>
  );
}

function LearnTile() {
  const { t } = useTranslation();
  const { t: tl } = useTranslation('learn');
  const { cur } = useLearnContent();
  const { data } = useQuery({ queryKey: LEARN_QUERY_KEY, queryFn: fetchLearnProgress });
  const progress = new Map((data?.lessons ?? []).map((r) => [r.lesson_id, r]));
  const stars = [...progress.values()].reduce((s, r) => s + r.stars, 0);
  const next = cur ? suggestedLesson(cur, progress) : null;
  const started = next ? (progress.get(next.lesson.id)?.step ?? 0) > 0 : false;
  return (
    <CardLink to={next ? `/learn?lesson=${next.lesson.id}` : '/learn'} variant="tile">
      <IconBox tone="board" icon="GraduationCap" />
      <Stack mode="block" minW0 flex1>
        <Stack direction="row" align="baseline" justify="between" gap={2}>
          <Kicker>{t('learn.nav')}</Kicker>
          <Stack as="span" direction="row" align="center" gap={0.5} mono tabular textSize="11" tone="muted">
            {t('learn.levelShort', { n: levelOf(stars).level })} · <Icon name="Star" size="xs" filled="gold" tone="gold-600" />
            {stars}
          </Stack>
        </Stack>
        <Title>{next ? tl(`${next.lesson.id}.title`) : cur ? t('learn.allDone') : t('learn.nav')}</Title>
        <Sub>{next ? (started ? t('home.learnResume') : t('home.learnNext')) : t('home.learnDesc')}</Sub>
      </Stack>
      <Icon name="ChevronRight" size="md" shrink tone="muted" />
    </CardLink>
  );
}

interface DailyPuzzle {
  puzzle: { id: string; rating: number } | null;
  done: { solved: boolean } | null;
  streak: number;
}

function DailyPuzzleTile() {
  const { t } = useTranslation();
  const { data } = useQuery({
    queryKey: ['tactics-daily'],
    queryFn: () => api.get<DailyPuzzle>(`/api/tactics/daily?today=${localDay()}`),
  });
  const done = data?.done ?? null;
  const title = !data
    ? t('home.todayPuzzle')
    : !data.puzzle
    ? t('train.puzzles.allDone')
    : done
    ? done.solved
      ? t('home.dailySolved')
      : t('home.dailyDone')
    : t('home.dailyOpen');
  return (
    <CardLink to="/train?tab=puzzles&daily=1" variant="tile">
      <IconBox tone={done ? 'board' : 'gold'} icon="Target" />
      <Stack mode="block" minW0 flex1>
        <Stack direction="row" align="baseline" justify="between" gap={2}>
          <Kicker>{t('home.todayPuzzle')}</Kicker>
          {data?.puzzle && (
            <Text as="span" mono size="11" tabular tone="muted">
              {data.puzzle.rating}
            </Text>
          )}
        </Stack>
        <Title>{title}</Title>
        <Sub>
          {data && data.streak > 0 ? (
            <Text as="span" inlineRow>
              <Icon name="Flame" size="sm" tone="gold-600" />
              {t('home.dailyStreak', { count: data.streak })}
            </Text>
          ) : (
            t('home.dailyStart')
          )}
        </Sub>
      </Stack>
      <Icon name="ChevronRight" size="md" shrink tone="muted" />
    </CardLink>
  );
}

function PlanTile({ goals }: { goals: PlanGoal[] | null }) {
  const { t } = useTranslation();
  const list = goals ?? [];
  const active = list.filter((g) => g.status === 'active');
  const imminent = active.length
    ? [...active].sort((a, b) => new Date(a.completes_at).getTime() - new Date(b.completes_at).getTime())[0]!
    : null;

  if (active.length === 0) {
    return (
      <CardLink to="/plan" variant="tile">
        <IconBox tone="board" icon="ListChecks" />
        <Stack mode="block" minW0 flex1>
          <Kicker>{t('home.planLabel', { defaultValue: "This week's plan" })}</Kicker>
          <Title>{t('home.planEmpty', { defaultValue: 'Build your first improvement plan' })}</Title>
          <Sub>{t('home.planEmptyDesc', { defaultValue: 'Pick a few weekly goals — puzzles, openings, accuracy.' })}</Sub>
        </Stack>
        <Icon name="ChevronRight" size="md" shrink tone="muted" />
      </CardLink>
    );
  }

  const pct = imminent ? Math.min(100, Math.round((imminent.progress / Math.max(1, imminent.target)) * 100)) : 0;
  return (
    <CardLink to="/plan" variant="tile">
      <IconBox tone="board" icon="ListChecks" />
      <Stack mode="block" minW0 flex1>
        <Stack direction="row" align="baseline" justify="between" gap={2}>
          <Kicker>{t('home.planLabel', { defaultValue: "This week's plan" })}</Kicker>
          <Text as="span" mono size="11" tabular tone="muted">
            {active.length} {t('home.planActive', { defaultValue: 'active' })}
          </Text>
        </Stack>
        {imminent && (
          <>
            <Title>{goalText(t, imminent).title}</Title>
            <Stack direction="row" align="center" gap={2} topMargin="2">
              <ProgressBar value={pct} tone="board" height="1.5" flex1 motionFill="plan" />
              <Text as="span" mono size="11" tabular tone="muted">
                {imminent.progress}/{imminent.target}
              </Text>
            </Stack>
          </>
        )}
      </Stack>
      <Icon name="ChevronRight" size="md" shrink tone="muted" />
    </CardLink>
  );
}

function AchievementsTile({ achievements }: { achievements: Achievement[] | null }) {
  const { t } = useTranslation();
  const list = achievements ?? [];
  const unlocked = list.filter((a) => a.unlocked);
  const recent = [...unlocked]
    .sort((a, b) => new Date(b.unlocked_at ?? 0).getTime() - new Date(a.unlocked_at ?? 0).getTime())
    .slice(0, 3);

  return (
    <CardLink to="/insights#achievements" variant="tile">
      <IconBox tone="gold" icon="Award" />
      <Stack mode="block" minW0 flex1>
        <Stack direction="row" align="baseline" justify="between" gap={2}>
          <Kicker>{t('home.achievementsLabel', { defaultValue: 'Achievements' })}</Kicker>
          <Text as="span" mono size="11" tabular tone="muted">
            {unlocked.length}/{list.length || '—'}
          </Text>
        </Stack>
        {recent.length > 0 ? (
          <>
            <Title>{t(`achievements.${recent[0]!.id}.title`, { defaultValue: recent[0]!.title })}</Title>
            <Stack direction="row" align="center" gap={1.5} topMargin="2">
              {recent.map((a) => (
                <IconBox
                  key={a.id}
                  as="span"
                  boxSize="7"
                  rounded="full"
                  tone="gold-ring"
                  icon={a.icon}
                  fallback="Award"
                  iconSize="sm"
                  title={t(`achievements.${a.id}.title`, { defaultValue: a.title })}
                />
              ))}
              {unlocked.length > 3 && (
                <Text as="span" size="11" tone="muted">
                  +{unlocked.length - 3}
                </Text>
              )}
            </Stack>
          </>
        ) : (
          <>
            <Title>{t('home.achievementsEmpty', { defaultValue: 'Earn your first badge' })}</Title>
            <Sub>{t('home.achievementsEmptyDesc', { defaultValue: 'Play and analyze a game to unlock.', n: list.length })}</Sub>
          </>
        )}
      </Stack>
      <Icon name="ChevronRight" size="md" shrink tone="muted" />
    </CardLink>
  );
}

function RecentGames({ games }: { games: GameRow[] }) {
  const { t } = useTranslation();
  if (games.length === 0) {
    return (
      <MotionBox as="section" delay={0.25} cardFlex>
        <IconBox tone="board" icon="Sparkles" />
        <Stack mode="block" minW0 flex1>
          <Title>{t('home.firstRunTitle', { defaultValue: 'Play your first game' })}</Title>
          <Sub>{t('home.firstRunReady', { defaultValue: 'Hop into Play vs Bot — or import your Chess.com games to review.' })}</Sub>
        </Stack>
      </MotionBox>
    );
  }
  return (
    <MotionBox as="section" delay={0.18}>
      <Stack direction="row" align="center" justify="between" bottomMargin="2">
        <Heading level={2} size="sm" tracking="tight" tone="primary">
          {t('home.recentGames', { defaultValue: 'Recent games' })}
        </Heading>
        <Button to="/review" variant="link-board">
          {t('home.viewAll', { defaultValue: 'View all →' })}
        </Button>
      </Stack>
      <ListCard>
        {games.map((g) => (
          <ListRow key={g.id} to={`/review/${g.id}`} padding="home">
            <ResultBadge result={g.result} />
            <Stack mode="block" minW0 flex1>
              <Text as="div" truncate size="sm" weight="medium">
                {g.user_color === 'white' ? (
                  <>
                    <Text as="span" tone="primary">{g.white}</Text>
                    <Text as="span" xMargin="1.5" tone="subtle">{t('players.vs')}</Text>
                    <Text as="span" tone="muted">{g.black}</Text>
                  </>
                ) : (
                  <>
                    <Text as="span" tone="muted">{g.white}</Text>
                    <Text as="span" xMargin="1.5" tone="subtle">{t('players.vs')}</Text>
                    <Text as="span" tone="primary">{g.black}</Text>
                  </>
                )}
              </Text>
              <Text as="div" size="xs" tone="muted">
                <Text as="span">{new Date(g.end_time).toLocaleDateString()}</Text>
                <Text as="span" xMargin="1.5" tone="subtle">·</Text>
                <Text as="span">{fmtTimeControl(g.time_control, t)}</Text>
                {g.opening_name && (
                  <Text as="span" hiddenBelowSm>
                    <Text as="span" xMargin="1.5" tone="subtle">·</Text>
                    <Text as="span" truncate>{g.opening_name}</Text>
                  </Text>
                )}
              </Text>
            </Stack>
            <Stack mode="block" shrink textAlign="right">
              {g.analyzed ? (
                <Text as="div" mono size="xs" tabular>
                  <Text
                    as="span"
                    weight={g.user_color === 'white' ? 'semibold' : 'normal'}
                    tone={g.user_color === 'white' ? 'primary' : 'muted'}
                  >
                    {fmtAccuracy(g.accuracy_white)}
                  </Text>
                  <Text as="span" xMargin="1" tone="subtle">/</Text>
                  <Text
                    as="span"
                    weight={g.user_color === 'black' ? 'semibold' : 'normal'}
                    tone={g.user_color === 'black' ? 'primary' : 'muted'}
                  >
                    {fmtAccuracy(g.accuracy_black)}
                  </Text>
                </Text>
              ) : (
                <Text as="span" size="11" uppercase tracking="wider" tone="subtle">
                  {t('home.unreviewed', { defaultValue: 'unreviewed' })}
                </Text>
              )}
            </Stack>
          </ListRow>
        ))}
      </ListCard>
    </MotionBox>
  );
}

function Kicker({ children }: { children: React.ReactNode }) {
  return (
    <Text as="div" size="11" weight="semibold" uppercase tracking="0.14em" tone="muted">
      {children}
    </Text>
  );
}

function Title({ children }: { children: React.ReactNode }) {
  return (
    <Text as="div" topMargin="0.5" clamp={2} size="sm" weight="semibold" tone="primary">
      {children}
    </Text>
  );
}

function Sub({ children }: { children: React.ReactNode }) {
  return (
    <Text as="div" topMargin="1" clamp={2} size="xs" tone="muted">
      {children}
    </Text>
  );
}
