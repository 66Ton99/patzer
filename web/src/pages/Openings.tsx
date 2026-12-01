// Openings — explore your repertoire as a clickable, collapsible tree.
// Each node is a (san, position) pair; child counts are pruned to top 8 by
// frequency on the server. Selecting a node renders its FEN on the mini-board
// and shows the W/D/L breakdown for that line.
//
// The second tab is the opening trainer (components/OpeningTrainer.tsx): drill
// a built-in line or any line of this tree, with a daily review of your misses.

import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import ChessBoard from '../components/ChessBoard';
import BetaBadge from '../components/BetaBadge';
import OpeningTrainer, { TRAINER_QUERY_KEY, fetchTrainer } from '../components/OpeningTrainer';
import { api } from '../api';
import { useAuth } from '../state/auth';
import {
  Badge,
  BoardFrame,
  Button,
  Card,
  Grid,
  GridCell,
  Icon,
  Page,
  Section,
  SkeletonBlock,
  Stack,
  Text,
  TreeItemRow,
  type BadgeTone,
  type TextTone,
} from '../components/ui';

interface TreeNode {
  san: string;
  ply: number;
  fen: string;
  eco: string | null;
  opening_name: string | null;
  played: number;
  wins: number;
  draws: number;
  losses: number;
  avg_accuracy: number | null;
  children: TreeNode[];
}

interface TreeResponse {
  total_games: number;
  root: TreeNode;
}

const STARTING_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

export default function Openings() {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = searchParams.get('tab') === 'trainer' ? 'trainer' : 'tree';
  const startLine = searchParams.get('line');
  const { data, isLoading } = useQuery({
    queryKey: ['openings-tree'],
    queryFn: () => api.get<TreeResponse>('/api/openings/tree'),
  });
  const { data: trainer } = useQuery({ queryKey: TRAINER_QUERY_KEY, queryFn: fetchTrainer });
  const [practice, setPractice] = useState<string[] | null>(null);

  function setTab(next: 'tree' | 'trainer') {
    setSearchParams(next === 'trainer' ? { tab: 'trainer' } : {}, { replace: true });
  }

  return (
    <Page
      width="7xl"
      gap={5}
      headerRowAlways
      title={t('openings.title', { defaultValue: 'Openings' })}
      titleIcon="BookMarked"
      titleIconTone="gold-600"
      subtitle={t('openings.subtitle', { defaultValue: 'Your repertoire as a tree.' })}
      actions={
        tab === 'tree' && !!data?.total_games ? (
          <Text as="div" size="xs" tone="muted">
            {t('openings.totalGames', { defaultValue: '{{n}} games in repertoire', n: data.total_games })}
          </Text>
        ) : undefined
      }
    >
      <Stack role="tablist" direction="row" gap={1} borderBottom>
        <Button
          role="tab"
          aria-selected={tab === 'tree'}
          variant="tab"
          active={tab === 'tree'}
          icon="Compass"
          onClick={() => setTab('tree')}
        >
          {t('openings.tabs.tree')}
        </Button>
        <Button
          role="tab"
          aria-selected={tab === 'trainer'}
          variant="tab"
          active={tab === 'trainer'}
          icon="GraduationCap"
          onClick={() => setTab('trainer')}
        >
          {t('openings.tabs.trainer')}
          <BetaBadge />
          {!!trainer?.due && <Badge tone="gold-mono">{trainer.due}</Badge>}
        </Button>
      </Stack>

      {tab === 'trainer' ? (
        <OpeningTrainer
          repertoirePrefix={practice}
          onClearRepertoire={() => setPractice(null)}
          startLine={startLine}
          onStartLineUsed={() => setSearchParams({ tab: 'trainer' }, { replace: true })}
        />
      ) : isLoading ? (
        <Skeleton />
      ) : (
        <RepertoireTree
          data={data}
          onPractice={(moves) => {
            setPractice(moves);
            setTab('trainer');
          }}
          onTrainer={() => setTab('trainer')}
        />
      )}
    </Page>
  );
}

