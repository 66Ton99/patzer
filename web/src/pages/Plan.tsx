// Plan — weekly improvement goals derived from the user's recent play.
// The backend curates 3-5 goals each week (puzzles to solve, openings to
// rep, etc.). The user can regenerate to refresh the active set.

import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { goalText } from '../lib/goalText';
import { api } from '../api';
import {
  Button,
  Card,
  Grid,
  Heading,
  Icon,
  IconBox,
  Page,
  ProgressBar,
  Section,
  SectionHeaderInline,
  SkeletonBlock,
  Stack,
  Text,
} from '../components/ui';

type GoalKind = 'puzzles_solve' | 'opening_play' | 'review_games' | 'accuracy' | 'win_streak';
type GoalStatus = 'active' | 'completed' | 'expired';

interface PlanGoal {
  id: number;
  kind: GoalKind;
  title: string;
  description: string;
  target: number;
  progress: number;
  status: GoalStatus;
  icon: string;
  created_at: string;
  completes_at: string;
  metadata: Record<string, unknown> | null;
}

const CTA_HREF: Record<GoalKind, { href: string; label: string }> = {
  puzzles_solve: { href: '/train', label: 'Train' },
  opening_play: { href: '/play', label: 'Play' },
  review_games: { href: '/review', label: 'Review' },
  accuracy: { href: '/play', label: 'Play' },
  win_streak: { href: '/play', label: 'Play' },
};

export default function Plan() {
  const { t } = useTranslation();
  const qc = useQueryClient();
  const [expiredOpen, setExpiredOpen] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['plan'],
    queryFn: () => api.get<{ goals: PlanGoal[] }>('/api/plan'),
  });

  const regen = useMutation({
    mutationFn: () => api.post<{ goals: PlanGoal[] }>('/api/plan/regenerate'),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['plan'] });
    },
  });

  const groups = useMemo(() => {
    const goals = data?.goals ?? [];
    const active = goals
      .filter((g) => g.status === 'active')
      .sort((a, b) => progressPct(b) - progressPct(a));
    const completed = goals.filter((g) => g.status === 'completed');
    const expired = goals.filter((g) => g.status === 'expired');
    return { active, completed, expired };
  }, [data]);

  if (isLoading) return <Skeleton />;

  const total = data?.goals?.length ?? 0;

  return (
    <Page
      width="5xl"
      gap={5}
      title={t('plan.title', { defaultValue: 'Improvement plan' })}
      titleIcon="ListChecks"
      titleIconTone="board"
      subtitle={t('plan.subtitle', { defaultValue: 'A focused set of weekly goals based on your recent play.' })}
      actions={
        <Button
          variant="secondary"
          size="sm"
          onClick={() => regen.mutate()}
          disabled={regen.isPending}
          icon="RefreshCw"
          iconSpin={regen.isPending}
        >
          {regen.isPending
            ? t('plan.regenerating', { defaultValue: 'Regenerating…' })
            : t('plan.regenerate', { defaultValue: 'Regenerate' })}
        </Button>
      }
    >
      {total === 0 ? (
        <Card padding="empty" centered gap={3}>
          <Icon name="Sparkles" size="3xl" tone="gold" />
          <Text as="div" size="base" weight="semibold">
            {t('plan.empty', { defaultValue: 'No goals yet — generate your first plan.' })}
          </Text>
          <Text size="sm" tone="muted" maxWidth="md">
            {t('plan.emptyDesc', {
              defaultValue: 'Your plan refreshes weekly with focused targets drawn from what you actually need to improve.',
            })}
          </Text>
          <Button
            variant="primary"
            size="sm"
            topMargin={2}
            onClick={() => regen.mutate()}
            disabled={regen.isPending}
            icon="Sparkles"
          >
            {t('plan.generate', { defaultValue: 'Generate plan' })}
          </Button>
        </Card>
      ) : (
        <>
          {groups.active.length > 0 && (
            <Section
              variant="plain"
              gap={3}
              title={t('plan.activeGroup', { defaultValue: 'Active' })}
              count={groups.active.length}
            >
              <Grid cols="1-md-2" gap={3}>
                {groups.active.map((g) => (
                  <GoalCard key={g.id} goal={g} />
                ))}
              </Grid>
            </Section>
          )}

          {groups.completed.length > 0 && (
            <Section
              variant="plain"
              gap={3}
              title={t('plan.completedGroup', { defaultValue: 'Completed this week' })}
              titleTone="board"
              count={groups.completed.length}
            >
              <Grid cols="1-md-2" gap={3}>
                {groups.completed.map((g) => (
                  <GoalCard key={g.id} goal={g} />
                ))}
              </Grid>
            </Section>
          )}

          {groups.expired.length > 0 && (
            <Section variant="plain" gap={3}>
              <Button variant="bare-row" onClick={() => setExpiredOpen((v) => !v)}>
                <Icon name={expiredOpen ? 'ChevronDown' : 'ChevronRight'} size="sm" tone="muted" />
                <SectionHeaderInline
                  label={t('plan.expiredGroup', { defaultValue: 'Expired' })}
                  count={groups.expired.length}
                  tone="subtle"
                />
              </Button>
              {expiredOpen && (
                <Grid cols="1-md-2" gap={3}>
                  {groups.expired.map((g) => (
                    <GoalCard key={g.id} goal={g} />
                  ))}
                </Grid>
              )}
            </Section>
          )}
        </>
      )}
    </Page>
  );
}

