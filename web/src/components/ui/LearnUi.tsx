import { clsx } from 'clsx';
import { motion } from 'framer-motion';
import LessonIcon, { PieceIcon } from '../learn/LessonIcon';
import type { LevelId } from '../../learn/types';
import { Icon } from './Icon';

export interface LearnAllDoneBadgeProps {
  label: string;
  className?: never;
}

export function LearnAllDoneBadge({ label }: LearnAllDoneBadgeProps) {
  return (
    <div className="mt-5 inline-flex items-center gap-2 rounded-md bg-white/10 px-4 py-2 text-sm font-semibold">
      <Icon name="Trophy" size="md" tone="gold-300" /> {label}
    </div>
  );
}

export interface LearnHeroProgressCardProps {
  piece: string;
  yourLevelLabel: string;
  levelLabel: string;
  totalStars: number;
  doneLabel: string;
  pct: number;
  toNextLevelLabel: string;
  starsExplainedLabel: string;
  className?: never;
}

export function LearnHeroProgressCard({
  piece,
  yourLevelLabel,
  levelLabel,
  totalStars,
  doneLabel,
  pct,
  toNextLevelLabel,
  starsExplainedLabel,
}: LearnHeroProgressCardProps) {
  return (
    <div className="rounded-xl bg-white/10 p-4 backdrop-blur">
      <div className="flex items-center gap-3">
        <motion.div
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.15, type: 'spring', stiffness: 260, damping: 16 }}
          className="flex h-14 w-14 items-center justify-center rounded-full bg-gold-500/20 ring-2 ring-gold-500/70"
        >
          <PieceIcon piece={piece} className="h-10 w-10" />
        </motion.div>
        <div className="min-w-0 flex-1">
          <div className="text-xs uppercase tracking-[0.16em] text-white/55">{yourLevelLabel}</div>
          <div className="text-xl font-bold">{levelLabel}</div>
        </div>
        <div className="text-right">
          <div className="flex items-center justify-end gap-1 font-mono text-xl font-semibold tabular-nums">
            <Icon name="Star" size="md" filled="gold" tone="gold-300" /> {totalStars}
          </div>
          <div className="text-[11px] text-white/55">{doneLabel}</div>
        </div>
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/15">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ delay: 0.3, duration: 0.7, ease: 'easeOut' }}
          className="h-full rounded-full bg-gold-500"
        />
      </div>
      <div className="mt-1.5 text-[11px] text-white/60">{toNextLevelLabel}</div>
      <div className="mt-2 border-t border-white/10 pt-2 text-[11px] leading-relaxed text-white/60">
        {starsExplainedLabel}
      </div>
    </div>
  );
}

export interface LearnLevelHeaderProps {
  colorSolid: string;
  title: string;
  description: string;
  doneLabel: string;
  className?: never;
}

export function LearnLevelHeader({ colorSolid, title, description, doneLabel }: LearnLevelHeaderProps) {
  return (
    <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
      <div className="flex items-center gap-2.5">
        <span className="h-6 w-1.5 rounded-full" style={{ backgroundColor: colorSolid }} />
        <div>
          <h2 className="text-lg font-bold tracking-tight">{title}</h2>
          <p className="text-xs text-chesscom-500">{description}</p>
        </div>
      </div>
      <span className="font-mono text-xs tabular-nums text-chesscom-500">{doneLabel}</span>
    </div>
  );
}

export interface LearnCourseTileProps {
  icon: string;
  level: LevelId;
  colorSolid: string;
  title: string;
  description: string;
  done: number;
  total: number;
  stars: number;
  maxStars: number;
  doneLabel: string;
  onClick: () => void;
  className?: never;
}

export function LearnCourseTile({
  icon,
  level,
  colorSolid,
  title,
  description,
  done,
  total,
  stars,
  maxStars,
  doneLabel,
  onClick,
}: LearnCourseTileProps) {
  const complete = done === total;
  return (
    <button onClick={onClick} className="card-hover flex flex-col p-4 text-left">
      <div className="flex items-start gap-3">
        <LessonIcon icon={icon} level={level} done={complete} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 text-sm font-semibold text-chesscom-900 dark:text-chesscom-100">
            <span className="truncate">{title}</span>
            {complete && <Icon name="Check" size="md" shrink tone="green" />}
          </div>
          <p className="mt-0.5 line-clamp-2 text-xs text-chesscom-500">{description}</p>
        </div>
      </div>
      <div className="mt-auto pt-3">
        <div className="h-1.5 overflow-hidden rounded-full bg-chesscom-100 dark:bg-chesscom-700">
          <div
            className="h-full rounded-full transition-all"
            style={{ width: `${(done / total) * 100}%`, backgroundColor: colorSolid }}
          />
        </div>
        <div className="mt-1.5 flex items-center justify-between text-[11px] text-chesscom-500">
          <span>{doneLabel}</span>
          <span className="flex items-center gap-0.5 font-mono tabular-nums">
            <Icon name="Star" size="xs" filled="gold" tone="gold-600" /> {stars}/{maxStars}
          </span>
        </div>
      </div>
    </button>
  );
}

