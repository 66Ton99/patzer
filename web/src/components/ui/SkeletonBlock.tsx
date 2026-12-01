import { clsx } from 'clsx';

export type SkeletonHeight = '2' | '3' | '4' | '7' | '10' | '28' | '32' | '40' | '72px' | '60vh' | 'square';
export type SkeletonWidth = 'full' | '40' | '48' | '72' | '1/3' | '1/4' | '10';

const HEIGHT_CLASSES: Record<SkeletonHeight, string> = {
  '2': 'h-2',
  '3': 'h-3',
  '4': 'h-4',
  '7': 'h-7',
  '10': 'h-10',
  '28': 'h-28',
  '32': 'h-32',
  '40': 'h-40',
  '72px': 'h-[72px]',
  '60vh': 'h-[60vh]',
  square: 'aspect-square',
};

const WIDTH_CLASSES: Record<SkeletonWidth, string> = {
  full: '',
  '40': 'w-40',
  '48': 'w-48',
  '72': 'w-72',
  '1/3': 'w-1/3',
  '1/4': 'w-1/4',
  '10': 'w-10',
};

export interface SkeletonBlockProps {
  height: SkeletonHeight;
  width?: SkeletonWidth;
  rounded?: 'default' | 'lg' | 'xl' | '2xl';
  tone?: 'medium' | 'soft';
  pulse?: boolean;
  className?: never;
}

export function SkeletonBlock({
  height,
  width = 'full',
  rounded = 'default',
  tone = 'medium',
  pulse = false,
}: SkeletonBlockProps) {
  const cls = clsx(
    HEIGHT_CLASSES[height],
    WIDTH_CLASSES[width],
    pulse && 'animate-pulse',
    rounded === 'default' && 'rounded',
    rounded === 'lg' && 'rounded-lg',
    rounded === 'xl' && 'rounded-xl',
    rounded === '2xl' && 'rounded-2xl',
    tone === 'medium'
      ? 'bg-chesscom-200 dark:bg-chesscom-700'
      : 'bg-chesscom-100 dark:bg-chesscom-800',
  );
  return <div className={cls} />;
}
