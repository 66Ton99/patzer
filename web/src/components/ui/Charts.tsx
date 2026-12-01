import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { clsx } from 'clsx';
import { Icon } from './Icon';

export type MoveQualityKind =
  | 'brilliant'
  | 'great'
  | 'best'
  | 'excellent'
  | 'good'
  | 'book'
  | 'inaccuracy'
  | 'mistake'
  | 'miss'
  | 'blunder';

const QUALITY_BAR: Record<MoveQualityKind, string> = {
  brilliant: 'bg-move-brilliant',
  great: 'bg-move-great',
  best: 'bg-move-best',
  excellent: 'bg-move-excellent',
  good: 'bg-move-good',
  book: 'bg-move-book',
  inaccuracy: 'bg-move-inaccuracy',
  mistake: 'bg-move-mistake',
  miss: 'bg-move-miss',
  blunder: 'bg-move-blunder',
};

const QUALITY_TEXT: Record<MoveQualityKind, string> = {
  brilliant: 'text-move-brilliant',
  great: 'text-move-great',
  best: 'text-move-best',
  excellent: 'text-move-excellent',
  good: 'text-move-good',
  book: 'text-move-book',
  inaccuracy: 'text-move-inaccuracy',
  mistake: 'text-move-mistake',
  miss: 'text-move-miss',
  blunder: 'text-move-blunder',
};

export interface QualityBarRowProps {
  kind: MoveQualityKind;
  symbol: string;
  label: string;
  count: number;
  pct: number;
  share: string;
  className?: never;
}

export function QualityBarRow({ kind, symbol, label, count, pct, share }: QualityBarRowProps) {
  return (
    <div className="flex items-center gap-2 text-xs">
      <span className={clsx('w-6 shrink-0 text-center font-mono font-bold', QUALITY_TEXT[kind])}>{symbol}</span>
      <span className="w-28 shrink-0 truncate text-chesscom-700 dark:text-chesscom-200">{label}</span>
      <div className="h-2 flex-1 overflow-hidden rounded-full bg-chesscom-100 dark:bg-chesscom-700/60">
        <div className={clsx('h-full rounded-full', QUALITY_BAR[kind])} style={{ width: `${pct}%` }} />
      </div>
      <span className="w-10 shrink-0 text-right font-mono tabular-nums text-chesscom-900 dark:text-chesscom-100">{count}</span>
      <span className="w-10 shrink-0 text-right font-mono tabular-nums text-chesscom-400">{share}</span>
    </div>
  );
}

export interface BrilliantMoveRowProps {
  to: string;
  moveLabel: ReactNode;
  opponentLabel: string;
  dateLabel: string;
  className?: never;
}

export function BrilliantMoveRow({ to, moveLabel, opponentLabel, dateLabel }: BrilliantMoveRowProps) {
  return (
    <li>
      <Link
        to={to}
        className="group flex items-center gap-2 rounded-md px-2 py-1.5 text-xs hover:bg-chesscom-100 dark:hover:bg-chesscom-700/40"
      >
        <span className="font-mono font-semibold text-move-brilliant">{moveLabel}</span>
        <span className="truncate text-chesscom-600 dark:text-chesscom-300">{opponentLabel}</span>
        <span className="ml-auto shrink-0 text-chesscom-400">{dateLabel}</span>
        <Icon name="ChevronRight" size="sm" shrink tone="muted" nudgeOnGroupHover />
      </Link>
    </li>
  );
}

export interface PhaseStatBoxProps {
  label: string;
  value: number;
  className?: never;
}

export function PhaseStatBox({ label, value }: PhaseStatBoxProps) {
  const tone = value >= 80 ? 'text-board-dark' : value >= 60 ? 'text-gold-600' : 'text-mistake';
  return (
    <div className="rounded-md bg-chesscom-50/70 px-3 py-3 text-center dark:bg-chesscom-900/40">
      <div className="text-[11px] uppercase tracking-wide text-chesscom-500">{label}</div>
      <div className={clsx('mt-0.5 font-mono text-2xl font-bold tabular-nums', tone)}>
        {value.toFixed(1)}
        <span className="text-xs opacity-70">%</span>
      </div>
    </div>
  );
}

export interface WdlBarProps {
  winPct: number;
  drawPct: number;
  className?: never;
}

export function WdlBar({ winPct, drawPct }: WdlBarProps) {
  return (
    <div className="flex h-2 w-full overflow-hidden rounded-full bg-chesscom-100 dark:bg-chesscom-900">
      <div className="h-full bg-board-dark" style={{ width: `${winPct}%` }} />
      <div className="h-full bg-chesscom-300 dark:bg-chesscom-600" style={{ width: `${drawPct}%` }} />
      <div className="h-full bg-mistake/80" style={{ width: `${100 - winPct - drawPct}%` }} />
    </div>
  );
}

