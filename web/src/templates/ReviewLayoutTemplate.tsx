import type React from 'react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { AnalysisResult, AnalyzedMove } from '../types';
import type { EngineLine } from '../pages/GameAnalyzer';
import ChessBoard from '../components/ChessBoard';
import ClassificationBadge from '../components/ClassificationBadge';
import EvalBar from '../components/EvalBar';
import EvalGraph from '../components/EvalGraph';
import GameReportCard, { type MovePick } from '../components/GameReportCard';
import GameReportPanel, { type GameReviewProse } from '../components/GameReportPanel';
import KeyMomentsList from '../components/KeyMomentsList';
import MoveExplanation from '../components/MoveExplanation';
import MoveList from '../components/MoveList';
import ThreatPanel from '../components/ThreatPanel';
import ExplorerPanel from '../components/ExplorerPanel';
import OpeningBanner from '../components/OpeningBanner';
import {
  AnalysisProgressBlock,
  BoardFrame,
  Button,
  Card,
  Field,
  RangeSlider,
  ReviewBoardRow,
  ReviewEvalStrip,
  ReviewExportCard,
  ReviewLinesCard,
  ReviewMetaToolbarCard,
  ReviewPlayerHeader,
  ReviewSkeleton,
  ReviewStepControls,
  ReviewTabsCard,
  ReviewTopBar,
  ReviewWorkspace,
  Stack,
  Text,
} from '../components/ui';

export interface Position {
  fen: string;
  san?: string;
  from?: string;
  to?: string;
  uci?: string;
}

export interface AnalysisProgress {
  done: number;
  total: number;
  percent: number;
}

export type { MovePick };

export interface ReviewBoardProps {
  userTheme?: string;
  orientation: 'white' | 'black';
  onFlip: () => void;
  positions: Position[];
  pos?: Position;
  ply: number;
  setPly: (p: number | ((prev: number) => number)) => void;
  currentFen: string;
  arrow: unknown[];
  move?: AnalyzedMove;
  currentEvalCp: number;
}

export interface ReviewAnalysisProps {
  analysis: AnalysisResult | null;
  analyzing: boolean;
  analyzeProgress: AnalysisProgress | null;
  analyzingLabel: string;
  onAnalyze: (depth: number, force?: boolean) => void;
  requestedDepth: number;
  setRequestedDepth: (d: number) => void;
  showDepthControl: boolean;
  setShowDepthControl: React.Dispatch<React.SetStateAction<boolean>>;
}

export interface ReviewKeyMomentsProps {
  onPick: (p: MovePick) => void;
  pick: MovePick | null;
  setPick: (p: MovePick | null) => void;
  stepPick: (dir: 1 | -1) => void;
  pickIndex: number;
  pickedPlies: number[];
  pickedSet: Set<number> | null;
}

export interface ReviewEngineLinesProps {
  linesEnabled: boolean;
  setLinesEnabled: React.Dispatch<React.SetStateAction<boolean>>;
  lines: EngineLine[];
  linesLoading: boolean;
  linesError: boolean;
  setLinesHover: (l: EngineLine | null) => void;
  setExplorerHover: (uci: string | null) => void;
}

export interface ReviewToolbarProps {
  linkCopied: boolean;
  onShare: () => void;
  isStarred: boolean;
  onToggleBookmark: () => void;
  showNotes: boolean;
  setShowNotes: React.Dispatch<React.SetStateAction<boolean>>;
  notesDraft: string;
  setNotesDraft: (s: string) => void;
  onSaveNotes: () => void;
  notesSavedAt: number | null;
  notesOriginal: string;
}

export interface ReviewCoachProps {
  coachConfigured: boolean;
  coachReq: (() => { url: string; body: Record<string, unknown> }) | null;
  reviewProse: GameReviewProse | null;
  setReviewProse: React.Dispatch<React.SetStateAction<GameReviewProse | null>>;
}

