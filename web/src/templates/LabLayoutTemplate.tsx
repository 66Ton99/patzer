import { useTranslation } from 'react-i18next';
import ChessBoard from '../components/ChessBoard';
import ThreatPanel from '../components/ThreatPanel';
import ExplorerPanel from '../components/ExplorerPanel';
import { playFromUrl } from '../lib/fromPosition';
import {
  BoardFrame,
  Button,
  Card,
  Field,
  Grid,
  Heading,
  Icon,
  LabEngineLineRow,
  LabHistoryCard,
  Page,
  RangeSlider,
  Stack,
  Text,
} from '../components/ui';

export interface AnalyzeLine {
  uci: string;
  san: string;
  pv_san: string[];
  cp: number | null;
  mate: number | null;
  multipv: number;
}

export interface AnalyzeResponse {
  fen: string;
  depth: number;
  lines: AnalyzeLine[];
}

export interface HistoryEntry {
  fen: string;
  san: string;
  uci: string;
}

export interface LabLayoutTemplateProps {
  boardTheme?: string;
  fen: string;
  orientation: 'white' | 'black';
  turn: 'white' | 'black';
  tick: number;
  onMove: (uci: string) => void;
  arrows: { orig: string; dest: string; brush: 'paleBlue' }[];
  fenInput: string;
  setFenInput: (v: string) => void;
  setFromFen: () => void;
  fenError: string | null;
  resetBoard: () => void;
  flip: () => void;
  playFrom?: { fen: string; moves: string[] };
  analyzeIsPending: boolean;
  analyzeIsError: boolean;
  onAnalyze: () => void;
  depth: number;
  setDepth: (d: number) => void;
  lines: number;
  setLines: (l: number) => void;
  result?: AnalyzeResponse | null;
  playLineMove: (uci: string) => void;
  topLineCpWhite: number;
  history: HistoryEntry[];
  historyIndex: number;
  gotoPly: (ply: number) => void;
}

function formatEval(cp: number | null, mate: number | null): string {
  if (mate != null) return mate > 0 ? `#${mate}` : `#${mate}`;
  if (cp == null) return '—';
  const pawns = cp / 100;
  const sign = pawns > 0 ? '+' : pawns < 0 ? '' : '';
  return `${sign}${pawns.toFixed(2)}`;
}

function evalToneOf(line: AnalyzeLine): 'board' | 'mistake' | 'neutral' {
  if (line.mate != null) return line.mate > 0 ? 'board' : 'mistake';
  if ((line.cp ?? 0) >= 30) return 'board';
  if ((line.cp ?? 0) <= -30) return 'mistake';
  return 'neutral';
}