export interface HeatmapCellItem {
  date: string;
  games: number;
  tooltip: string;
}

export interface ActivityHeatmapChartProps {
  cells: HeatmapCellItem[];
  max: number;
  lessLabel: string;
  moreLabel: string;
  className?: never;
}

function heatmapTone(games: number, max: number): string {
  if (games === 0) return 'fill-chesscom-100 dark:fill-chesscom-900';
  const ratio = games / Math.max(1, max);
  if (ratio < 0.25) return 'fill-board-dark/30';
  if (ratio < 0.5) return 'fill-board-dark/55';
  if (ratio < 0.75) return 'fill-board-dark/75';
  return 'fill-board-dark';
}

export function ActivityHeatmapChart({ cells, max, lessLabel, moreLabel }: ActivityHeatmapChartProps) {
  const cellSize = 11;
  const cellGap = 2;
  const cols = 53;
  const rows = 7;
  const W = cols * (cellSize + cellGap);
  const H = rows * (cellSize + cellGap);

  return (
    <>
      <div className="overflow-x-auto">
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="block">
          {cells.map((c, i) => {
            const col = Math.floor(i / 7);
            const row = i % 7;
            const x = col * (cellSize + cellGap);
            const y = row * (cellSize + cellGap);
            return (
              <rect
                key={c.date}
                x={x}
                y={y}
                width={cellSize}
                height={cellSize}
                rx={2}
                className={heatmapTone(c.games, max)}
              >
                <title>{c.tooltip}</title>
              </rect>
            );
          })}
        </svg>
      </div>
      <div className="mt-2 flex items-center justify-end gap-1.5 text-[11px] text-chesscom-400">
        <span>{lessLabel}</span>
        <span className="h-2.5 w-2.5 rounded-sm bg-chesscom-100 dark:bg-chesscom-900" />
        <span className="h-2.5 w-2.5 rounded-sm bg-board-dark/30" />
        <span className="h-2.5 w-2.5 rounded-sm bg-board-dark/55" />
        <span className="h-2.5 w-2.5 rounded-sm bg-board-dark/75" />
        <span className="h-2.5 w-2.5 rounded-sm bg-board-dark" />
        <span>{moreLabel}</span>
      </div>
    </>
  );
}

export interface TrajectoryLegendDotProps {
  color: string;
  label: string;
  className?: never;
}

export function TrajectoryLegendDot({ color, label }: TrajectoryLegendDotProps) {
  return (
    <span className="inline-flex items-center gap-1">
      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />
      <span>{label}</span>
    </span>
  );
}

export interface TrajectorySeriesItem {
  key: string;
  color: string;
  points: { t: string; r: number; tooltip: string }[];
}

export interface RatingTrajectoryChartProps {
  series: TrajectorySeriesItem[];
  className?: never;
}

export function RatingTrajectoryChart({ series }: RatingTrajectoryChartProps) {
  const all = series.flatMap((s) => s.points.map((p) => p.r));
  let min = Math.min(...all);
  let max = Math.max(...all);
  if (min === max) {
    min -= 50;
    max += 50;
  }
  const pad = Math.max(20, Math.round((max - min) * 0.08));
  min -= pad;
  max += pad;

  const W = 480;
  const H = 140;
  const padX = 28;
  const padY = 14;
  const xs = series.flatMap((s) => s.points.map((p) => new Date(p.t).getTime()));
  const tMin = Math.min(...xs);
  const tMax = Math.max(...xs);
  const xScale = (t: number) => padX + ((t - tMin) / Math.max(1, tMax - tMin)) * (W - 2 * padX);
  const yScale = (r: number) => H - padY - ((r - min) / (max - min)) * (H - 2 * padY);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
      {[min, (min + max) / 2, max].map((v, i) => (
        <g key={i}>
          <line
            x1={padX}
            x2={W - padX}
            y1={yScale(v)}
            y2={yScale(v)}
            className="stroke-chesscom-200 dark:stroke-chesscom-700"
            strokeWidth={0.5}
            strokeDasharray="2 3"
          />
          <text x={padX - 4} y={yScale(v) + 3} textAnchor="end" fontSize={9} className="fill-chesscom-400">
            {Math.round(v)}
          </text>
        </g>
      ))}
      {series.map((s) => {
        const path = s.points
          .map((p, i) => `${i === 0 ? 'M' : 'L'}${xScale(new Date(p.t).getTime()).toFixed(1)},${yScale(p.r).toFixed(1)}`)
          .join(' ');
        return (
          <g key={s.key}>
            <path d={path} fill="none" stroke={s.color} strokeWidth={1.5} />
            {s.points.map((p, i) => (
              <circle key={i} cx={xScale(new Date(p.t).getTime())} cy={yScale(p.r)} r={1.6} fill={s.color}>
                <title>{p.tooltip}</title>
              </circle>
            ))}
          </g>
        );
      })}
    </svg>
  );
}

