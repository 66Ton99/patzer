import type React from 'react';
import { useTranslation } from 'react-i18next';
import {
  Flag,
  Lightbulb,
  Swords,
  Check,
  X,
  Loader2,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Radio,
  Sparkles,
  FlipVertical2,
  ListOrdered,
  Handshake,
  Undo2,
  MoreHorizontal,
  RefreshCw,
} from 'lucide-react';
import { motion, AnimatePresence, type DragControls } from 'framer-motion';
import type { Classification } from '../types';
import ChessBoard from '../components/ChessBoard';
import ClassificationBadge from '../components/ClassificationBadge';
import CoachPanel from '../components/CoachPanel';
import CapturedPieces from '../components/CapturedPieces';
import PieceEmotionsOverlay from '../components/PieceEmotionsOverlay';
import Spinner from '../components/Spinner';
import { fmtClock } from '../lib/utils';

export interface Move {
  ply: number;
  san: string;
  uci: string;
  classification?: Classification;
}

export interface Position {
  fen: string;
  lastFrom?: string;
  lastTo?: string;
}

export interface Premove {
  uci: string;
  from: string;
  to: string;
  san: string;
}

export interface GameResult {
  result: string;
  reason: string;
  gameId?: number;
}

export interface PlayBoardState {
  displayedFen: string;
  fen: string;
  orientation: 'white' | 'black';
  movable: boolean;
  onBoardMove: (uci: string) => void;
  displayedLastMove?: [string, string];
  boardArrows: { orig: string; dest: string; brush: string }[];
  premoveArrows: { orig: string; dest: string; brush: string }[];
  boardKey: number;
  userBoardTheme?: string;
  audience?: string;
  kidPieceEmotions?: number;
  lastClassifiedMove?: { ply: number; san: string; uci: string; classification: Classification; cp_loss: number; best_san: string | null; fen_before: string } | null;
  lastMoveDestSquare?: string;
  onFlip: () => void;
}

export interface PlayPlayersState {
  userColor: 'white' | 'black';
  turn: 'white' | 'black';
  whiteMs: number;
  blackMs: number;
  oppLabel: string;
  userLabel: string;
  opponent: { display_name: string } | null;
  connected: boolean;
  oppDisconnected: boolean;
  isPvP: boolean;
}

export interface PlayNegotiationState {
  drawOffer: 'me' | 'them' | null;
  takeback: 'me' | 'them' | null;
  rematch: 'me' | 'them' | null;
  rematchDeclined: boolean;
  onOfferDraw: () => void;
  onAcceptDraw: () => void;
  onDeclineDraw: () => void;
  onRequestTakeback: () => void;
  onAcceptTakeback: () => void;
  onDeclineTakeback: () => void;
  onOfferRematch: () => void;
  onAcceptRematch: () => void;
  onDeclineRematch: () => void;
}

export interface PlayNavigationState {
  isBrowsing: boolean;
  positions: Position[];
  browseIndex: number | null;
  liveIndex: number;
  onStepBack: () => void;
  onStepForward: () => void;
  onGoToLive: () => void;
  onBrowseFirst: () => void;
}

export interface PlayCoachState {
  showAlwaysCoach: boolean;
  coachConfigured: boolean;
  coachReq: React.ComponentProps<typeof CoachPanel>['request'];
  blunder: { uci: string; classification: Classification; cp_loss: number; best_uci: string | null; best_san: string | null; eval_after_cp: number } | null;
  onRequestHint: () => void;
  hintLoading: boolean;
  onTryAnotherMove: () => void;
}

export interface PlayControlsState {
  resignArmed: boolean;
  resignLabel: string;
  onResignClick: () => void;
  onClearPremoves: () => void;
  onCommitMove: (uci: string) => void;
  onPlayAgain: () => void;
  onReview: (gameId: number) => void;
}

export interface PlaySheetState {
  sheetOpen: boolean;
  setSheetOpen: (open: boolean) => void;
  moreOpen: boolean;
  setMoreOpen: (open: boolean | ((o: boolean) => boolean)) => void;
  reduceMotion: boolean | null;
  sheetDragControls: DragControls;
  startSheetDrag: (e: React.PointerEvent) => void;
  handleMovesPointerDown: (e: React.PointerEvent) => void;
  handleMovesPointerUp: (e: React.PointerEvent) => void;
  movesTouchStartY: React.MutableRefObject<number | null>;
}