export interface LearnCourseHeaderProps {
  icon: string;
  level: LevelId;
  colorSolid: string;
  colorText: string;
  levelTitle: string;
  title: string;
  description: string;
  done: number;
  total: number;
  stars: number;
  maxStars: number;
  className?: never;
}

export function LearnCourseHeader({
  icon,
  level,
  colorSolid,
  colorText,
  levelTitle,
  title,
  description,
  done,
  total,
  stars,
  maxStars,
}: LearnCourseHeaderProps) {
  return (
    <header className="card overflow-hidden">
      <div className="h-1.5" style={{ backgroundColor: colorSolid }} />
      <div className="flex items-start gap-4 p-5">
        <LessonIcon icon={icon} level={level} size="lg" done={done === total} />
        <div className="min-w-0 flex-1">
          <div className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: colorText }}>
            {levelTitle}
          </div>
          <h1 className="text-xl font-bold tracking-tight">{title}</h1>
          <p className="mt-1 text-sm text-chesscom-500">{description}</p>
          <div className="mt-3 flex items-center gap-3 text-xs text-chesscom-500">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-chesscom-100 dark:bg-chesscom-700">
              <div
                className="h-full rounded-full"
                style={{ width: `${(done / total) * 100}%`, backgroundColor: colorSolid }}
              />
            </div>
            <span className="font-mono tabular-nums">
              {done}/{total}
            </span>
            <span className="flex items-center gap-0.5 font-mono tabular-nums">
              <Icon name="Star" size="xs" filled="gold" tone="gold-600" /> {stars}/{maxStars}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}

export interface LearnLessonRowProps {
  index: number;
  icon: string;
  level: LevelId;
  title: string;
  description: string;
  tasksLabel: string;
  atStepLabel?: string | null;
  complete: boolean;
  inProgress: boolean;
  isNext: boolean;
  stars: number;
  starsAriaLabel: string;
  actionLabel: string;
  onClick: () => void;
  className?: never;
}

export function LearnLessonRow({
  index,
  icon,
  level,
  title,
  description,
  tasksLabel,
  atStepLabel,
  complete,
  inProgress,
  isNext,
  stars,
  starsAriaLabel,
  actionLabel,
  onClick,
}: LearnLessonRowProps) {
  return (
    <motion.li
      initial={{ opacity: 0, x: -6 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.03 }}
    >
      <button
        onClick={onClick}
        className={clsx(
          'card-hover flex w-full items-center gap-3 p-3 text-left sm:p-4',
          isNext && 'ring-2 ring-gold-500/70',
        )}
      >
        <div className="relative">
          <LessonIcon icon={icon} level={level} done={complete} />
          {complete && (
            <span className="absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-green-500 text-white ring-2 ring-white dark:ring-chesscom-800">
              <Icon name="Check" size="xs" />
            </span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-[11px] tabular-nums text-chesscom-400">{index + 1}</span>
            <span className="truncate text-sm font-semibold text-chesscom-900 dark:text-chesscom-100">{title}</span>
          </div>
          <p className="mt-0.5 line-clamp-2 text-xs text-chesscom-500">{description}</p>
          <div className="mt-1 flex items-center gap-2 text-[11px] text-chesscom-400">
            <span>{tasksLabel}</span>
            {atStepLabel && <span className="text-gold-700 dark:text-gold-300">· {atStepLabel}</span>}
          </div>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1.5">
          <div className="flex" role="img" aria-label={starsAriaLabel}>
            {[1, 2, 3].map((n) => (
              <Icon
                key={n}
                name="Star"
                size="md"
                filled={n <= stars ? 'gold' : undefined}
                tone={n <= stars ? 'gold-600' : 'chesscom-200'}
              />
            ))}
          </div>
          <span
            className={clsx(
              'inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold',
              isNext
                ? 'bg-green-500 text-white'
                : 'bg-chesscom-100 text-chesscom-700 dark:bg-chesscom-700 dark:text-chesscom-200',
            )}
          >
            <Icon name={inProgress ? 'Play' : complete ? 'RotateCcw' : 'Play'} size="xs" />
            {actionLabel}
          </span>
        </div>
      </button>
    </motion.li>
  );
}
