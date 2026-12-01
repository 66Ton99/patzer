import { clsx } from 'clsx';
import { motion } from 'framer-motion';

export type ProgressTone = 'board' | 'board-dim' | 'gold' | 'muted' | 'mistake';

const FILL_CLASSES: Record<ProgressTone, string> = {
  board: 'bg-board-dark',
  'board-dim': 'bg-board-dark/50',
  gold: 'bg-gold-500',
  muted: 'bg-chesscom-400',
  mistake: 'bg-mistake/70',
};

export interface ProgressBarProps {
  value: number;
  tone?: ProgressTone;
  height?: '1' | '1.5' | '2';
  track?: 'default' | 'soft' | 'white';
  flex1?: boolean;
  topMargin?: '0.5' | '3';
  animated?: boolean;
  motionFill?: 'plan' | 'learn';
  roundedFill?: boolean;
  customColor?: string;
  className?: never;
}

export function ProgressBar({
  value,
  tone = 'board',
  height = '2',
  track = 'default',
  flex1 = false,
  topMargin,
  animated = false,
  motionFill,
  roundedFill = false,
  customColor,
}: ProgressBarProps) {
  const pct = Math.max(0, Math.min(100, value));
  const trackCls = clsx(
    topMargin === '0.5' && 'mt-0.5',
    topMargin === '3' && 'mt-3',
    height === '1' && 'h-1',
    height === '1.5' && 'h-1.5',
    height === '2' && 'h-2',
    flex1 && 'flex-1',
    'overflow-hidden rounded-full',
    track === 'default' && 'bg-chesscom-100 dark:bg-chesscom-900',
    track === 'soft' && 'bg-chesscom-100 dark:bg-chesscom-700',
    track === 'white' && 'bg-white/15',
  );
  const fillCls = clsx(
    'h-full',
    roundedFill && 'rounded-full',
    animated && 'transition-all',
    !customColor && FILL_CLASSES[tone],
  );
  return (
    <div className={trackCls}>
      {motionFill ? (
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={
            motionFill === 'plan'
              ? { delay: 0.4, duration: 0.6, ease: 'easeOut' }
              : { delay: 0.3, duration: 0.7, ease: 'easeOut' }
          }
          className={fillCls}
        />
      ) : (
        <div
          className={fillCls}
          style={
            customColor
              ? { width: `${pct}%`, backgroundColor: customColor }
              : { width: `${pct}%` }
          }
        />
      )}
    </div>
  );
}