export interface AccuracyTrendPointItem {
  acc: number;
  result: string | null;
  tooltip: string;
}

export interface AccuracyTrendChartProps {
  points: AccuracyTrendPointItem[];
  avg: number;
  className?: never;
}

export function AccuracyTrendChart({ points, avg }: AccuracyTrendChartProps) {
  const W = 480;
  const H = 140;
  const padX = 28;
  const padY = 14;
  const xMin = 0;
  const xMax = Math.max(1, points.length - 1);
  const yMin = 0;
  const yMax = 100;
  const xScale = (i: number) => padX + ((i - xMin) / Math.max(1, xMax - xMin)) * (W - 2 * padX);
  const yScale = (v: number) => H - padY - ((v - yMin) / (yMax - yMin)) * (H - 2 * padY);
  const path = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${xScale(i).toFixed(1)},${yScale(p.acc).toFixed(1)}`).join(' ');

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
      {[0, 50, 100].map((v) => (
        <line
          key={v}
          x1={padX}
          x2={W - padX}
          y1={yScale(v)}
          y2={yScale(v)}
          className="stroke-chesscom-200 dark:stroke-chesscom-700"
          strokeWidth={0.5}
          strokeDasharray="2 3"
        />
      ))}
      <line
        x1={padX}
        x2={W - padX}
        y1={yScale(avg)}
        y2={yScale(avg)}
        stroke="#e0a02b"
        strokeWidth={0.7}
        strokeDasharray="3 3"
        opacity={0.7}
      />
      <path d={path} fill="none" stroke="#769656" strokeWidth={1.5} />
      {points.map((p, i) => (
        <circle
          key={i}
          cx={xScale(i)}
          cy={yScale(p.acc)}
          r={1.8}
          fill={p.result === 'win' ? '#769656' : p.result === 'loss' ? '#c63b3a' : '#6c7a89'}
        >
          <title>{p.tooltip}</title>
        </circle>
      ))}
      <text x={padX - 4} y={yScale(0) + 3} textAnchor="end" fontSize={9} className="fill-chesscom-400">
        0
      </text>
      <text x={padX - 4} y={yScale(50) + 3} textAnchor="end" fontSize={9} className="fill-chesscom-400">
        50
      </text>
      <text x={padX - 4} y={yScale(100) + 3} textAnchor="end" fontSize={9} className="fill-chesscom-400">
        100
      </text>
    </svg>
  );
}

export interface AchievementCardProps {
  icon: string;
  title: string;
  description: string;
  unlocked: boolean;
  progress: number;
  target: number;
  unlockedAtLabel?: string | null;
  className?: never;
}

export function AchievementCard({
  icon,
  title,
  description,
  unlocked,
  progress,
  target,
  unlockedAtLabel,
}: AchievementCardProps) {
  const pct = Math.min(100, Math.round((progress / Math.max(1, target)) * 100));
  return (
    <div
      className={clsx(
        'rounded-lg border p-3 transition-colors',
        unlocked
          ? 'border-gold-500/40 bg-gold-500/5 ring-1 ring-gold-500/30'
          : 'border-chesscom-200 bg-chesscom-50/40 opacity-70 dark:border-chesscom-700 dark:bg-chesscom-900/40',
      )}
    >
      <div className="flex items-start gap-2">
        <div
          className={clsx(
            'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg',
            unlocked ? 'bg-gold-500/15 text-gold-600' : 'bg-chesscom-100 text-chesscom-400 dark:bg-chesscom-800',
          )}
        >
          {unlocked ? <Icon name={icon} fallback="Award" size="md" /> : <Icon name="Lock" size="md" />}
        </div>
        <div className="min-w-0 flex-1">
          <div className="truncate text-xs font-semibold">{title}</div>
          <div className="mt-0.5 line-clamp-2 text-[11px] text-chesscom-500">{description}</div>
        </div>
      </div>
      <div className="mt-2 flex items-center gap-2">
        <div className="h-1 flex-1 overflow-hidden rounded-full bg-chesscom-100 dark:bg-chesscom-900">
          <div className={clsx('h-full', unlocked ? 'bg-gold-500' : 'bg-board-dark/50')} style={{ width: `${pct}%` }} />
        </div>
        <span className="font-mono text-[11px] tabular-nums text-chesscom-500">
          {progress}/{target}
        </span>
      </div>
      {unlockedAtLabel && <div className="mt-1 text-[11px] text-chesscom-400">{unlockedAtLabel}</div>}
    </div>
  );
}