export interface PlayLayoutTemplateProps {
  phase: 'setup' | 'playing' | 'over';
  previewing: boolean;
  moves: Move[];
  premoves: Premove[];
  result: GameResult | null;
  gameOverDismissed: boolean;
  setGameOverDismissed: (d: boolean) => void;
  board: PlayBoardState;
  players: PlayPlayersState;
  negotiation: PlayNegotiationState;
  navigation: PlayNavigationState;
  coach: PlayCoachState;
  controls: PlayControlsState;
  sheet: PlaySheetState;
}

export function PlayLayoutTemplate({
  phase,
  previewing,
  moves,
  premoves,
  result,
  gameOverDismissed,
  setGameOverDismissed,
  board,
  players,
  negotiation,
  navigation,
  coach,
  controls,
  sheet,
}: PlayLayoutTemplateProps) {
  const {
    displayedFen,
    fen,
    orientation,
    movable,
    onBoardMove,
    displayedLastMove,
    boardArrows,
    premoveArrows,
    boardKey,
    userBoardTheme,
    audience,
    kidPieceEmotions,
    lastClassifiedMove,
    lastMoveDestSquare,
    onFlip,
  } = board;

  const {
    userColor,
    turn,
    whiteMs,
    blackMs,
    oppLabel,
    userLabel,
    opponent,
    connected,
    oppDisconnected,
    isPvP,
  } = players;

  const {
    drawOffer,
    takeback,
    rematch,
    rematchDeclined,
    onOfferDraw,
    onAcceptDraw,
    onDeclineDraw,
    onRequestTakeback,
    onAcceptTakeback,
    onDeclineTakeback,
    onOfferRematch,
    onAcceptRematch,
    onDeclineRematch,
  } = negotiation;

  const {
    isBrowsing,
    positions,
    browseIndex,
    liveIndex,
    onStepBack,
    onStepForward,
    onGoToLive,
    onBrowseFirst,
  } = navigation;

  const {
    showAlwaysCoach,
    coachConfigured,
    coachReq,
    blunder,
    onRequestHint,
    hintLoading,
    onTryAnotherMove,
  } = coach;

  const {
    resignArmed,
    resignLabel,
    onResignClick,
    onClearPremoves,
    onCommitMove,
    onPlayAgain,
    onReview,
  } = controls;

  const {
    sheetOpen,
    setSheetOpen,
    moreOpen,
    setMoreOpen,
    reduceMotion,
    sheetDragControls,
    startSheetDrag,
    handleMovesPointerDown,
    handleMovesPointerUp,
    movesTouchStartY,
  } = sheet;

  const { t } = useTranslation();

  const statusNode = isBrowsing ? (
    <span className="font-medium text-amber-600">{t('play.browsingPast')}</span>
  ) : previewing ? (
    <Spinner inline label={t('play.checking')} />
  ) : turn === userColor ? (
    <span className="font-medium text-accent-600">{t('play.yourTurn')}</span>
  ) : (
    <span className="text-ink-500">{t('play.thinking')}</span>
  );

  return (
    <div className="mx-auto max-w-7xl pb-24 lg:pb-0">
      <div className="flex flex-col gap-4 lg:flex-row lg:gap-6">
        {/* BOARD COLUMN — full width on lg+ (max 760px). The BOARD ELEMENT
            below uses aspect-square + a viewport-height-aware max-width so the
            board shrinks vertically on short screens without making the
            column itself narrow. */}
        <div className="mx-auto w-full lg:mx-0 lg:flex-1 lg:max-w-[760px]">
          <ClockBar
            timeMs={userColor === 'white' ? blackMs : whiteMs}
            active={turn !== userColor}
            label={oppLabel}
            flip
          />

          {!connected && phase === 'playing' && (
            <div className="mb-2 flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-sm text-amber-700 dark:text-amber-300">
              <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin" />
              {t('play.reconnecting', { defaultValue: 'Reconnecting… your game is saved.' })}
            </div>
          )}
          {oppDisconnected && (
            <div className="mb-2 flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-sm text-amber-700 dark:text-amber-300">
              <span className="inline-flex h-2 w-2 animate-pulse rounded-full bg-amber-500" />
              {opponent?.display_name} disconnected — waiting for them to come back…
            </div>
          )}
          {isPvP && (drawOffer === 'them' || takeback === 'them' || (rematch === 'them' && phase === 'over')) && (
            <div className="mb-2 flex flex-wrap items-center gap-2 rounded-xl border border-accent-500/40 bg-accent-500/10 px-3 py-2 text-sm">
              <span className="min-w-0 flex-1">
                {drawOffer === 'them'
                  ? t('play.drawOfferedBy', { name: oppLabel })
                  : takeback === 'them'
                  ? t('play.takebackRequestedBy', { name: oppLabel })
                  : t('play.rematchOfferedBy', { name: oppLabel })}
              </span>
              <button
                onClick={drawOffer === 'them' ? onAcceptDraw : takeback === 'them' ? onAcceptTakeback : onAcceptRematch}
                className="btn-primary h-9 px-3 text-sm"
              >
                <Check className="h-4 w-4" />
                {t('challenge.accept')}
              </button>
              <button
                onClick={drawOffer === 'them' ? onDeclineDraw : takeback === 'them' ? onDeclineTakeback : onDeclineRematch}
                className="btn-secondary h-9 px-3 text-sm"
              >
                <X className="h-4 w-4" />
                {t('challenge.decline')}
              </button>
            </div>
          )}
          {isPvP && phase === 'playing' && (drawOffer === 'me' || takeback === 'me') && (
            <div className="mb-2 flex items-center gap-2 rounded-xl border border-ink-200 bg-ink-50 px-3 py-2 text-sm text-ink-500 dark:border-ink-700 dark:bg-ink-800/60">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              {drawOffer === 'me' ? t('play.drawOffered') : t('play.takebackRequested')}
            </div>
          )}

          <div className="my-1 flex items-center justify-between gap-2">
            <CapturedPieces fen={fen} side={userColor === 'white' ? 'black' : 'white'} />
          </div>

          <div className="my-2 flex justify-center">
            <div
              className={`relative aspect-square w-full min-w-0 board-theme-${userBoardTheme ?? 'wood'} lg:max-w-[calc(100vh-26rem)]`}
            >
              <ChessBoard
                fen={displayedFen}
                orientation={orientation}
                movable={movable}
                turnColor={movable ? userColor : turn}
                onMove={onBoardMove}
                lastMove={displayedLastMove as never}
                arrows={isBrowsing ? [] : ([...boardArrows, ...premoveArrows] as never[])}
                resetKey={boardKey}
              />
              {audience === 'kid' && kidPieceEmotions && !isBrowsing && (
                <PieceEmotionsOverlay
                  fen={displayedFen}
                  viewerColor={userColor}
                  orientation={orientation}
                />
              )}
              {!isBrowsing && lastClassifiedMove && lastMoveDestSquare === lastClassifiedMove.uci.slice(2, 4) && (
                <ClassificationBadge
                  classification={lastClassifiedMove.classification}
                  square={lastClassifiedMove.uci.slice(2, 4)}
                  orientation={orientation}
                />
              )}
              {isBrowsing && (
                <div className="pointer-events-none absolute left-1/2 top-3 z-20 -translate-x-1/2 rounded-full bg-amber-500/90 px-3 py-1 text-xs font-semibold text-white shadow-lift">
                  {t('play.browsingPast')}
                </div>
              )}
            </div>
          </div>

          <div className="my-1 flex items-center justify-between gap-2">
            <CapturedPieces fen={fen} side={userColor} />
          </div>

          <ClockBar
            timeMs={userColor === 'white' ? whiteMs : blackMs}
            active={turn === userColor}
            label={userLabel}
          />

          {/* Rewind nav — visible once at least one move has been played */}
          {phase !== 'setup' && positions.length > 1 && (
            <div className="mt-3 hidden items-center justify-center gap-1.5 sm:gap-2 lg:flex">
              <button
                onClick={onBrowseFirst}
                disabled={(browseIndex ?? liveIndex) === 0}
                className="btn-secondary h-10 w-10 p-0 sm:h-11 sm:w-11"
                title={t('play.rewindFirst')}
              >
                <ChevronsLeft className="h-5 w-5" />
              </button>
              <button
                onClick={onStepBack}
                disabled={(browseIndex ?? liveIndex) === 0}
                className="btn-secondary h-10 w-10 p-0 sm:h-11 sm:w-11"
                title={t('play.rewindPrev')}
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <div className="flex h-10 min-w-[5rem] items-center justify-center rounded-xl bg-ink-100 px-3 font-mono text-sm tabular-nums dark:bg-ink-800 sm:h-11 sm:min-w-[5.5rem]">
                {browseIndex ?? liveIndex} / {liveIndex}
              </div>
              <button
                onClick={onStepForward}
                disabled={!isBrowsing}
                className="btn-secondary h-10 w-10 p-0 sm:h-11 sm:w-11"
                title={t('play.rewindNext')}
              >
                <ChevronRight className="h-5 w-5" />
              </button>
              <button
                onClick={onGoToLive}
                disabled={!isBrowsing}
                className={`h-10 px-3 text-sm sm:h-11 sm:px-4 ${isBrowsing ? 'btn-primary' : 'btn-secondary'}`}
                title={t('play.rewindLive')}
              >
                {isBrowsing ? (
                  <>
                    <Radio className="h-4 w-4" />
                    {t('play.rewindLive')}
                  </>
                ) : (
                  <ChevronsRight className="h-5 w-5" />
                )}
              </button>
            </div>
          )}

          {phase === 'playing' && (
            <div className="mt-3 hidden flex-wrap items-center justify-between gap-2 lg:flex">
              {/* Resign sits on the far left, away from Hint, which gets pressed constantly. */}
              <div className="flex items-center gap-3">
                <button
                  onClick={onResignClick}
                  className="btn-danger h-11 px-3 text-sm sm:px-4"
                  aria-live="polite"
                >
                  <Flag className="h-4 w-4" />
                  {resignLabel}
                </button>
                <div className="text-sm">{statusNode}</div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={onFlip}
                  className="btn-secondary h-11 px-3 text-sm sm:px-4"
                  title={t('play.flip', { defaultValue: 'Flip board' })}
                >
                  <FlipVertical2 className="h-4 w-4" />
                </button>
                {isPvP && (
                  <>
                    <button
                      onClick={onOfferDraw}
                      disabled={drawOffer !== null}
                      className="btn-secondary h-11 px-3 text-sm sm:px-4"
                      title={t('play.offerDraw')}
                    >
                      <Handshake className="h-4 w-4" />
                      {t('play.offerDraw')}
                    </button>
                    <button
                      onClick={onRequestTakeback}
                      disabled={takeback !== null || moves.length === 0}
                      className="btn-secondary h-11 px-3 text-sm sm:px-4"
                      title={t('play.takeback')}
                    >
                      <Undo2 className="h-4 w-4" />
                      {t('play.takeback')}
                    </button>
                  </>
                )}
                <button
                  onClick={onRequestHint}
                  disabled={hintLoading || isBrowsing}
                  className="btn-secondary h-11 px-3 text-sm sm:px-4"
                >
                  {hintLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lightbulb className="h-4 w-4" />}
                  {t('play.hint')}
                </button>
              </div>
            </div>
          )}

          {/* Phone: one-line status under the board */}
          {phase === 'playing' && <div className="mt-2 text-center text-sm lg:hidden">{statusNode}</div>}

          {premoves.length > 0 && (
            <div className="mt-2 flex items-center justify-center gap-2">
              <button
                onClick={onClearPremoves}
                className="flex items-center gap-2 rounded-full border border-gold-500/50 bg-gold-500/15 px-3 py-1 text-xs font-medium text-chesscom-800 hover:bg-gold-500/25 dark:text-chesscom-100"
                title={t('play.premoveClear', { defaultValue: 'Cancel premoves (Esc)' })}
              >
                <span className="font-mono">{premoves.map((p) => p.san).join(' → ')}</span>
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* SIDE PANEL */}
        <div className="flex-1 space-y-3 lg:w-[360px] lg:flex-initial lg:max-w-md">
          {showAlwaysCoach && coachReq && (
            <CoachPanel
              systemConfigured={coachConfigured}
              request={coachReq}
              autoPlay
              triggerKey={`${lastClassifiedMove?.ply ?? 'h'}-${moves.length}`}
              debounceMs={500}
            />
          )}

          <div className="card hidden max-h-72 overflow-auto p-4 lg:block">
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-chesscom-500">
              {t('review.moves')}
            </h3>
            <MovesList moves={moves} />
          </div>

          <AnimatePresence>
            {phase === 'over' && result && gameOverDismissed && (
              <motion.button
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                onClick={() => setGameOverDismissed(false)}
                className="card-hover w-full p-3 text-left"
              >
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="font-semibold">
                    {result.result === '1/2-1/2'
                      ? `½ ½ ${t('play.result.draw')}`
                      : (result.result === '1-0' && userColor === 'white') ||
                        (result.result === '0-1' && userColor === 'black')
                      ? `🏆 ${t('play.result.win')}`
                      : `🤝 ${t('play.result.loss')}`}
                  </span>
                  <span className="text-xs text-ink-500">{t('play.showResult')}</span>
                </div>
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* PHONE ACTION BAR */}
      {phase !== 'setup' && (
        <div
          className="fixed inset-x-0 bottom-0 z-40 border-t border-ink-200 bg-white/95 backdrop-blur dark:border-ink-700 dark:bg-ink-900/95 lg:hidden"
          style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
        >
          <div className="mx-auto flex max-w-7xl items-center gap-1.5 px-2 py-2">
            <button
              onClick={onStepBack}
              disabled={(browseIndex ?? liveIndex) === 0}
              className="btn-secondary h-11 w-11 shrink-0 p-0"
              title={t('play.rewindPrev')}
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              onClick={isBrowsing ? onStepForward : onGoToLive}
              disabled={!isBrowsing}
              className={`h-11 w-11 shrink-0 p-0 ${isBrowsing ? 'btn-primary' : 'btn-secondary'}`}
              title={isBrowsing ? t('play.rewindNext') : t('play.rewindLive')}
            >
              {isBrowsing ? <ChevronRight className="h-5 w-5" /> : <Radio className="h-4 w-4" />}
            </button>
            <button
              onClick={() => setSheetOpen(true)}
              onPointerDown={handleMovesPointerDown}
              onPointerUp={handleMovesPointerUp}
              onPointerCancel={() => {
                movesTouchStartY.current = null;
              }}
              className="btn-secondary h-11 min-w-0 flex-1 px-2 text-sm"
              title={reduceMotion ? undefined : t('play.swipeMoves', { defaultValue: 'Swipe up to open moves' })}
            >
              <ListOrdered className="h-4 w-4 shrink-0" />
              <span className="truncate">{t('review.moves')}</span>
              <span className="ml-1 rounded-full bg-ink-100 px-1.5 text-[11px] tabular-nums dark:bg-ink-800">
                {moves.length}
              </span>
            </button>
            {phase === 'playing' && (
              <button
                onClick={onRequestHint}
                disabled={hintLoading || isBrowsing}
                className="btn-secondary h-11 w-11 shrink-0 p-0"
                title={t('play.hint')}
              >
                {hintLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Lightbulb className="h-5 w-5" />}
              </button>
            )}
            {isPvP && phase === 'playing' ? (
              <div className="relative shrink-0">
                <button
                  onClick={() => setMoreOpen((o) => !o)}
                  className="btn-secondary h-11 w-11 p-0"
                  title={t('play.more', { defaultValue: 'More' })}
                >
                  <MoreHorizontal className="h-5 w-5" />
                </button>
                {moreOpen && (
                  <>
                    <div className="fixed inset-0 z-[41]" onClick={() => setMoreOpen(false)} />
                    <div className="absolute bottom-full right-0 z-[42] mb-2 w-52 space-y-1 rounded-xl border border-ink-200 bg-white p-1.5 shadow-lift dark:border-ink-700 dark:bg-ink-900">
                      <button
                        onClick={() => {
                          setMoreOpen(false);
                          onFlip();
                        }}
                        className="btn-ghost h-10 w-full justify-start px-3 text-sm"
                      >
                        <FlipVertical2 className="h-4 w-4" />
                        {t('play.flip')}
                      </button>
                      <button
                        onClick={() => {
                          setMoreOpen(false);
                          onOfferDraw();
                        }}
                        disabled={drawOffer !== null}
                        className="btn-ghost h-10 w-full justify-start px-3 text-sm"
                      >
                        <Handshake className="h-4 w-4" />
                        {t('play.offerDraw')}
                      </button>
                      <button
                        onClick={() => {
                          setMoreOpen(false);
                          onRequestTakeback();
                        }}
                        disabled={takeback !== null || moves.length === 0}
                        className="btn-ghost h-10 w-full justify-start px-3 text-sm"
                      >
                        <Undo2 className="h-4 w-4" />
                        {t('play.takeback')}
                      </button>
                      <button
                        onClick={() => {
                          if (resignArmed) setMoreOpen(false);
                          onResignClick();
                        }}
                        className="btn-ghost h-10 w-full justify-start px-3 text-sm text-bad"
                        aria-live="polite"
                      >
                        <Flag className="h-4 w-4" />
                        {resignLabel}
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <>
                <button
                  onClick={onFlip}
                  className="btn-secondary h-11 w-11 shrink-0 p-0"
                  title={t('play.flip', { defaultValue: 'Flip board' })}
                >
                  <FlipVertical2 className="h-5 w-5" />
                </button>
                {phase === 'playing' && (
                  <div className="relative shrink-0">
                    {resignArmed && (
                      <span
                        role="status"
                        className="pointer-events-none absolute bottom-full right-0 mb-2 whitespace-nowrap rounded-lg bg-bad px-2.5 py-1.5 text-xs font-semibold text-white shadow-lg"
                      >
                        {t('play.resignConfirm')}
                      </span>
                    )}
                    <button
                      onClick={onResignClick}
                      className={`btn-danger h-11 w-11 p-0 ${
                        resignArmed ? 'ring-2 ring-bad ring-offset-2 ring-offset-white dark:ring-offset-ink-900' : ''
                      }`}
                      title={resignLabel}
                      aria-label={resignLabel}
                    >
                      <Flag className="h-5 w-5" />
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {/* PHONE MOVES SHEET — tap or swipe to open; drag the handle/header down to dismiss. */}
      <AnimatePresence>
        {sheetOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[45] bg-black/40 lg:hidden"
              onClick={() => setSheetOpen(false)}
            />
            <motion.div
              initial={{ y: reduceMotion ? 0 : '100%' }}
              animate={{ y: 0 }}
              exit={{ y: reduceMotion ? 0 : '100%' }}
              transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 380, damping: 36 }}
              drag={reduceMotion ? false : 'y'}
              dragControls={sheetDragControls}
              dragListener={false}
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0, bottom: 0.45 }}
              onDragEnd={(_, info) => {
                if (info.offset.y > 80 || info.velocity.y > 500) setSheetOpen(false);
              }}
              className="fixed inset-x-0 bottom-0 z-[46] max-h-[70vh] rounded-t-2xl bg-white shadow-lift dark:bg-ink-900 lg:hidden"
              style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
            >
              <button
                type="button"
                onPointerDown={(event) => startSheetDrag(event)}
                className="flex w-full flex-col items-center pt-2 touch-none"
                aria-label={t('common.close', { defaultValue: 'Close' })}
              >
                <span className="h-1.5 w-10 rounded-full bg-ink-300 dark:bg-ink-600" />
              </button>

              <div
                className="flex items-center justify-between px-4 pb-2 pt-1 touch-none"
                onPointerDown={(event) => {
                  if (!(event.target as HTMLElement).closest('button')) startSheetDrag(event);
                }}
              >
                <h3 className="text-xs font-semibold uppercase tracking-wide text-chesscom-500">
                  {t('review.moves')}
                </h3>
                <button
                  onClick={() => setSheetOpen(false)}
                  onPointerDown={(event) => event.stopPropagation()}
                  className="btn-ghost h-8 px-2 text-xs"
                >
                  {t('common.close', { defaultValue: 'Close' })}
                </button>
              </div>

              <div className="max-h-[calc(70vh-4rem)] overflow-y-auto px-4 pb-4">
                <MovesList moves={moves} />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* BLUNDER WARNING MODAL */}
      <AnimatePresence>
        {blunder && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[55] flex items-end justify-center bg-black/40 p-4 sm:items-center"
          >
            <motion.div
              initial={{ y: 20, scale: 0.95 }}
              animate={{ y: 0, scale: 1 }}
              exit={{ y: 20, scale: 0.95 }}
              className="card w-full max-w-md overflow-hidden shadow-lift"
            >
              <div className="flex items-center gap-3 border-b border-ink-100 bg-bad/10 px-5 py-3 dark:border-ink-700">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-bad/15 text-bad">
                  <X className="h-4 w-4" />
                </div>
                <div className="font-semibold">
                  {t(`play.warn.${blunder.classification}`, { defaultValue: t('play.warn.mistake') })}
                </div>
              </div>
              <div className="space-y-3 p-5 text-sm">
                <p>{t('play.warnHelp')}</p>
                {blunder.best_san && <p className="text-ink-500">{t('play.warnHint', { move: blunder.best_san })}</p>}
                <div className="flex gap-2">
                  <button onClick={onTryAnotherMove} className="btn-primary flex-1">
                    {t('play.tryAnother')}
                  </button>
                  <button onClick={() => onCommitMove(blunder.uci)} className="btn-secondary flex-1">
                    {t('play.playAnyway')}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* GAME OVER MODAL */}
      <AnimatePresence>
        {phase === 'over' &&
          result &&
          !gameOverDismissed &&
          (() => {
            const isDraw = result.result === '1/2-1/2';
            const isWin =
              (result.result === '1-0' && userColor === 'white') ||
              (result.result === '0-1' && userColor === 'black');
            const headerClass = isWin
              ? 'border-accent-500/30 bg-accent-500/10 text-accent-700 dark:text-accent-300'
              : isDraw
              ? 'border-ink-300 bg-ink-100 text-ink-700 dark:border-ink-600 dark:bg-ink-800 dark:text-ink-200'
              : 'border-bad/30 bg-bad/10 text-bad';
            const headline = isDraw ? t('play.result.draw') : isWin ? t('play.result.win') : t('play.result.loss');
            const emoji = isDraw ? '½ ½' : isWin ? '🏆' : '🤝';
            return (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setGameOverDismissed(true)}
                className="fixed inset-0 z-[60] flex items-end justify-center bg-black/50 p-4 sm:items-center"
              >
                <motion.div
                  initial={{ y: 24, scale: 0.92, opacity: 0 }}
                  animate={{
                    y: 0,
                    scale: 1,
                    opacity: 1,
                    transition: { type: 'spring', stiffness: 280, damping: 26 },
                  }}
                  exit={{ y: 24, scale: 0.92, opacity: 0 }}
                  onClick={(e) => e.stopPropagation()}
                  className="card w-full max-w-md overflow-hidden shadow-lift"
                >
                  <div className={`relative flex items-center gap-3 border-b px-5 py-4 ${headerClass}`}>
                    <div className="text-3xl leading-none">{emoji}</div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xl font-bold leading-tight">{headline}</div>
                      <div className="mt-0.5 text-xs opacity-80">
                        {t(`play.reason.${result.reason}`, { defaultValue: result.reason })}
                      </div>
                    </div>
                    <button
                      onClick={() => setGameOverDismissed(true)}
                      className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink-500 hover:bg-black/5 dark:hover:bg-white/10"
                      title={t('common.cancel')}
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="space-y-3 p-5">
                    <p className="text-sm text-ink-600 dark:text-ink-300">{t('play.overPrompt')}</p>
                    <div className="flex flex-col gap-2 sm:flex-row">
                      {isPvP ? (
                        rematch === 'them' ? (
                          <button onClick={onAcceptRematch} className="btn-primary flex-1">
                            <RefreshCw className="h-4 w-4" />
                            {t('play.acceptRematch')}
                          </button>
                        ) : rematch === 'me' ? (
                          <button disabled className="btn-primary flex-1">
                            <Loader2 className="h-4 w-4 animate-spin" />
                            {t('play.rematchOffered')}
                          </button>
                        ) : (
                          <button
                            onClick={onOfferRematch}
                            className="btn-primary flex-1"
                            title={rematchDeclined ? t('play.rematchDeclined') : undefined}
                          >
                            <RefreshCw className="h-4 w-4" />
                            {t('play.rematch')}
                          </button>
                        )
                      ) : (
                        <button onClick={onPlayAgain} className="btn-primary flex-1">
                          <Swords className="h-4 w-4" />
                          {t('play.playAgain')}
                        </button>
                      )}
                      {result.gameId ? (
                        <button onClick={() => { if (result.gameId) onReview(result.gameId); }} className="btn-secondary flex-1">
                          <Sparkles className="h-4 w-4" />
                          {t('play.review')}
                        </button>
                      ) : (
                        <button disabled className="btn-secondary flex-1" title={t('play.saving')}>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          {t('play.saving')}
                        </button>
                      )}
                    </div>
                    {isPvP && rematchDeclined && rematch === null && (
                      <p className="text-center text-xs text-ink-500">{t('play.rematchDeclined')}</p>
                    )}
                    {isPvP && (
                      <button onClick={onPlayAgain} className="btn-ghost w-full text-xs text-ink-500">
                        <Swords className="h-3.5 w-3.5" />
                        {t('play.playAgain')}
                      </button>
                    )}
                    <button
                      onClick={() => setGameOverDismissed(true)}
                      className="btn-ghost w-full text-xs text-ink-500"
                    >
                      {t('play.keepLooking')}
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            );
          })()}
      </AnimatePresence>
    </div>
  );
}

function ClockBar({
  timeMs,
  active,
  label,
  flip,
}: {
  timeMs: number;
  active: boolean;
  label: string;
  flip?: boolean;
}) {
  const urgent = active && timeMs > 0 && timeMs <= 30_000;
  const critical = active && timeMs > 0 && timeMs < 10_000;
  return (
    <div
      className={`flex items-center justify-between rounded-md px-4 transition-all ${
        urgent ? 'py-2.5' : 'py-2'
      } ${
        active
          ? critical
            ? 'bg-bad text-white animate-pulse-soft'
            : 'bg-green-500 text-white'
          : 'bg-chesscom-100 text-chesscom-500 dark:bg-chesscom-800 dark:text-chesscom-300'
      } ${flip ? '' : ''}`}
    >
      <span className="text-xs font-semibold uppercase tracking-wide">{label}</span>
      <span
        className={`font-mono font-bold tabular-nums transition-all ${
          urgent ? 'text-3xl leading-none tracking-tight sm:text-4xl' : 'text-lg'
        }`}
        aria-live={critical ? 'assertive' : 'off'}
      >
        {fmtClock(timeMs)}
      </span>
    </div>
  );
}

function MovesList({ moves }: { moves: Move[] }) {
  const rows: { num: number; w?: Move; b?: Move }[] = [];
  for (let i = 0; i < moves.length; i += 2) {
    rows.push({ num: i / 2 + 1, w: moves[i], b: moves[i + 1] });
  }
  if (rows.length === 0) return <div className="text-sm text-chesscom-400">—</div>;
  return (
    <div className="grid grid-cols-[auto,1fr,1fr] gap-x-3 gap-y-1 text-sm">
      {rows.flatMap((r) => [
        <span key={`n${r.num}`} className="text-chesscom-400">
          {r.num}.
        </span>,
        <span key={`w${r.num}`} data-ply={r.w?.ply}>
          {r.w?.san ?? ''}
          {r.w?.classification && <ClsGlyph c={r.w.classification} />}
        </span>,
        <span key={`b${r.num}`} data-ply={r.b?.ply}>
          {r.b?.san ?? ''}
          {r.b?.classification && <ClsGlyph c={r.b.classification} />}
        </span>,
      ])}
    </div>
  );
}

function ClsGlyph({ c }: { c: Classification }) {
  const map: Record<Classification, string> = {
    brilliant: '!!',
    great: '!',
    best: '★',
    excellent: '✓',
    good: '·',
    book: '📖',
    forced: '🔒',
    inaccuracy: '?!',
    mistake: '?',
    blunder: '??',
    miss: '✗',
  };
  const color: Record<Classification, string> = {
    brilliant: 'text-move-brilliant',
    great: 'text-move-great',
    best: 'text-move-best',
    excellent: 'text-move-excellent',
    good: 'text-move-good',
    book: 'text-move-book',
    forced: 'text-move-forced',
    inaccuracy: 'text-move-inaccuracy',
    mistake: 'text-move-mistake',
    blunder: 'text-move-blunder',
    miss: 'text-move-miss',
  };
  return <span className={`ml-1 text-[11px] font-bold ${color[c]}`}>{map[c]}</span>;
}
