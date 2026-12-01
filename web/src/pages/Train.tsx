// Tactic Trainer — solve puzzles extracted from your own analyzed games.
// The point: chess.com puzzles are generic. Patzer's are *yours* — every
// position is a real moment from your own play where you missed something.
// A second tab (?tab=puzzles) has general puzzles for when you've run out of
// your own, or have no analyzed games yet (components/TacticsPuzzles.tsx).

import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Chess } from 'chess.js';
import BetaBadge from '../components/BetaBadge';
import TacticsPuzzles from '../components/TacticsPuzzles';
import ChessBoard from '../components/ChessBoard';
import { api } from '../api';
import { useAuth } from '../state/auth';
import { localDay } from '../lib/openingTrainer';
import { positionAt, sanAt, type TacticsPuzzle } from '../lib/tactics';
import { soundForMove, inferMoveFlagsFromSan } from '../lib/sounds';
import { coachRequest, playedMoveArrow, type GamePuzzle as Puzzle } from '../lib/gamePuzzle';
import CoachPanel from '../components/CoachPanel';
import {
  Badge,
  BoardFrame,
  Button,
  Card,
  CardLink,
  Heading,
  Icon,
  Page,
  PlayedArrowSwatch,
  Stack,
  Text,
  type BadgeTone,
  type TextTone,
} from '../components/ui';

interface Stats {
  total: number;
  solved: number;
  failed: number;
  accuracy: number;
  due: number;
}

export default function Train() {
  const { t } = useTranslation();
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') === 'puzzles' ? 'puzzles' : 'mine';
  const setTab = (next: 'mine' | 'puzzles') =>
    setParams(next === 'puzzles' ? { tab: 'puzzles' } : {}, { replace: true });

  return (
    <Page width="5xl" gap={4}>
      <Stack role="tablist" direction="row" gap={1} borderBottom>
        <Button
          role="tab"
          aria-selected={tab === 'mine'}
          variant="tab"
          active={tab === 'mine'}
          icon="Target"
          onClick={() => setTab('mine')}
        >
          {t('train.tabs.mine')}
        </Button>
        <Button
          role="tab"
          aria-selected={tab === 'puzzles'}
          variant="tab"
          active={tab === 'puzzles'}
          icon="Zap"
          onClick={() => setTab('puzzles')}
        >
          {t('train.tabs.puzzles')}
          <BetaBadge />
        </Button>
      </Stack>
      {tab === 'puzzles' ? (
        <>
          <Stack as="header" mode="block">
            <Heading level={1} size="page" icon="Zap" iconSize="xl" iconTone="gold-600">
              {t('train.tabs.puzzles')}
            </Heading>
            <Text variant="pageSub">{t('train.puzzles.intro')}</Text>
          </Stack>
          <TacticsPuzzles
            daily={params.get('daily') === '1'}
            onLeaveDaily={() => setParams({ tab: 'puzzles' }, { replace: true })}
          />
          <Stack as="footer" mode="block" padTop="2" textAlign="center" textSize="xs" tone="subtle">
            {t('train.puzzles.credit')}{' '}
            <Button
              href="https://database.lichess.org/#puzzles"
              target="_blank"
              rel="noreferrer noopener"
              variant="link-external"
            >
              database.lichess.org
            </Button>
          </Stack>
        </>
      ) : (
        <FromYourGames onPuzzles={() => setTab('puzzles')} />
      )}
    </Page>
  );
}

