import type React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Microscope,
  RotateCcw,
  FlipVertical2,
  Swords,
  Wand2,
  Loader2,
} from 'lucide-react';
import type { BoardLayout } from '../state/auth';
import ChessBoard from '../components/ChessBoard';
import ThreatPanel from '../components/ThreatPanel';
import ExplorerPanel from '../components/ExplorerPanel';
import { playFromUrl } from '../lib/fromPosition';

export interface AnalyzeLine {
  cp: number | null;
  mate: number | null;
  depth: number;
  nodes?: number;
  pv_san: string[];
  uci: string;
}

export interface AnalyzeResult {
  fen: string;
  depth: number;
  lines: AnalyzeLine[];
}

export type AnalyzeResponse = AnalyzeResult;

export interface LabLayoutTemplateProps {
  layout: BoardLayout;
  userTheme?: string;
  fen: string;
  fenInput: string;
  fenError: string | null;
  setFenInput: (val: string) => void;
  onSetFromFen: () => void;
  turn: 'white' | 'black';
  orientation: 'white' | 'black';
  tick: number;
  arrows: unknown[];
  playFrom: { fen: string; moves: string[] } | null | undefined;
  depth: number;
  setDepth: (d: number) => void;
  lines: number;
  setLines: (l: number) => void;
  analyzePending: boolean;
  analyzeError: boolean;
  result: AnalyzeResult | null;
  history: { san: string; fen: string }[];
  historyIndex: number;
  onMove: (uci: string) => void;
  onResetBoard: () => void;
  onFlip: () => void;
  onAnalyze: () => void;
  onPlayLineMove: (uci: string) => void;
  onGotoPly: (ply: number) => void;
}