export interface ReviewLayoutTemplateProps {
  gameId: number;
  game: {
    white: string;
    black: string;
    result: string;
    start_fen?: string | null;
    user_color?: 'white' | 'black' | null;
    pgn: string;
    bookmarked?: number | boolean | null;
    notes?: string | null;
  };
  userColor?: 'white' | 'black' | null;
  eco: string | null;
  openingName: string | null;
  playOn?: string | null;
  tab: 'moves' | 'report' | 'moments';
  setTab: (t: 'moves' | 'report' | 'moments') => void;
  tabsRef: React.Ref<HTMLDivElement>;
  board: ReviewBoardProps;
  analysisState: ReviewAnalysisProps;
  keyMoments: ReviewKeyMomentsProps;
  engineLines: ReviewEngineLinesProps;
  toolbar: ReviewToolbarProps;
  coach: ReviewCoachProps;
}

export function ReviewSkeletonTemplate() {
  return <ReviewSkeleton />;
}

export function ReviewLayoutTemplate({
  gameId,
  game,
  userColor,
  eco,
  openingName,
  playOn,
  tab,
  setTab,
  tabsRef,
  board,
  analysisState,
  keyMoments,
  engineLines,
  toolbar,
  coach,
}: ReviewLayoutTemplateProps) {
  const {
    userTheme,
    orientation,
    onFlip,
    positions,
    pos,
    ply,
    setPly,
    currentFen,
    arrow,
    move,
    currentEvalCp,
  } = board;
  const {
    analysis,
    analyzing,
    analyzeProgress,
    analyzingLabel,
    onAnalyze,
    requestedDepth,
    setRequestedDepth,
    showDepthControl,
    setShowDepthControl,
  } = analysisState;
  const { onPick, pick, setPick, stepPick, pickIndex, pickedPlies, pickedSet } = keyMoments;
  const {
    linesEnabled,
    setLinesEnabled,
    lines,
    linesLoading,
    linesError,
    setLinesHover,
    setExplorerHover,
  } = engineLines;
  const { coachConfigured, coachReq, reviewProse, setReviewProse } = coach;

  const { t } = useTranslation();

  const playedUci = positions[ply + 1]
    ? (positions[ply + 1]!.from ?? '') + (positions[ply + 1]!.to ?? '')
    : null;

  return (
    <ReviewWorkspace
      topBar={
        <ReviewTopBar
          backLabel={t('common.back')}
          white={game.white}
          black={game.black}
          result={game.result}
          fromPositionLabel={game.start_fen ? t('review.fromPosition') : null}
        />
      }
      boardColumn={
        <>
          <ReviewPlayerHeader
            name={orientation === 'white' ? game.black : game.white}
            accuracy={orientation === 'white' ? analysis?.accuracy_black : analysis?.accuracy_white}
            elo={orientation === 'white' ? analysis?.estimated_elo_black : analysis?.estimated_elo_white}
            side={orientation === 'white' ? 'black' : 'white'}
            fen={pos?.fen ?? ''}
          />
          <ReviewBoardRow>
            <EvalBar cp={currentEvalCp} orientation={orientation} />
            <BoardFrame variant="review" theme={userTheme ?? 'green'}>
              <ChessBoard
                fen={pos?.fen ?? 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'}
                orientation={orientation}
                lastMove={pos?.from && pos?.to ? [pos.from as never, pos.to as never] : undefined}
                arrows={arrow as never[]}
              />
              {move && pos?.to && (
                <ClassificationBadge
                  classification={move.classification}
                  square={pos.to}
                  orientation={orientation}
                />
              )}
            </BoardFrame>
          </ReviewBoardRow>
          <ReviewPlayerHeader
            name={orientation === 'white' ? game.white : game.black}
            accuracy={orientation === 'white' ? analysis?.accuracy_white : analysis?.accuracy_black}
            elo={orientation === 'white' ? analysis?.estimated_elo_white : analysis?.estimated_elo_black}
            side={orientation}
            fen={pos?.fen ?? ''}
            highlighted
          />
          <ReviewEvalStrip
            moveLabel={
              move ? (
                <>
                  {ply % 2 === 1 ? t('review.sideShort.white') : t('review.sideShort.black')}: {move.san}
                </>
              ) : undefined
            }
            bestHint={
              move && move.best_move_san && move.best_move_san !== move.san
                ? t('review.best', { san: move.best_move_san })
                : null
            }
            startingLabel={t('review.startingPosition')}
            evalText={fmtCp(currentEvalCp)}
          />
          <ReviewStepControls
            ply={ply}
            maxPly={positions.length - 1}
            firstTitle={t('review.first')}
            prevTitle={t('review.prev')}
            nextTitle={t('review.next')}
            lastTitle={t('review.last')}
            onFirst={() => setPly(0)}
            onPrev={() => setPly((p) => Math.max(0, p - 1))}
            onNext={() => setPly((p) => Math.min(positions.length - 1, p + 1))}
            onLast={() => setPly(positions.length - 1)}
          />
        </>
      }
      rightRail={
        <>
          {!analysis && (
            <Stack mode="space" gap={2}>
              <Button
                variant="primary"
                fullWidth
                icon="Sparkles"
                disabled={analyzing}
                onClick={() => onAnalyze(requestedDepth, false)}
              >
                {analyzing
                  ? analyzingLabel
                  : t('review.runEngine', { defaultValue: 'Run engine analysis' })}
              </Button>
              {analyzing && analyzeProgress && <AnalysisProgressBar progress={analyzeProgress} />}
            </Stack>
          )}

          {analysis && (
            <>
              <OpeningBanner eco={eco} name={openingName} prose={reviewProse?.opening?.prose} />

              <Card padding="xs-2">
                <EvalGraph
                  evals={analysis.moves.map((m) => ({ ply: m.ply, cp: m.eval_after_cp }))}
                  current={ply}
                  onClick={(p) => setPly(p)}
                  markers={analysis.moves
                    .filter((m) =>
                      ['blunder', 'mistake', 'inaccuracy', 'miss', 'brilliant', 'great'].includes(
                        m.classification,
                      ),
                    )
                    .map((m) => ({ ply: m.ply, classification: m.classification }))}
                />
              </Card>

              <GameReportCard
                whiteName={game.white}
                blackName={game.black}
                accuracyW={analysis.accuracy_white}
                accuracyB={analysis.accuracy_black}
                eloW={analysis.estimated_elo_white}
                eloB={analysis.estimated_elo_black}
                perfW={analysis.performance_white}
                perfB={analysis.performance_black}
                moves={analysis.moves}
                phaseSplit={analysis.phase_split}
                userColor={userColor}
                onPick={onPick}
                picked={pick}
              />

              {showDepthControl && (
                <Card padding="md">
                  <RangeSlider
                    variant="review"
                    label={t('review.depth')}
                    value={requestedDepth}
                    min={8}
                    max={22}
                    step={1}
                    ticks={[t('review.depthFast'), t('review.depthQuality'), t('review.depthDeep')]}
                    onChange={setRequestedDepth}
                  />
                  <Button
                    variant="primary"
                    topMargin={3}
                    fullWidth
                    size="sm"
                    icon="Sparkles"
                    disabled={analyzing}
                    onClick={() => onAnalyze(requestedDepth, true)}
                  >
                    {analyzing ? analyzingLabel : `${t('review.reanalyze')} (depth ${requestedDepth})`}
                  </Button>
                  {analyzing && analyzeProgress && (
                    <AnalysisProgressBar progress={analyzeProgress} topMargin={2} />
                  )}
                </Card>
              )}

              <ReviewTabsCard
                tabsRef={tabsRef}
                activeTab={tab}
                tabs={[
                  { value: 'moves', icon: 'ListOrdered', label: t('review.moves', { defaultValue: 'Moves' }) },
                  { value: 'report', icon: 'FileText', label: t('review.gameReport', { defaultValue: 'AI report' }) },
                  { value: 'moments', icon: 'Sparkles', label: t('review.keyMoments', { defaultValue: 'Key moments' }) },
                ]}
                onSelectTab={setTab}
                depthTitle={t('review.depth')}
                onToggleDepth={() => setShowDepthControl((s) => !s)}
                pickBanner={
                  tab === 'moves' && pick
                    ? {
                        classificationLabel: t(`classification.${pick.classification}`),
                        sideLabel:
                          pick.side === 'both'
                            ? t('review.pickBoth', { defaultValue: 'both sides' })
                            : t(`review.${pick.side}`),
                        indexText: (
                          <>
                            {pickIndex >= 0 ? pickIndex + 1 : '–'}/{pickedPlies.length}
                          </>
                        ),
                        prevTitle: t('review.prev'),
                        nextTitle: t('review.next'),
                        closeTitle: t('common.close', { defaultValue: 'Close' }),
                        onPrev: () => stepPick(-1),
                        onNext: () => stepPick(1),
                        onClear: () => setPick(null),
                      }
                    : null
                }
              >
                {tab === 'moves' && move && (
                  <MoveExplanation
                    move={move}
                    userColor={game.user_color ?? null}
                    coachConfigured={coachConfigured}
                    coachRequest={coachReq}
                    playFrom={playOn ?? undefined}
                  />
                )}
                {tab === 'moves' && (
                  <MoveList
                    moves={analysis.moves.map((m) => ({
                      ply: m.ply,
                      san: m.san,
                      classification: m.classification,
                    }))}
                    current={ply}
                    onSelect={setPly}
                    phaseSplit={analysis.phase_split}
                    highlight={pickedSet}
                    maxHeight={typeof window !== 'undefined' && window.innerWidth < 768 ? 320 : 460}
                  />
                )}
                {tab === 'report' && (
                  <GameReportPanel
                    gameId={gameId}
                    initial={reviewProse}
                    onMomentJump={setPly}
                    onGenerated={setReviewProse}
                    userColor={game.user_color ?? null}
                  />
                )}
                {tab === 'moments' && (
                  <KeyMomentsList
                    items={analysis.key_moments.map((m) => {
                      const proseHit = reviewProse?.key_moments.find((p) => p.ply === m.ply);
                      return {
                        ply: m.ply,
                        side: m.side,
                        san: m.san,
                        classification: m.classification,
                        cp_loss: m.cp_loss,
                        win_pct_delta: m.win_pct_delta,
                        best_san: m.best_san,
                        title: proseHit?.title,
                        prose: proseHit?.prose,
                        mine: game.user_color ? m.side === game.user_color : undefined,
                      };
                    })}
                    current={ply}
                    onSelect={setPly}
                  />
                )}
              </ReviewTabsCard>

              <ReviewLinesCard
                title={t('review.lines', { defaultValue: 'Engine lines' })}
                enabled={linesEnabled}
                toggleLabel={
                  linesEnabled
                    ? t('review.linesHide', { defaultValue: 'Hide' })
                    : t('review.linesShow', { defaultValue: 'Show top engine lines' })
                }
                onToggle={() => setLinesEnabled((s) => !s)}
                loading={linesLoading}
                error={linesError}
                fetchingLabel={t('review.linesFetching', { defaultValue: 'fetching…' })}
                refreshingLabel={t('review.linesRefreshing', { defaultValue: 'refreshing…' })}
                playedLabel={t('review.linesPlayed', { defaultValue: 'played' })}
                items={lines.map((l) => {
                  const isPlayed =
                    playedUci != null && playedUci.length >= 4 && l.uci.slice(0, 4) === playedUci.slice(0, 4);
                  return {
                    multipv: l.multipv,
                    evalLabel:
                      l.mate != null ? (l.mate > 0 ? `#${l.mate}` : `-#${Math.abs(l.mate)}`) : fmtCp(l.cp),
                    san: l.san,
                    pv: l.pv_san.slice(0, 6).join(' '),
                    isPlayed,
                    onSelect: () => {
                      if (isPlayed) setPly((p) => Math.min(positions.length - 1, p + 1));
                    },
                    onMouseEnter: () => setLinesHover(l),
                    onMouseLeave: () => setLinesHover(null),
                  };
                })}
              />

              <ThreatPanel fen={currentFen} currentCpWhite={currentEvalCp} />

              <ExplorerPanel fen={currentFen} onPreview={setExplorerHover} />

              <GameMetaToolbar toolbar={toolbar} onFlip={onFlip} />

              <ExportRow
                pgn={game.pgn}
                fen={pos?.fen ?? ''}
                fileBase={`${(game.white || 'white').replace(/[^A-Za-z0-9]+/g, '_')}_vs_${(
                  game.black || 'black'
                ).replace(/[^A-Za-z0-9]+/g, '_')}`}
              />
            </>
          )}
        </>
      }
    />
  );
}

function GameMetaToolbar({
  toolbar,
  onFlip,
}: {
  toolbar: ReviewToolbarProps;
  onFlip: () => void;
}) {
  const { t } = useTranslation();
  const {
    linkCopied,
    onShare,
    isStarred,
    onToggleBookmark,
    showNotes,
    setShowNotes,
    notesDraft,
    setNotesDraft,
    onSaveNotes,
    notesSavedAt,
    notesOriginal,
  } = toolbar;

  return (
    <ReviewMetaToolbarCard
      isStarred={isStarred}
      starTitle={t('shortcuts.bookmark', { defaultValue: 'Toggle bookmark' })}
      starLabel={
        isStarred
          ? t('review.starred', { defaultValue: 'Starred' })
          : t('review.star', { defaultValue: 'Star' })
      }
      onToggleStar={onToggleBookmark}
      flipTitle={t('shortcuts.flipBoard', { defaultValue: 'Flip board' })}
      flipLabel={t('review.flip', { defaultValue: 'Flip' })}
      onFlip={onFlip}
      linkCopied={linkCopied}
      shareTitle={t('shortcuts.share', { defaultValue: 'Copy link to position' })}
      shareLabel={linkCopied ? t('common.copied') : t('review.share', { defaultValue: 'Share position' })}
      onShare={onShare}
      showNotes={showNotes}
      hasNotesDot={Boolean(notesOriginal && !showNotes)}
      notesLabel={t('review.notes', { defaultValue: 'Notes' })}
      onToggleNotes={() => setShowNotes((s) => !s)}
      notesArea={
        <>
          <Field
            as="textarea"
            notesArea
            size="sm"
            value={notesDraft}
            onChange={(e) => setNotesDraft(e.target.value)}
            onBlur={() => {
              if (notesDraft !== notesOriginal) onSaveNotes();
            }}
            placeholder={t('review.notesPlaceholder', {
              defaultValue: 'Your private notes on this game…',
            })}
          />
          <Stack direction="row" align="center" justify="between" topMargin="1" textSize="11" tone="subtle">
            <Text as="span">{t('review.notesPrivate', { defaultValue: 'Only you can see this.' })}</Text>
            <Text as="span">
              {notesSavedAt
                ? t('common.saved', { defaultValue: 'Saved' })
                : notesDraft !== notesOriginal
                ? t('review.notesUnsaved', { defaultValue: 'Click outside to save' })
                : ''}
            </Text>
          </Stack>
        </>
      }
    />
  );
}

function ExportRow({ pgn, fen, fileBase }: { pgn: string; fen: string; fileBase: string }) {
  const { t } = useTranslation();
  const [copied, setCopied] = useState<'fen' | 'pgn' | null>(null);

  async function copy(kind: 'fen' | 'pgn', text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(kind);
      setTimeout(() => setCopied(null), 1400);
    } catch {
      // Clipboard API may be denied; silently no-op.
    }
  }

  function downloadPgn() {
    const blob = new Blob([pgn], { type: 'application/x-chess-pgn' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${fileBase}.pgn`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <ReviewExportCard
      copied={copied}
      copyFenTitle={t('review.copyFenTitle')}
      copyFenLabel={copied === 'fen' ? t('common.copied') : `${t('common.copy')} FEN`}
      onCopyFen={() => void copy('fen', fen)}
      copyPgnTitle={t('review.copyPgnTitle')}
      copyPgnLabel={copied === 'pgn' ? t('common.copied') : `${t('common.copy')} PGN`}
      onCopyPgn={() => void copy('pgn', pgn)}
      downloadTitle={t('review.downloadPgnTitle')}
      downloadLabel={t('common.download')}
      onDownloadPgn={downloadPgn}
    />
  );
}

export function AnalysisProgressBar({
  progress,
  topMargin,
}: {
  progress: AnalysisProgress;
  topMargin?: 2;
}) {
  return (
    <AnalysisProgressBlock
      percent={progress.percent}
      done={progress.done}
      total={progress.total}
      topMargin={topMargin}
    />
  );
}

function fmtCp(cp: number | null | undefined): string {
  if (cp == null) return '0.00';
  if (cp >= 9000) return '#';
  if (cp <= -9000) return '-#';
  const sign = cp > 0 ? '+' : cp < 0 ? '−' : '';
  return `${sign}${(Math.abs(cp) / 100).toFixed(2)}`;
}
