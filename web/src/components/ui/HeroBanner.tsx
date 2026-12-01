import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { clsx } from 'clsx';
import { Icon } from './Icon';

const CHESS_PATTERN_URL =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 2 2' shape-rendering='crispEdges'><rect width='2' height='2' fill='%23ffffff' opacity='0'/><rect x='1' width='1' height='1' fill='%23ffffff'/><rect y='1' width='1' height='1' fill='%23ffffff'/></svg>\")";

export interface HeroBannerProps {
  padding?: 'profile' | 'home' | 'learn';
  checkerPattern?: boolean;
  children: ReactNode;
  className?: never;
}

export function HeroBanner({
  padding = 'profile',
  checkerPattern = false,
  children,
}: HeroBannerProps) {
  const cls = clsx(
    'relative overflow-hidden rounded-2xl bg-gradient-to-br from-chesscom-900 via-[#3b4c2f] to-board-dark text-white shadow-lift',
    (padding === 'home' || padding === 'learn') && 'isolate',
    padding === 'profile' && 'p-6 sm:p-7',
    padding === 'learn' && 'p-6 sm:p-8',
  );

  return (
    <motion.section
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={
        padding === 'profile'
          ? { duration: 0.3 }
          : { duration: 0.35, ease: 'easeOut' }
      }
      className={cls}
    >
      {checkerPattern && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.08] [mask-image:radial-gradient(ellipse_at_top_right,black_30%,transparent_75%)]"
          style={{
            backgroundImage: CHESS_PATTERN_URL,
            backgroundSize: '56px 56px',
          }}
        />
      )}
      {padding === 'home' ? (
        <div className="relative grid gap-6 p-6 sm:p-8 md:grid-cols-[1fr_auto] md:items-end">
          {children}
        </div>
      ) : (
        children
      )}
    </motion.section>
  );
}

export interface HeroStatProps {
  value: string;
  label: string;
  icon?: string;
  inlineLabel?: boolean;
  glow?: boolean;
  className?: never;
}

export function HeroStat({ value, label, icon, inlineLabel = false, glow = false }: HeroStatProps) {
  return (
    <span className="inline-flex items-baseline gap-1.5">
      <span className={clsx('font-mono text-xl font-semibold tabular-nums', glow ? 'text-gold-300' : 'text-white')}>
        {value}
      </span>
      <span className={clsx((icon || inlineLabel) && 'inline-flex items-center gap-1', 'text-xs uppercase tracking-wider text-white/55')}>
        {icon && <Icon name={icon} size="xs" />}
        {label}
      </span>
    </span>
  );
}
