import type React from 'react';
import { useTranslation } from 'react-i18next';
import type { DragControls } from 'framer-motion';
import type { Classification } from '../types';
import ChessBoard from '../components/ChessBoard';
import ClassificationBadge from '../components/ClassificationBadge';
import CoachPanel from '../components/CoachPanel';
import CapturedPieces from '../components/CapturedPieces';
import PieceEmotionsOverlay from '../components/PieceEmotionsOverlay';
import Spinner from '../components/Spinner';
import {
  BoardFrame,
  Button,
  ClockBar,
  Page,
  PlayBlunderModal,
  PlayBoardCenter,
  PlayCapturedRow,
  PlayColumns,
  PlayDesktopControls,
  PlayDesktopMovesCard,
  PlayDismissedResultCard,
  PlayGameOverModal,
  PlayNoticeBanner,
  PlayPhoneActionBar,
  PlayPhoneMovesSheet,
  PlayPhoneStatusLine,
  PlayRewindBar,
  PremoveChip,
  Text,
} from '../components/ui';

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
  lastClassifiedMove?: {
    ply: number;
    san: string;
    uci: string;
    classification: Classification;
    cp_loss: number;
    best_san: string | null;
    fen_before: string;
  } | null;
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
  blunder: {
    uci: string;
    classification: Classification;
    cp_loss: number;
    best_uci: string | null;
    best_san: string | null;
    eval_after_cp: number;
  } | null;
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
    <Text as="span" weight="medium" tone="amber-solid">
      {t('play.browsingPast')}
    </Text>
  ) : previewing ? (
    <Spinner inline label={t('play.checking')} />
  ) : turn === userColor ? (
    <Text as="span" weight="medium" tone="accent">
      {t('play.yourTurn')}
    </Text>
  ) : (
    <Text as="span" tone="ink-500">
      {t('play.thinking')}
    </Text>
  );

  const isDraw = result?.result === '1/2-1/2';
  const isWin =
    Boolean(result) &&
    ((result!.result === '1-0' && userColor === 'white') ||
      (result!.result === '0-1' && userColor === 'black'));
  const outcome: 'win' | 'draw' | 'loss' = isDraw ? 'draw' : isWin ? 'win' : 'loss';
  const outcomeEmoji = isDraw ? '½ ½' : isWin ? '🏆' : '🤝';
  const outcomeHeadline = isDraw
    ? t('play.result.draw')
    : isWin
    ? t('play.result.win')
    : t('play.result.loss');

  return (
    <Page width="7xl" gap={0} bottomPad="24-lg-0">
      <PlayColumns
        boardColumn={
          <>
            <ClockBar
              timeMs={userColor === 'white' ? blackMs : whiteMs}
              active={turn !== userColor}
              label={oppLabel}
            />

            {!connected && phase === 'playing' && (
              <PlayNoticeBanner variant="reconnecting">
                {t('play.reconnecting', { defaultValue: 'Reconnecting… your game is saved.' })}
              </PlayNoticeBanner>
            )}
            {oppDisconnected && (
              <PlayNoticeBanner variant="opp-disconnected">
                {opponent?.display_name} disconnected — waiting for them to come back…
              </PlayNoticeBanner>
            )}
            {isPvP && (drawOffer === 'them' || takeback === 'them' || (rematch === 'them' && phase === 'over')) && (
              <PlayNoticeBanner
                variant="incoming-offer"
                acceptLabel={t('challenge.accept')}
                declineLabel={t('challenge.decline')}
                onAccept={
                  drawOffer === 'them' ? onAcceptDraw : takeback === 'them' ? onAcceptTakeback : onAcceptRematch
                }
                onDecline={
                  drawOffer === 'them' ? onDeclineDraw : takeback === 'them' ? onDeclineTakeback : onDeclineRematch
                }
              >
                {drawOffer === 'them'
                  ? t('play.drawOfferedBy', { name: oppLabel })
                  : takeback === 'them'
                  ? t('play.takebackRequestedBy', { name: oppLabel })
                  : t('play.rematchOfferedBy', { name: oppLabel })}
              </PlayNoticeBanner>
            )}
            {isPvP && phase === 'playing' && (drawOffer === 'me' || takeback === 'me') && (
              <PlayNoticeBanner variant="pending-offer">
                {drawOffer === 'me' ? t('play.drawOffered') : t('play.takebackRequested')}
              </PlayNoticeBanner>
            )}

            <PlayCapturedRow>
              <CapturedPieces fen={fen} side={userColor === 'white' ? 'black' : 'white'} />
            </PlayCapturedRow>

            <PlayBoardCenter>
              <BoardFrame
                variant="play"
                theme={userBoardTheme ?? 'wood'}
                browsingBanner={isBrowsing ? t('play.browsingPast') : null}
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
                {!isBrowsing &&
                  lastClassifiedMove &&
                  lastMoveDestSquare === lastClassifiedMove.uci.slice(2, 4) && (
                    <ClassificationBadge
                      classification={lastClassifiedMove.classification}
                      square={lastClassifiedMove.uci.slice(2, 4)}
                      orientation={orientation}
                    />
                  )}
              </BoardFrame>
            </PlayBoardCenter>

            <PlayCapturedRow>
              <CapturedPieces fen={fen} side={userColor} />
            </PlayCapturedRow>

            <ClockBar
              timeMs={userColor === 'white' ? whiteMs : blackMs}
              active={turn === userColor}
              label={userLabel}
            />

            {phase !== 'setup' && positions.length > 1 && (
              <PlayRewindBar
                currentIndex={browseIndex ?? liveIndex}
                liveIndex={liveIndex}
                isBrowsing={isBrowsing}
                firstTitle={t('play.rewindFirst')}
                prevTitle={t('play.rewindPrev')}
                nextTitle={t('play.rewindNext')}
                liveTitle={t('play.rewindLive')}
                onFirst={onBrowseFirst}
                onPrev={onStepBack}
                onNext={onStepForward}
                onLive={onGoToLive}
              />
            )}

            {phase === 'playing' && (
              <PlayDesktopControls
                resignLabel={resignLabel}
                onResign={onResignClick}
                statusNode={statusNode}
                flipTitle={t('play.flip', { defaultValue: 'Flip board' })}
                onFlip={onFlip}
                isPvP={isPvP}
                offerDrawDisabled={drawOffer !== null}
                offerDrawLabel={t('play.offerDraw')}
                onOfferDraw={onOfferDraw}
                takebackDisabled={takeback !== null || moves.length === 0}
                takebackLabel={t('play.takeback')}
                onTakeback={onRequestTakeback}
                hintDisabled={hintLoading || isBrowsing}
                hintLoading={hintLoading}
                hintLabel={t('play.hint')}
                onHint={onRequestHint}
              />
            )}

            {phase === 'playing' && <PlayPhoneStatusLine>{statusNode}</PlayPhoneStatusLine>}

            {premoves.length > 0 && (
              <PremoveChip
                text={premoves.map((p) => p.san).join(' → ')}
                title={t('play.premoveClear', { defaultValue: 'Cancel premoves (Esc)' })}
                onClear={onClearPremoves}
              />
            )}
          </>
        }
        sidePanel={
          <>
            {showAlwaysCoach && coachReq && (
              <CoachPanel
                systemConfigured={coachConfigured}
                request={coachReq}
                autoPlay
                triggerKey={`${lastClassifiedMove?.ply ?? 'h'}-${moves.length}`}
                debounceMs={500}
              />
            )}

            <PlayDesktopMovesCard title={t('review.moves')} moves={moves} />

            <PlayDismissedResultCard
              visible={Boolean(phase === 'over' && result && gameOverDismissed)}
              headline={`${outcomeEmoji} ${outcomeHeadline}`}
              showLabel={t('play.showResult')}
              onShow={() => setGameOverDismissed(false)}
            />
          </>
        }
      />

      {phase !== 'setup' && (
        <PlayPhoneActionBar
          phase={phase}
          canStepBack={(browseIndex ?? liveIndex) !== 0}
          onStepBack={onStepBack}
          prevTitle={t('play.rewindPrev')}
          isBrowsing={isBrowsing}
          onStepForwardOrLive={isBrowsing ? onStepForward : onGoToLive}
          forwardOrLiveTitle={isBrowsing ? t('play.rewindNext') : t('play.rewindLive')}
          movesLabel={t('review.moves')}
          movesCount={moves.length}
          movesSwipeTitle={
            reduceMotion ? undefined : t('play.swipeMoves', { defaultValue: 'Swipe up to open moves' })
          }
          onOpenSheet={() => setSheetOpen(true)}
          onMovesPointerDown={handleMovesPointerDown}
          onMovesPointerUp={handleMovesPointerUp}
          onMovesPointerCancel={() => {
            movesTouchStartY.current = null;
          }}
          hintDisabled={hintLoading || isBrowsing}
          hintLoading={hintLoading}
          hintTitle={t('play.hint')}
          onHint={onRequestHint}
          isPvP={isPvP}
          moreOpen={moreOpen}
          moreTitle={t('play.more', { defaultValue: 'More' })}
          onToggleMore={() => setMoreOpen((o) => !o)}
          onCloseMore={() => setMoreOpen(false)}
          flipLabel={t('play.flip')}
          flipTitle={t('play.flip', { defaultValue: 'Flip board' })}
          onFlip={onFlip}
          offerDrawDisabled={drawOffer !== null}
          offerDrawLabel={t('play.offerDraw')}
          onOfferDraw={onOfferDraw}
          takebackDisabled={takeback !== null || moves.length === 0}
          takebackLabel={t('play.takeback')}
          onTakeback={onRequestTakeback}
          resignArmed={resignArmed}
          resignLabel={resignLabel}
          resignConfirmLabel={t('play.resignConfirm')}
          onResign={onResignClick}
        />
      )}

      <PlayPhoneMovesSheet
        open={sheetOpen}
        reduceMotion={reduceMotion}
        dragControls={sheetDragControls}
        onStartDrag={(event) => startSheetDrag(event)}
        onClose={() => setSheetOpen(false)}
        title={t('review.moves')}
        closeLabel={t('common.close', { defaultValue: 'Close' })}
        moves={moves}
      />

      <PlayBlunderModal
        open={Boolean(blunder)}
        title={
          blunder
            ? t(`play.warn.${blunder.classification}`, { defaultValue: t('play.warn.mistake') })
            : ''
        }
        helpText={t('play.warnHelp')}
        hintText={blunder?.best_san ? t('play.warnHint', { move: blunder.best_san }) : null}
        tryAnotherLabel={t('play.tryAnother')}
        playAnywayLabel={t('play.playAnyway')}
        onTryAnother={onTryAnotherMove}
        onPlayAnyway={() => {
          if (blunder) onCommitMove(blunder.uci);
        }}
      />

      <PlayGameOverModal
        open={Boolean(phase === 'over' && result && !gameOverDismissed)}
        outcome={outcome}
        emoji={outcomeEmoji}
        headline={outcomeHeadline}
        reasonText={result ? t(`play.reason.${result.reason}`, { defaultValue: result.reason }) : ''}
        promptText={t('play.overPrompt')}
        closeTitle={t('common.cancel')}
        onDismiss={() => setGameOverDismissed(true)}
        primaryButton={
          isPvP ? (
            rematch === 'them' ? (
              <Button variant="primary" flex={1} icon="RefreshCw" onClick={onAcceptRematch}>
                {t('play.acceptRematch')}
              </Button>
            ) : rematch === 'me' ? (
              <Button variant="primary" flex={1} disabled icon="Loader2" iconSpin>
                {t('play.rematchOffered')}
              </Button>
            ) : (
              <Button
                variant="primary"
                flex={1}
                icon="RefreshCw"
                title={rematchDeclined ? t('play.rematchDeclined') : undefined}
                onClick={onOfferRematch}
              >
                {t('play.rematch')}
              </Button>
            )
          ) : (
            <Button variant="primary" flex={1} icon="Swords" onClick={onPlayAgain}>
              {t('play.playAgain')}
            </Button>
          )
        }
        secondaryButton={
          result?.gameId ? (
            <Button
              variant="secondary"
              flex={1}
              icon="Sparkles"
              onClick={() => {
                if (result?.gameId) onReview(result.gameId);
              }}
            >
              {t('play.review')}
            </Button>
          ) : (
            <Button variant="secondary" flex={1} disabled icon="Loader2" iconSpin title={t('play.saving')}>
              {t('play.saving')}
            </Button>
          )
        }
        rematchDeclinedNote={
          isPvP && rematchDeclined && rematch === null ? t('play.rematchDeclined') : null
        }
        extraPlayAgainButton={
          isPvP ? (
            <Button variant="ghost" fullWidth size="xs" tone="ink-muted" icon="Swords" onClick={onPlayAgain}>
              {t('play.playAgain')}
            </Button>
          ) : null
        }
        keepLookingLabel={t('play.keepLooking')}
      />
    </Page>
  );
}