export function LabLayoutTemplate({
  layout,
  userTheme,
  fen,
  fenInput,
  fenError,
  setFenInput,
  onSetFromFen,
  turn,
  orientation,
  tick,
  arrows,
  playFrom,
  depth,
  setDepth,
  lines,
  setLines,
  analyzePending,
  analyzeError,
  result,
  history,
  historyIndex,
  onMove,
  onResetBoard,
  onFlip,
  onAnalyze,
  onPlayLineMove,
  onGotoPly,
}: LabLayoutTemplateProps) {
  const { t } = useTranslation();

  const renderControlsDeck = () => (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex items-center gap-2">
        <button onClick={onResetBoard} className="btn-secondary h-9 px-3 text-xs">
          <RotateCcw className="h-3.5 w-3.5" />
          {t('lab.reset', { defaultValue: 'Reset' })}
        </button>
        <button onClick={onFlip} className="btn-secondary h-9 px-3 text-xs">
          <FlipVertical2 className="h-3.5 w-3.5" />
          {t('lab.flip', { defaultValue: 'Flip board' })}
        </button>
      </div>
      <div className="flex items-center gap-2">
        {playFrom ? (
          <Link to={playFromUrl(playFrom, orientation)} className="btn-primary h-9 px-3 text-xs">
            <Swords className="h-3.5 w-3.5" /> {t('lab.playFromHere')}
          </Link>
        ) : turn === 'black' && (
          <div className="text-xs text-chesscom-500">{t('lab.playFromHint')}</div>
        )}
      </div>
    </div>
  );

  const renderFenCard = () => (
    <>
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-chesscom-500">
          {t('lab.fenLabel', { defaultValue: 'FEN / Position' })}
        </h2>
      </div>
      <div className="flex items-center gap-2">
        <input
          value={fenInput}
          onChange={(e) => setFenInput(e.target.value)}
          placeholder={t('lab.fenPlaceholder', { defaultValue: 'Paste a FEN…' })}
          className="input flex-1 font-mono text-xs"
          spellCheck={false}
        />
        <button onClick={onSetFromFen} className="btn-secondary text-sm">
          {t('lab.setFen', { defaultValue: 'Set' })}
        </button>
      </div>
      {fenError && <div className="text-xs text-mistake">{fenError}</div>}
      <div className="font-mono text-[11px] tabular-nums text-chesscom-400 break-all">
        {fen}
      </div>
    </>
  );

  return (
    <div
      className={`lab-layout lab-layout-${layout} mx-auto pb-12 lg:pb-0 ${
        layout === 'chesscom' ? 'w-full max-w-[1720px] 2xl:max-w-none' : 'max-w-7xl space-y-5'
      }`}
      data-board-layout={layout}
    >
      <header className="lab-header mb-3 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="page-h1 flex items-center gap-2">
            <Microscope className="h-6 w-6 text-board-dark" />
            {t('lab.title', { defaultValue: 'Lab' })}
          </h1>
          <p className="page-sub">
            {t('lab.subtitle', { defaultValue: 'A sandbox board with Stockfish on tap.' })}
          </p>
        </div>
        <div className="text-xs text-chesscom-500">
          <span className="rounded-full bg-chesscom-100 px-2.5 py-1 font-medium text-chesscom-700 dark:bg-chesscom-800 dark:text-chesscom-300">
            {turn === 'white'
              ? t('lab.whiteToMove', { defaultValue: 'White to move' })
              : t('lab.blackToMove', { defaultValue: 'Black to move' })}
          </span>
        </div>
      </header>

      <div className="lab-container flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-center lg:gap-6">
        {/* Board pane */}
        <section className="lab-board-col mx-auto w-full lg:mx-0 lg:flex-1 space-y-2">
          <div className="lab-board-wrapper flex justify-center my-1">
            <div className={`lab-board-inner relative aspect-square w-full min-w-0 board-theme-${userTheme ?? 'green'} ${layout === 'chesscom' ? '' : 'max-w-[640px]'}`}>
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
            </div>
          </div>

          <div className="lab-board-controls card p-2.5">
            {renderControlsDeck()}
          </div>

          <div className="lab-board-fen card space-y-2 p-3">
            {renderFenCard()}
          </div>
        </section>

        {/* Analysis pane */}
        <aside className="lab-side-col min-w-0 space-y-3 lg:w-[420px] lg:flex-initial lg:max-w-lg lg:min-h-0 lg:overflow-y-auto lg:pr-1">
          <div className="lab-sidebar-controls hidden lg:block card p-2.5">
            {renderControlsDeck()}
          </div>

          <div className="lab-sidebar-fen hidden lg:block card space-y-2 p-3">
            {renderFenCard()}
          </div>

          <div className="card p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-chesscom-500">
                {t('lab.engine', { defaultValue: 'Engine analysis' })}
              </h2>
              <button
                onClick={onAnalyze}
                disabled={analyzePending}
                className="btn-primary text-sm"
              >
                {analyzePending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />}
                {analyzePending
                  ? t('lab.analyzing', { defaultValue: 'Analyzing…' })
                  : t('lab.analyze', { defaultValue: 'Analyze' })}
              </button>
            </div>

            <div className="space-y-3">
              <Slider
                label={t('lab.depth', { defaultValue: 'Depth' })}
                value={depth}
                min={8}
                max={22}
                onChange={setDepth}
              />
              <Slider
                label={t('lab.lines', { defaultValue: 'Lines' })}
                value={lines}
                min={1}
                max={5}
                onChange={setLines}
              />
            </div>
          </div>

          {analyzePending ? (
            <div className="card flex items-center gap-2 p-4 text-sm text-chesscom-500">
              <Loader2 className="h-4 w-4 animate-spin" />
              {t('lab.crunching', { defaultValue: 'Crunching positions…' })}
            </div>
          ) : result && result.lines.length > 0 ? (
            <div className="card divide-y divide-chesscom-100 dark:divide-chesscom-700">
              {result.lines.map((line, i) => (
                <LineRow key={i} line={line} rank={i + 1} onPlay={onPlayLineMove} />
              ))}
              <div className="px-3 py-1.5 text-right text-[11px] text-chesscom-400">
                {t('lab.depthLabel', { defaultValue: 'depth' })} {result.depth}
              </div>
            </div>
          ) : analyzeError ? (
            <div className="card p-4 text-sm text-mistake">
              {t('lab.analyzeError', { defaultValue: 'Analysis failed. Is Stockfish configured?' })}
            </div>
          ) : (
            <div className="card p-4 text-center text-sm text-chesscom-500">
              {t('lab.idlePrompt', { defaultValue: 'Click Analyze to see what Stockfish thinks.' })}
            </div>
          )}

          <ThreatPanel
            fen={fen}
            currentCpWhite={(() => {
              const top = result?.lines?.[0];
              if (!top || result?.fen !== fen) return 0;
              const cp = top.mate != null ? (top.mate > 0 ? 10000 : -10000) : (top.cp ?? 0);
              return turn === 'white' ? cp : -cp;
            })()}
          />

          <ExplorerPanel fen={fen} />

          {history.length > 0 && (
            <div className="card overflow-hidden">
              <div className="flex items-center gap-2 border-b border-chesscom-200 px-3 py-2 dark:border-chesscom-700">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-chesscom-500">
                  {t('lab.moves', { defaultValue: 'Moves' })}
                </h2>
                <span className="text-[11px] text-chesscom-400">{history.length}</span>
              </div>
              <div className="max-h-60 overflow-y-auto p-2">
                <button
                  onClick={() => onGotoPly(0)}
                  className={`w-full rounded px-2 py-1 text-left text-xs font-mono tabular-nums ${
                    historyIndex === 0
                      ? 'bg-gold-500/15 text-chesscom-900 dark:text-chesscom-100'
                      : 'text-chesscom-500 hover:bg-chesscom-100/60 dark:hover:bg-chesscom-700/40'
                  }`}
                >
                  {t('lab.startPos', { defaultValue: 'Start' })}
                </button>
                {history.map((h, i) => {
                  const ply = i + 1;
                  const moveNum = Math.ceil(ply / 2);
                  const label = ply % 2 === 1 ? `${moveNum}. ${h.san}` : `${moveNum}… ${h.san}`;
                  const isActive = historyIndex === ply;
                  return (
                    <button
                      key={i}
                      onClick={() => onGotoPly(ply)}
                      className={`w-full rounded px-2 py-1 text-left text-xs font-mono tabular-nums ${
                        isActive
                          ? 'bg-gold-500/15 text-chesscom-900 dark:text-chesscom-100'
                          : 'text-chesscom-600 hover:bg-chesscom-100/60 dark:text-chesscom-200 dark:hover:bg-chesscom-700/40'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

function LineRow({ line, rank, onPlay }: { line: AnalyzeLine; rank: number; onPlay: (uci: string) => void }) {
  const evalLabel = formatEval(line.cp, line.mate);
  const evalTone =
    line.mate != null
      ? line.mate > 0
        ? 'text-board-dark'
        : 'text-mistake'
      : (line.cp ?? 0) >= 30
      ? 'text-board-dark'
      : (line.cp ?? 0) <= -30
      ? 'text-mistake'
      : 'text-chesscom-700 dark:text-chesscom-200';

  const tail = line.pv_san.slice(1);

  return (
    <div className="flex items-start gap-2 px-3 py-2 text-xs">
      <span className="mt-0.5 font-mono text-[11px] tabular-nums text-chesscom-400">{rank}.</span>
      <span className={`mt-0.5 w-12 shrink-0 font-mono text-xs tabular-nums ${evalTone}`}>
        {evalLabel}
      </span>
      <div className="min-w-0 flex-1">
        <button
          onClick={() => onPlay(line.uci)}
          className="font-mono font-semibold text-chesscom-900 hover:underline dark:text-chesscom-100"
          title={`Play ${line.pv_san[0] ?? line.uci}`}
        >
          {line.pv_san[0] ?? line.uci}
        </button>
        {tail.length > 0 && (
          <span className="ml-1.5 font-mono text-chesscom-500 break-words">
            {tail.join(' ')}
          </span>
        )}
      </div>
    </div>
  );
}

function formatEval(cp: number | null, mate: number | null): string {
  if (mate != null) {
    return mate > 0 ? `+M${mate}` : `-M${Math.abs(mate)}`;
  }
  if (cp == null) return '0.0';
  const val = cp / 100;
  return val > 0 ? `+${val.toFixed(1)}` : val.toFixed(1);
}

function Slider({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (n: number) => void;
}) {
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-xs text-chesscom-500">
        <span>{label}</span>
        <span className="font-mono tabular-nums">{value}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full"
      />
    </div>
  );
}