function FromYourGames({ onPuzzles }: { onPuzzles: () => void }) {
  const { t } = useTranslation();
  const [run, setRun] = useState(0);

  const { data, isLoading } = useQuery({
    queryKey: ['train-next', run],
    queryFn: () => api.get<{ puzzle: Puzzle | null; due: number }>(`/api/train/next?today=${localDay()}`),
    staleTime: Infinity,
    gcTime: 0,
    refetchOnWindowFocus: false,
  });

  const { data: stats } = useQuery({
    queryKey: ['train-stats'],
    queryFn: () => api.get<Stats>(`/api/train/stats?today=${localDay()}`),
  });

  const puzzle = data?.puzzle ?? null;
  const header = (
    <Stack as="header" direction="col-sm-row" gap={3} bottomMargin="3">
      <Stack mode="block">
        <Heading level={1} size="page" icon="Target" iconSize="xl" iconTone="board">
          {t('train.title', { defaultValue: 'Tactic Trainer' })}
        </Heading>
        <Text variant="pageSub">
          {t('train.intro', { defaultValue: 'Personal puzzles drawn from your own analyzed games.' })}
        </Text>
      </Stack>
      {stats && stats.total > 0 && (
        <Stack direction="row" align="center" gap={3} textSize="xs" tone="muted">
          <Stat label={t('train.solved', { defaultValue: 'Solved' })} value={stats.solved} tone="board" />
          <Stat label={t('train.mine.dueLabel')} value={stats.due} tone={stats.due > 0 ? 'gold' : undefined} />
          <Stat label={t('train.accuracy', { defaultValue: 'Accuracy' })} value={`${stats.accuracy}%`} />
        </Stack>
      )}
    </Stack>
  );

  if (isLoading) {
    return (
      <Card padding="empty" emptyMessage>
        {t('common.loading')}
      </Card>
    );
  }

  if (!puzzle) {
    return (
      <Page width="2xl" gap={4}>
        {header}
        <Card padding="empty" centered gap={3}>
          <Icon name="Trophy" size="3xl" tone="gold" />
          <Text as="div" size="base" weight="semibold">
            {t('train.allClear', { defaultValue: "Nothing to train — you're caught up." })}
          </Text>
          <Text size="sm" tone="muted" maxWidth="md">
            {t('train.allClearDesc', {
              defaultValue:
                'Play more games and analyze them to unlock new puzzles. Every blunder you fix here is a pattern you stop repeating in real games.',
            })}
          </Text>
          <Stack direction="row" wrap justify="center" gap={2} topMargin="2">
            <Button variant="primary" size="sm" icon="Zap" onClick={onPuzzles}>
              {t('train.tabs.puzzles')}
            </Button>
            <Button to="/play" variant="secondary" size="sm">{t('home.playTitle')}</Button>
            <Button to="/review" variant="secondary" size="sm">{t('review.title')}</Button>
          </Stack>
        </Card>
      </Page>
    );
  }

  return (
    <Page width="5xl" gap={0}>
      {header}
      <OwnPuzzle key={`${puzzle.game_id}:${puzzle.ply}:${run}`} puzzle={puzzle} onNext={() => setRun((r) => r + 1)} />
    </Page>
  );
}

type Status = 'play' | 'checking' | 'wrong' | 'solved' | 'shown';

interface AttemptResult {
  counted: boolean;
  done: boolean;
  due_on: string | null;
}

