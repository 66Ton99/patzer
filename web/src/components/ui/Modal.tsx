import type { ReactNode } from 'react';
import { clsx } from 'clsx';
import { Icon } from './Icon';

export interface ModalProps {
  title: ReactNode;
  onClose: () => void;
  closeLabel?: string;
  scrollable?: boolean;
  children: ReactNode;
  className?: never;
}

export function Modal({
  title,
  onClose,
  closeLabel,
  scrollable = false,
  children,
}: ModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className={clsx('card w-full max-w-md p-6', scrollable && 'max-h-full overflow-y-auto')}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">{title}</h2>
          <button onClick={onClose} className="btn-ghost p-1.5" aria-label={closeLabel}>
            <Icon name="X" size="md" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
