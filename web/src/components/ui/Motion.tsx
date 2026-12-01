import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { clsx } from 'clsx';

export interface MotionBoxProps {
  as?: 'div' | 'section' | 'li';
  preset?: 'header-row' | 'fade-up' | 'tile-stagger' | 'list-item' | 'step-left' | 'step-right';
  index?: number;
  delay?: number;
  cardFlex?: boolean;
  children: ReactNode;
  className?: never;
}

const STAGGER_VARIANTS = {
  hidden: { opacity: 0, y: 8 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: 0.05 + i * 0.06, duration: 0.3, ease: 'easeOut' as const },
  }),
};

export function MotionBox({
  as = 'div',
  preset = 'fade-up',
  index = 0,
  delay,
  cardFlex = false,
  children,
}: MotionBoxProps) {
  if (as === 'li') {
    return (
      <motion.li
        initial={{ opacity: 0, x: -6 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: index * 0.03 }}
      >
        {children}
      </motion.li>
    );
  }

  if (as === 'section') {
    const cls = clsx(cardFlex && 'card flex items-start gap-3 p-5');
    return (
      <motion.section
        initial={{ opacity: 0, y: preset === 'tile-stagger' ? 8 : 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: delay ?? (preset === 'tile-stagger' ? 0.08 + index * 0.06 : undefined), duration: 0.3 }}
        className={cls || undefined}
      >
        {children}
      </motion.section>
    );
  }

  if (preset === 'tile-stagger') {
    return (
      <motion.div initial="hidden" animate="show" custom={index} variants={STAGGER_VARIANTS}>
        {children}
      </motion.div>
    );
  }

  if (preset === 'step-left' || preset === 'step-right') {
    const dir = preset === 'step-left' ? -8 : 8;
    return (
      <motion.div
        initial={{ opacity: 0, x: dir }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -dir }}
        className="space-y-4"
      >
        {children}
      </motion.div>
    );
  }

  const cls = clsx(
    preset === 'header-row' && 'flex flex-wrap items-end justify-between gap-3',
  );
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={cls || undefined}
    >
      {children}
    </motion.div>
  );
}