function OwnPuzzle({ puzzle, onNext }: { puzzle: Puzzle; onNext: () => void }) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const qc = useQueryClient();
  const line = useMemo<TacticsPuzzle>(
    () => ({ id: '', fen: puzzle.fen, moves: puzzle.line, rating: 0, themes: [] }),
    [puzzle],
  );
  const ownMoves = Math.ceil(puzzle.line.length / 2);
  const [n, setN] = useState(0);
  const [status, setStatus] = useState<Status>('play');
  const [clean, setClean] = useState(true);
  const [hint, setHint] = useState<'none' | 'piece' | 'move'>('none');
  const [boardKey, setBoardKey] = useState(0);
  const [alt, setAlt] = useState<{ san: string; fen: string; lastMove: [string, string] } | null>(null);
  const [trying, setTrying] = useState<{ fen: string; lastMove: [string, string] } | null>(null);
  const [, setResult] = useState<AttemptResult | null>(null);

  const pos = useMemo(() => positionAt(line, n), [line, n]);
  const done = n >= puzzle.line.length;
  const yourTurn = !done && n % 2 === 0 && (status === 'play' || status === 'wrong');

  function send(solved: boolean, attempted?: string) {
    api
      .post<AttemptResult>('/api/train/attempt', {
        game_id: puzzle.game_id,
        ply: puzzle.ply,
        solved,
        attempted_uci: attempted,
        today: localDay(),
      })
      .then((r) => {
        setResult(r);
        void qc.invalidateQueries({ queryKey: ['train-stats'] });
      })
      .catch(() => {
        /* the puzzle goes on; it just isn't in the queue */
      });
  }
  function lose(attempted?: string) {
    if (!clean) return;
    setClean(false);
    send(false, attempted);
  }
  function solve() {
    setStatus('solved');
    if (clean) send(true, puzzle.line[0]);
  }

  useEffect(() => {
    if (done || status === 'solved' || status === 'checking') return;
    if (n % 2 === 0 && status !== 'shown') return;
    const id = window.setTimeout(
      () => {
        soundForMove(inferMoveFlagsFromSan(sanAt(line, n)));
        setN(n + 1);
      },
      status === 'shown' ? 700 : 450,
    );
    return () => window.clearTimeout(id);
  }, [n, done, status, line]);

  function isLineMove(uci: string): boolean {
    const want = puzzle.line[n];
    if (!want) return false;
    if (uci === want) return true;
    if (want.length === 5 && want.endsWith('q') && uci === want.slice(0, 4)) return true;
    const chess = new Chess(pos.fen);
    try {
      chess.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci.slice(4, 5) || undefined });
    } catch {
      return false;
    }
    return chess.isCheckmate();
  }

  function wrong(uci: string) {
    setTrying(null);
    setBoardKey((k) => k + 1);
    setStatus('wrong');
    lose(n === 0 ? uci : undefined);
  }

  function onMove(uci: string) {
    if (!yourTurn) {
      setBoardKey((k) => k + 1);
      return;
    }
    if (isLineMove(uci)) {
      soundForMove(inferMoveFlagsFromSan(sanAt(line, n)));
      setHint('none');
      if (n + 1 >= puzzle.line.length) {
        setN(puzzle.line.length);
        solve();
      } else {
        setStatus('play');
        setN(n + 1);
      }
      return;
    }
    if (n === 0 && uci === puzzle.played_uci) {
      wrong(uci);
      return;
    }
    const chess = new Chess(pos.fen);
    let m;
    try {
      m = chess.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci.slice(4, 5) || undefined });
    } catch {
      wrong(uci);
      return;
    }
    const tried = { san: m.san, fen: chess.fen(), lastMove: [m.from, m.to] as [string, string] };
    setTrying(tried);
    setStatus('checking');
    api
      .post<{ ok: boolean }>('/api/train/check', { game_id: puzzle.game_id, ply: puzzle.ply, step: n, uci })
      .then((r) => {
        if (!r.ok) {
          wrong(uci);
          return;
        }
        soundForMove(inferMoveFlagsFromSan(tried.san));
        setTrying(null);
        setAlt(tried);
        setHint('none');
        solve();
      })
      .catch(() => wrong(uci));
  }

  function showHint() {
    lose();
    setHint(hint === 'none' ? 'piece' : 'move');
  }

  function showSolution() {
    lose();
    setHint('none');
    setStatus('shown');
  }

  const finished = status === 'solved' || (status === 'shown' && done);
  const shown = alt ?? trying;
  const played = playedMoveArrow(puzzle, n === 0 && !shown);

  const arrows = useMemo(() => {
    const own = played ? [played] : [];
    if (!yourTurn || hint === 'none') return own;
    const uci = puzzle.line[n]!;
    return [
      ...own,
      hint === 'piece'
        ? { orig: uci.slice(0, 2), brush: 'paleBlue' }
        : { orig: uci.slice(0, 2), dest: uci.slice(2, 4), brush: 'paleBlue' },
    ];
  }, [played, yourTurn, hint, puzzle, n]);

  const { data: coach } = useQuery({
    queryKey: ['coach-status'],
    queryFn: () => api.get<{ configured: boolean }>('/api/coach/status'),
    staleTime: 5 * 60_000,
  });
  const boardFen = shown?.fen ?? pos.fen;
  const lastMove = shown?.lastMove ?? pos.lastMove;

  return (
    <Stack direction="col-lg-row" gap={4}>
      <BoardFrame
        variant="train"
        theme={user?.profile.board_theme}
        headerLeft={
          <Text as="span" weight="medium" tone="secondary">
            {puzzle.side_to_move === 'white'
              ? t('train.whiteToMove', { defaultValue: 'White to move' })
              : t('train.blackToMove', { defaultValue: 'Black to move' })}
          </Text>
        }
        headerRight={
          <Text as="span" mono size="xs" tabular tone="muted">
            {t('train.fromYourGame', {
              defaultValue: 'From your game · {{w}} vs {{b}}',
              w: puzzle.white,
              b: puzzle.black,
            })}
          </Text>
        }
      >
        <ChessBoard
          fen={boardFen}
          orientation={puzzle.side_to_move}
          turnColor={pos.turn}
          movable={yourTurn}
          onMove={onMove}
          lastMove={lastMove as never}
          arrows={arrows as never}
          resetKey={boardKey}
        />
      </BoardFrame>

      <Stack as="aside" mode="space" gap={3} asideWidth="340">
        <Card padding="md">
          <Stack direction="row" align="center" justify="between" gap={2}>
            <Text as="div" size="11" uppercase tracking="wider" tone="muted">
              {t('train.taskTitle', { defaultValue: 'Find the move you missed' })}
            </Text>
            {puzzle.review && (
              <Badge tone="gold" icon="Repeat">
                {t('train.mine.review')}
              </Badge>
            )}
          </Stack>
          <Text as="div" size="sm" tone="secondary" topMargin="1">
            {t('train.taskBody', {
              defaultValue: 'In the actual game you played {{played}}. Find a stronger move.',
              played: puzzle.played_san,
            })}
            {ownMoves > 1 && <> {t('train.mine.moves', { count: ownMoves })}</>}
          </Text>
          <Stack direction="row" align="center" gap={2} topMargin="2" textSize="xs" tone="muted">
            <PlayedArrowSwatch />
            {t('train.mine.playedArrow', { played: puzzle.played_san })}
          </Stack>
          <Stack direction="row" wrap align="center" gap={2} topMargin="3" textSize="xs" tone="muted">
            <Badge tone={tagTone(puzzle.classification)}>{puzzle.classification}</Badge>
            {puzzle.centipawn_loss > 0 && (
              <Text as="span">−{(puzzle.centipawn_loss / 100).toFixed(1)} pawn equivalent</Text>
            )}
          </Stack>
        </Card>

        <Card
          padding="md"
          tone={status === 'wrong' ? 'wrong' : finished && status === 'solved' ? 'solved' : 'default'}
        >
          {status === 'play' && (
            <Text as="div" size="sm" weight="semibold" tone="primary">
              {n === 0 ? t('train.mine.yourMove') : t('train.mine.goOn')}
            </Text>
          )}
          {status === 'checking' && (
            <Stack direction="row" align="center" gap={2} textSize="sm" tone="secondary">
              <Icon name="Loader2" size="md" spin tone="muted" />
              {t('train.mine.checking')}
            </Stack>
          )}
          {status === 'wrong' && (
            <Stack direction="row" align="start" gap={2} textSize="sm" tone="secondary">
              <Icon name="X" size="md" offsetTop="0.5" shrink tone="move-mistake" />
              <Text as="span">{t('train.puzzles.wrong')}</Text>
            </Stack>
          )}
          {status === 'solved' && (
            <Stack mode="space" gap={1}>
              <Stack direction="row" align="start" gap={2} textSize="sm" weight="semibold">
                <Icon name="Check" size="md" offsetTop="0.5" shrink tone="board" />
                {alt
                  ? t('train.mine.alsoGood', { best: puzzle.line_san[n] ?? puzzle.best_san })
                  : t('train.correct', { defaultValue: 'Correct!' })}
              </Stack>
              {clean && puzzle.review && (
                <Text as="div" size="xs" tone="muted">{t('train.mine.learned')}</Text>
              )}
            </Stack>
          )}
          {status === 'shown' && (
            <Stack direction="row" align="start" gap={2} textSize="sm" tone="secondary">
              <Icon name="Eye" size="md" offsetTop="0.5" shrink tone="gold-600" />
              {done ? t('train.puzzles.shownDone') : t('train.puzzles.showing')}
            </Stack>
          )}
          {!clean && (finished || status === 'wrong') && (
            <Text as="div" size="xs" tone="muted" topMargin="1">{t('train.mine.comesBack')}</Text>
          )}

          {finished && (
            <Text as="div" size="xs" tone="muted" topMargin="2">
              {t('train.mine.solution')} <Text as="span" mono>{puzzle.line_san.join(' ')}</Text>
            </Text>
          )}

          {!finished && status !== 'shown' && status !== 'checking' && (
            <Stack direction="row" gap={2} topMargin="3">
              <Button variant="secondary" flex={1} size="sm" icon="Lightbulb" disabled={hint === 'move'} onClick={showHint}>
                {hint === 'none' ? t('train.puzzles.hint') : t('train.puzzles.hintMove')}
              </Button>
              <Button variant="secondary" flex={1} size="sm" icon="Eye" onClick={showSolution}>
                {t('train.puzzles.solution')}
              </Button>
            </Stack>
          )}
          {(finished || status === 'shown') && (
            <Stack direction="row" gap={2} topMargin="3">
              {status === 'shown' && done && (
                <Button
                  variant="secondary"
                  flex={1}
                  size="sm"
                  icon="RotateCcw"
                  onClick={() => {
                    setN(0);
                    setStatus('play');
                    setBoardKey((k) => k + 1);
                  }}
                >
                  {t('train.puzzles.tryIt')}
                </Button>
              )}
              <Button
                variant="primary"
                flex={1}
                size="sm"
                iconRight="ArrowRight"
                disabled={!done && !alt}
                onClick={onNext}
              >
                {t('train.nextPuzzle', { defaultValue: 'Next puzzle' })}
              </Button>
            </Stack>
          )}
        </Card>

        {finished && (
          <Card padding="md">
            <Text as="div" size="11" weight="semibold" uppercase tracking="wide" tone="muted" bottomMargin="1">
              {t('train.mine.coachTitle', { best: puzzle.best_san, played: puzzle.played_san })}
            </Text>
            <CoachPanel
              systemConfigured={coach?.configured ?? false}
              request={() => coachRequest(puzzle)}
              autoPlay
              triggerKey={`${puzzle.game_id}:${puzzle.ply}`}
              compact
            />
          </Card>
        )}

        <CardLink to={`/review/${puzzle.game_id}?ply=${puzzle.ply}`} variant="compact">
          <Icon name="BookOpen" size="md" tone="muted" />
          <Text as="span" tone="chesscom-600">
            {t('train.openInReview', { defaultValue: 'Open this position in the full review' })}
          </Text>
        </CardLink>
      </Stack>
    </Stack>
  );
}

function Stat({ label, value, tone }: { label: string; value: string | number; tone?: TextTone }) {
  return (
    <Stack align="end" leading="tight">
      <Text as="span" size="2xs" uppercase tracking="wide" tone="subtle">{label}</Text>
      <Text as="span" mono tabular size="sm" weight="semibold" tone={tone ?? 'secondary'}>
        {value}
      </Text>
    </Stack>
  );
}

function tagTone(c: string): BadgeTone {
  if (c === 'blunder') return 'blunder';
  if (c === 'mistake') return 'gold';
  if (c === 'miss') return 'miss';
  return 'neutral-tag';
}