export function LabLayoutTemplate({
  boardTheme,
  fen,
  orientation,
  turn,
  tick,
  onMove,
  arrows,
  fenInput,
  setFenInput,
  setFromFen,
  fenError,
  resetBoard,
  flip,
  playFrom,
  analyzeIsPending,
  analyzeIsError,
  onAnalyze,
  depth,
  setDepth,
  lines,
  setLines,
  result,
  playLineMove,
  topLineCpWhite,
  history,
  historyIndex,
  gotoPly,
}: LabLayoutTemplateProps) {
  const { t } = useTranslation();

  return (
    <Page
      width="7xl"
      gap={5}
      title={t('lab.title', { defaultValue: 'Lab' })}
      titleIcon="Microscope"
      titleIconTone="board"
      subtitle={t('lab.subtitle', { defaultValue: 'A sandbox board with Stockfish on tap.' })}
      actions={
        <Text as="div" size="xs" tone="muted">
          {turn === 'white'
            ? t('lab.whiteToMove', { defaultValue: 'White to move' })
            : t('lab.blackToMove', { defaultValue: 'Black to move' })}
        </Text>
      }
    >
      <Grid cols="tree" gap={4}>
        <Stack as="section" mode="space" gap={3}>
          <BoardFrame variant="lab" theme={boardTheme ?? 'green'}>
            <ChessBoard
              key={tick === 0 ? 'init' : 'live'}
              fen={fen}
              orientation={orientation}
              turnColor={turn}
              movable
              onMove={onMove}
              arrows={arrows as never}
              resetKey={tick}
            />
          </BoardFrame>

          <Card padding="sm" space={2}>
            <Stack direction="row" align="center" gap={2}>
              <Field
                value={fenInput}
                onChange={(e) => setFenInput(e.target.value)}
                placeholder={t('lab.fenPlaceholder', { defaultValue: 'Paste a FEN…' })}
                flex1
                mono
                size="xs"
                spellCheck={false}
              />
              <Button variant="secondary" size="sm" onClick={setFromFen}>
                {t('lab.setFen', { defaultValue: 'Set' })}
              </Button>
            </Stack>
            {fenError && (
              <Text as="div" size="xs" tone="mistake">
                {fenError}
              </Text>
            )}
            <Stack direction="row" wrap align="center" gap={2}>
              <Button variant="ghost" size="sm" icon="RotateCcw" onClick={resetBoard}>
                {t('lab.reset', { defaultValue: 'Reset to start' })}
              </Button>
              <Button variant="ghost" size="sm" icon="FlipVertical2" onClick={flip}>
                {t('lab.flip', { defaultValue: 'Flip board' })}
              </Button>
              <Text as="div" leftMargin="auto" mono size="11" tabular tone="subtle">
                {fen}
              </Text>
            </Stack>
            {playFrom ? (
              <Button to={playFromUrl(playFrom, orientation)} variant="secondary" fullWidth size="sm" icon="Swords">
                {' '}
                {t('lab.playFromHere')}
              </Button>
            ) : (
              turn === 'black' && (
                <Text as="div" size="xs" tone="muted">
                  {t('lab.playFromHint')}
                </Text>
              )
            )}
          </Card>
        </Stack>

        <Stack as="aside" mode="space" gap={3}>
          <Card padding="md">
            <Stack direction="row" align="center" justify="between" gap={2} bottomMargin="3">
              <Heading level={2} size="xs" uppercase tracking="wider" tone="muted">
                {t('lab.engine', { defaultValue: 'Engine analysis' })}
              </Heading>
              <Button
                variant="primary"
                size="sm"
                icon={analyzeIsPending ? 'Loader2' : 'Wand2'}
                iconSpin={analyzeIsPending}
                disabled={analyzeIsPending}
                onClick={onAnalyze}
              >
                {analyzeIsPending
                  ? t('lab.analyzing', { defaultValue: 'Analyzing…' })
                  : t('lab.analyze', { defaultValue: 'Analyze' })}
              </Button>
            </Stack>

            <Stack mode="space" gap={3}>
              <RangeSlider
                variant="lab"
                label={t('lab.depth', { defaultValue: 'Depth' })}
                value={depth}
                min={8}
                max={22}
                onChange={setDepth}
              />
              <RangeSlider
                variant="lab"
                label={t('lab.lines', { defaultValue: 'Lines' })}
                value={lines}
                min={1}
                max={5}
                onChange={setLines}
              />
            </Stack>
          </Card>

          {analyzeIsPending ? (
            <Card padding="md" gap={2} inlineMessage>
              <Icon name="Loader2" size="md" spin />
              {t('lab.crunching', { defaultValue: 'Crunching positions…' })}
            </Card>
          ) : result && result.lines.length > 0 ? (
            <Card divide="chesscom">
              {result.lines.map((line, i) => {
                const tail = line.pv_san.slice(1);
                return (
                  <LabEngineLineRow
                    key={i}
                    rank={i + 1}
                    evalLabel={formatEval(line.cp, line.mate)}
                    evalTone={evalToneOf(line)}
                    san={line.san}
                    uci={line.uci}
                    tailText={tail.length > 0 ? tail.join(' ') : undefined}
                    onPlay={() => playLineMove(line.uci)}
                  />
                );
              })}
              <Text as="div" pad="px-3-py-1.5" align="right" size="11" tone="subtle">
                {t('lab.depthLabel', { defaultValue: 'depth' })} {result.depth}
              </Text>
            </Card>
          ) : analyzeIsError ? (
            <Card padding="md" mistakeMessage>
              {t('lab.analyzeError', { defaultValue: 'Analysis failed. Is Stockfish configured?' })}
            </Card>
          ) : (
            <Card padding="md" emptyMessage>
              {t('lab.idlePrompt', { defaultValue: 'Click Analyze to see what Stockfish thinks.' })}
            </Card>
          )}

          <ThreatPanel fen={fen} currentCpWhite={topLineCpWhite} />

          <ExplorerPanel fen={fen} />

          {history.length > 0 && (
            <LabHistoryCard
              title={t('lab.moves', { defaultValue: 'Moves' })}
              count={history.length}
              startLabel={t('lab.startPos', { defaultValue: 'Start' })}
              activeIndex={historyIndex}
              items={history.map((h, i) => {
                const ply = i + 1;
                const moveNum = Math.ceil(ply / 2);
                const label = ply % 2 === 1 ? `${moveNum}. ${h.san}` : `${moveNum}… ${h.san}`;
                return { ply, label };
              })}
              onSelectPly={gotoPly}
            />
          )}
        </Stack>
      </Grid>
    </Page>
  );
}