function RepertoireTree({
  data,
  onPractice,
  onTrainer,
}: {
  data: TreeResponse | undefined;
  onPractice: (moves: string[]) => void;
  onTrainer: () => void;
}) {
  const { t } = useTranslation();
  const { user } = useAuth();

  const [selectedPath, setSelectedPath] = useState<string>('');
  const [expanded, setExpanded] = useState<Set<string>>(new Set(['']));

  const root = data?.root ?? null;
  const selectedNode = useMemo(() => {
    if (!root) return null;
    return findNodeByPath(root, selectedPath);
  }, [root, selectedPath]);

  function toggle(path: string) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(path)) next.delete(path);
      else next.add(path);
      return next;
    });
  }

  function onClickNode(node: TreeNode, path: string) {
    setSelectedPath(path);
    if (node.children.length > 0) {
      setExpanded((prev) => {
        const next = new Set(prev);
        if (next.has(path)) next.delete(path);
        else next.add(path);
        return next;
      });
    }
  }

  if (!data || data.total_games === 0 || !root) {
    return (
      <Card padding="empty" centered gap={2}>
        <Icon name="Compass" size="3xl" tone="muted" />
        <Text as="div" size="base" weight="semibold">
          {t('openings.empty', { defaultValue: 'No opening data yet' })}
        </Text>
        <Text as="div" size="sm" tone="muted" maxWidth="md">
          {t('openings.emptyDesc', {
            defaultValue: 'Import or analyze a few games and your repertoire will branch out here.',
          })}
        </Text>
        <Stack direction="row" wrap justify="center" gap={2} topMargin="2">
          <Button to="/review" variant="primary" size="sm">{t('review.title')}</Button>
          <Button variant="secondary" size="sm" icon="GraduationCap" onClick={onTrainer}>
            {t('openings.emptyTrainer')}
          </Button>
        </Stack>
      </Card>
    );
  }

  return (
    <Grid cols="tree" gap={4}>
      <Section
        variant="card-kicker"
        icon="Compass"
        kickerIconTone="board"
        title={t('openings.tree', { defaultValue: 'Repertoire tree' })}
        scrollBody="70vh"
      >
        <TreeRow
          node={root}
          path=""
          depth={0}
          expanded={expanded}
          selectedPath={selectedPath}
          onToggle={toggle}
          onSelect={onClickNode}
          isRoot
        />
      </Section>

      <Stack as="aside" mode="space" gap={3}>
        <BoardFrame theme={user?.profile.board_theme}>
          <ChessBoard fen={selectedNode?.fen || STARTING_FEN} movable={false} size={undefined} />
        </BoardFrame>

        <DetailCard
          node={selectedNode}
          onPractice={() => onPractice(selectedPath ? selectedPath.split('|') : [])}
        />
      </Stack>
    </Grid>
  );
}

function TreeRow({
  node,
  path,
  depth,
  expanded,
  selectedPath,
  onToggle,
  onSelect,
  isRoot = false,
  parentOpeningName = null,
}: {
  node: TreeNode;
  path: string;
  depth: number;
  expanded: Set<string>;
  selectedPath: string;
  onToggle: (path: string) => void;
  onSelect: (n: TreeNode, path: string) => void;
  isRoot?: boolean;
  parentOpeningName?: string | null;
}) {
  const { t } = useTranslation();
  const isExpanded = expanded.has(path);
  const hasChildren = node.children.length > 0;
  const isSelected = selectedPath === path;
  const showName = !isRoot && node.opening_name && node.opening_name !== parentOpeningName;

  const total = node.played || 1;
  const score = (node.wins + 0.5 * node.draws) / total;
  const scoreBadgeTone: BadgeTone =
    score >= 0.55 ? 'score-good' : score <= 0.4 ? 'score-bad' : 'score-neutral';

  const childPlayedSum = node.children.reduce((a, c) => a + c.played, 0);
  const prunedHint = node.children.length >= 8 && childPlayedSum < node.played;

  return (
    <TreeItemRow
      depth={depth}
      selected={isSelected}
      hasChildren={hasChildren}
      expanded={isExpanded}
      onSelect={() => onSelect(node, path)}
      onToggle={() => onToggle(path)}
      rightSlot={
        <>
          <Text as="span" mono size="xs" tabular tone="muted">{node.played}g</Text>
          <Badge tone={scoreBadgeTone}>{Math.round(score * 100)}%</Badge>
        </>
      }
      subRows={node.children.map((child) => {
        const childPath = path ? `${path}|${child.san}` : child.san;
        return (
          <TreeRow
            key={childPath}
            node={child}
            path={childPath}
            depth={depth + 1}
            expanded={expanded}
            selectedPath={selectedPath}
            onToggle={onToggle}
            onSelect={onSelect}
            parentOpeningName={node.opening_name}
          />
        );
      })}
      prunedHint={
        prunedHint
          ? t('openings.moreBranches', { defaultValue: '+ more branches (rare lines hidden)' })
          : undefined
      }
    >
      {isRoot ? (
        <Text as="span" weight="semibold" tone="secondary">
          {t('openings.startPosition', { defaultValue: 'Start position' })}
        </Text>
      ) : (
        <>
          <Text as="span" mono size="13" tabular tone="secondary-bright">
            {moveNumberPrefix(node.ply)}{node.san}
          </Text>
          {node.eco && <Badge tone="eco">{node.eco}</Badge>}
          {showName && (
            <Text as="span" size="xs" tone="muted" truncate>
              {node.opening_name}
            </Text>
          )}
        </>
      )}
    </TreeItemRow>
  );
}

