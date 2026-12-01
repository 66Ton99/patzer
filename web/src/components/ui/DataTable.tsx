import type { ReactNode } from 'react';
import { clsx } from 'clsx';

export interface DataTableColumn {
  key: string;
  label?: ReactNode;
  align?: 'left' | 'center' | 'right';
  nowrap?: boolean;
  title?: string;
}

export interface DataTableProps {
  variant?: 'users' | 'models' | 'openings';
  columns: readonly DataTableColumn[];
  children: ReactNode;
  className?: never;
}

export function DataTable({
  variant = 'users',
  columns,
  children,
}: DataTableProps) {
  const tableCls = clsx(
    'w-full',
    variant === 'users' && 'text-sm',
    variant === 'models' && 'text-xs',
    variant === 'openings' && 'min-w-[28rem] text-xs',
  );

  const theadCls = clsx(
    variant === 'users' && 'bg-ink-50 text-xs uppercase tracking-wide text-ink-500 dark:bg-ink-900',
    variant === 'models' && 'bg-ink-50 text-[11px] uppercase tracking-wider text-ink-500 dark:bg-ink-900',
    variant === 'openings' && 'bg-chesscom-50/50 text-[11px] uppercase tracking-wide text-chesscom-500 dark:bg-chesscom-900/40',
  );

  const padCls =
    variant === 'users' ? 'px-4 py-2' : variant === 'models' ? 'px-3 py-2' : '';

  const table = (
    <table className={tableCls}>
      <thead className={theadCls}>
        <tr>
          {columns.map((col, idx) => {
            const cellPad =
              variant === 'openings'
                ? idx === 0
                  ? 'px-3 py-1.5'
                  : 'px-2 py-1.5'
                : padCls;
            const thCls = clsx(
              col.nowrap && 'whitespace-nowrap',
              cellPad,
              col.align === 'left' && 'text-left',
              col.align === 'center' && 'text-center',
              col.align === 'right' && 'text-right',
            );
            return (
              <th key={col.key} className={thCls} title={col.title}>
                {col.label}
              </th>
            );
          })}
        </tr>
      </thead>
      <tbody>{children}</tbody>
    </table>
  );

  if (variant === 'users') {
    return <div className="card overflow-hidden">{table}</div>;
  }
  if (variant === 'models') {
    return (
      <div className="overflow-hidden rounded-xl border border-ink-200 dark:border-ink-700">
        {table}
      </div>
    );
  }
  return <div className="overflow-x-auto">{table}</div>;
}

export interface TableRowProps {
  variant?: 'ink' | 'chesscom';
  children: ReactNode;
  className?: never;
}

export function TableRow({ variant = 'ink', children }: TableRowProps) {
  const cls =
    variant === 'chesscom'
      ? 'border-t border-chesscom-100 dark:border-chesscom-700/60'
      : 'border-t border-ink-100 dark:border-ink-800';
  return <tr className={cls}>{children}</tr>;
}

export interface TableCellProps {
  pad?: 'users' | 'models' | 'openings-first' | 'openings';
  align?: 'left' | 'center' | 'right';
  mono?: boolean;
  tabular?: boolean;
  uppercase?: boolean;
  capitalize?: boolean;
  truncate?: boolean;
  nowrap?: boolean;
  size?: 'xs';
  tone?: 'default' | 'ink-500';
  title?: string;
  children?: ReactNode;
  className?: never;
}

export function TableCell({
  pad = 'users',
  align,
  mono = false,
  tabular = false,
  uppercase = false,
  capitalize = false,
  truncate = false,
  nowrap = false,
  size,
  tone = 'default',
  title,
  children,
}: TableCellProps) {
  const cls = clsx(
    nowrap && 'whitespace-nowrap',
    pad === 'users' && 'px-4 py-2',
    pad === 'models' && 'px-3 py-2',
    pad === 'openings-first' && 'px-3 py-1.5',
    pad === 'openings' && 'px-2 py-1.5',
    align === 'left' && 'text-left',
    align === 'center' && 'text-center',
    align === 'right' && 'text-right',
    mono && 'font-mono',
    tabular && 'tabular-nums',
    uppercase && 'uppercase',
    capitalize && 'capitalize',
    size === 'xs' && 'text-xs',
    truncate && 'truncate',
    tone === 'ink-500' && 'text-ink-500',
  );
  return (
    <td className={cls || undefined} title={title}>
      {children}
    </td>
  );
}