function GoalCard({ goal }: { goal: PlanGoal }) {
  const { t } = useTranslation();
  const text = goalText(t, goal);

  const pct = progressPct(goal);
  const completed = goal.status === 'completed';
  const expired = goal.status === 'expired';
  const days = daysRemaining(goal.completes_at);
  const cta = CTA_HREF[goal.kind];

  return (
    <Card
      padding="md"
      relative
      overflow="hidden"
      tone={completed ? 'completed' : expired ? 'expired' : 'active'}
      watermarkIcon={completed ? 'Sparkles' : undefined}
    >
      <Stack direction="row" align="start" gap={3}>
        <IconBox
          icon={goal.icon}
          fallback="Target"
          tone={completed ? 'gold' : expired ? 'expired' : 'board'}
          boxSize="10"
          iconSize="lg"
          rounded="xl"
        />
        <Stack mode="block" minW0 flex1>
          <Stack direction="row" align="start" justify="between" gap={2}>
            <Heading level={3} size="sm" tone="primary" truncate>
              {text.title}
            </Heading>
            {completed && <Icon name="Check" size="md" tone="gold-600" shrink />}
          </Stack>
          <Text size="xs" tone="muted" topMargin="0.5">
            {text.description}
          </Text>
        </Stack>
      </Stack>

      <Stack mode="space" gap={1.5} topMargin="3">
        <Stack direction="row" align="baseline" justify="between" textSize="xs">
          <Text as="span" tone="muted">
            {t('plan.progress', { defaultValue: 'Progress' })}
          </Text>
          <Text as="span" mono tabular tone="secondary">
            {goal.progress} / {goal.target}
          </Text>
        </Stack>
        <ProgressBar
          value={pct}
          tone={completed ? 'gold' : expired ? 'muted' : 'board'}
          animated
        />
        <Stack direction="row" align="center" justify="between" textSize="11" tone="subtle">
          <Text as="span">
            {expired
              ? t('plan.expired', { defaultValue: 'Expired' })
              : completed
              ? t('plan.done', { defaultValue: 'Done' })
              : days <= 0
              ? t('plan.endsToday', { defaultValue: 'ends today' })
              : t('plan.daysLeft', { defaultValue: '{{n}}d left', n: days })}
          </Text>
          <Text as="span" mono tabular>
            {pct}%
          </Text>
        </Stack>
      </Stack>

      {!completed && !expired && (
        <Button
          to={cta.href}
          variant="secondary"
          fullWidth
          size="sm"
          topMargin={3}
          iconRight="ArrowRight"
        >
          {t(`plan.cta.${goal.kind}`, { defaultValue: cta.label })}
        </Button>
      )}
    </Card>
  );
}

function progressPct(g: PlanGoal): number {
  if (g.target <= 0) return 0;
  return Math.min(100, Math.round((g.progress / g.target) * 100));
}

function daysRemaining(completesAt: string): number {
  const end = new Date(completesAt).getTime();
  const now = Date.now();
  return Math.max(0, Math.ceil((end - now) / (24 * 60 * 60 * 1000)));
}

function Skeleton() {
  return (
    <Page width="5xl" gap={5} pulse>
      <SkeletonBlock height="7" width="48" />
      <SkeletonBlock height="4" width="72" />
      <Grid cols="1-md-2" gap={3}>
        {[0, 1, 2, 3].map((i) => (
          <SkeletonBlock key={i} height="32" rounded="xl" />
        ))}
      </Grid>
    </Page>
  );
}