function DetailCard({ node, onPractice }: { node: TreeNode | null; onPractice: () => void }) {
  const { t } = useTranslation();
  if (!node) {
    return (
      <Card padding="md" emptySubtle>
        {t('openings.selectPrompt', { defaultValue: 'Click a node in the tree to inspect it.' })}
      </Card>
    );
  }
  const total = node.played || 1;
  const score = (node.wins + 0.5 * node.draws) / total;
  const scoreTone: TextTone =
    score >= 0.55 ? 'board' : score <= 0.4 ? 'mistake' : 'secondary-bright';

  const reviewHref = node.opening_name
    ? `/review?q=${encodeURIComponent(node.opening_name)}`
    : node.eco
    ? `/review?q=${encodeURIComponent(node.eco)}`
    : '/review';

  return (
    <Card padding="md" space={3}>
      <Stack mode="block">
        <Stack direction="row" align="center" gap={2}>
          {node.eco && <Badge tone="eco-md">{node.eco}</Badge>}
          <Text as="div" size="sm" weight="semibold" tone="primary" truncate>
            {node.opening_name || t('openings.unknownLine', { defaultValue: 'Untheorized line' })}
          </Text>
        </Stack>
        {node.ply > 0 && (
          <Text as="div" mono size="xs" tabular tone="muted" topMargin="1">
            {t('openings.afterMove', { defaultValue: 'after {{san}}', san: `${moveNumberPrefix(node.ply)}${node.san}` })}
          </Text>
        )}
      </Stack>

      <Grid cols={3} gap={2} textAlign="center" textSize="xs">
        <GridCell padding="stat-box" boxTone="board">
          <Text as="div" size="11" uppercase tracking="wide" tone="muted">
            {t('openings.wins', { defaultValue: 'Wins' })}
          </Text>
          <Text as="div" mono size="lg" weight="bold" tabular tone="board">{node.wins}</Text>
        </GridCell>
        <GridCell padding="stat-box" boxTone="neutral">
          <Text as="div" size="11" uppercase tracking="wide" tone="muted">
            {t('openings.draws', { defaultValue: 'Draws' })}
          </Text>
          <Text as="div" mono size="lg" weight="bold" tabular tone="secondary">{node.draws}</Text>
        </GridCell>
        <GridCell padding="stat-box" boxTone="mistake">
          <Text as="div" size="11" uppercase tracking="wide" tone="muted">
            {t('openings.losses', { defaultValue: 'Losses' })}
          </Text>
          <Text as="div" mono size="lg" weight="bold" tabular tone="mistake">{node.losses}</Text>
        </GridCell>
      </Grid>

      <Stack direction="row" align="center" justify="between" textSize="xs">
        <Text as="span" tone="muted">{t('openings.score', { defaultValue: 'Score' })}</Text>
        <Text as="span" mono tabular tone={scoreTone}>{Math.round(score * 100)}%</Text>
      </Stack>
      <Stack direction="row" align="center" justify="between" textSize="xs">
        <Text as="span" tone="muted">{t('openings.avgAccuracy', { defaultValue: 'Avg accuracy' })}</Text>
        <Text as="span" mono tabular tone="secondary-bright">
          {node.avg_accuracy != null ? `${node.avg_accuracy.toFixed(1)}%` : '—'}
        </Text>
      </Stack>
      <Stack direction="row" align="center" justify="between" textSize="xs">
        <Text as="span" tone="muted">{t('openings.played', { defaultValue: 'Played' })}</Text>
        <Text as="span" mono tabular tone="secondary-bright">{node.played}</Text>
      </Stack>

      <Button variant="primary" fullWidth size="sm" icon="GraduationCap" onClick={onPractice}>
        {t('openings.practiceLine')}
      </Button>
      <Button to={reviewHref} variant="secondary" fullWidth size="sm" icon="Target">
        {t('openings.trainCta', { defaultValue: 'Train these →' })}
      </Button>
    </Card>
  );
}

function findNodeByPath(root: TreeNode, path: string): TreeNode | null {
  if (path === '') return root;
  const sans = path.split('|');
  let cur: TreeNode | undefined = root;
  for (const san of sans) {
    if (!cur) return null;
    cur = cur.children.find((c) => c.san === san);
  }
  return cur ?? null;
}

function moveNumberPrefix(ply: number): string {
  if (ply <= 0) return '';
  const move = Math.ceil(ply / 2);
  return ply % 2 === 1 ? `${move}.` : `${move}…`;
}

function Skeleton() {
  return (
    <Grid cols="tree" gap={4} pulse>
      <SkeletonBlock height="60vh" rounded="xl" />
      <Stack mode="space" gap={3}>
        <SkeletonBlock height="square" rounded="xl" />
        <SkeletonBlock height="40" rounded="xl" />
      </Stack>
    </Grid>
  );
}
