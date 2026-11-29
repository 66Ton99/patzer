import { useEffect, useState, useCallback } from 'react';
import { useAuth, type BoardLayout } from '../state/auth';
import { api } from '../api';

export const LAYOUT_STORAGE_KEY = 'patzer.board_layout';
export const VALID_LAYOUTS: BoardLayout[] = ['patzer', 'chesscom', 'lichess'];

export function isValidLayout(val: unknown): val is BoardLayout {
  return typeof val === 'string' && VALID_LAYOUTS.includes(val as BoardLayout);
}

export function getStoredLayout(): BoardLayout {
  try {
    const raw = localStorage.getItem(LAYOUT_STORAGE_KEY);
    if (isValidLayout(raw)) return raw;
  } catch {
    /* ignore */
  }
  return 'patzer';
}

export function setStoredLayout(layout: BoardLayout): void {
  try {
    localStorage.setItem(LAYOUT_STORAGE_KEY, layout);
    window.dispatchEvent(new CustomEvent('patzer-layout-change', { detail: layout }));
  } catch {
    /* ignore */
  }
}

export function useBoardLayout(): [BoardLayout, (next: BoardLayout) => Promise<void>] {
  const { user, refresh } = useAuth();
  const [layout, setLocalLayout] = useState<BoardLayout>(() => {
    if (user?.profile?.board_layout && isValidLayout(user.profile.board_layout)) {
      return user.profile.board_layout;
    }
    return getStoredLayout();
  });

  // Sync if user profile loads or changes with a board_layout
  useEffect(() => {
    if (user?.profile?.board_layout && isValidLayout(user.profile.board_layout)) {
      setLocalLayout(user.profile.board_layout);
      try {
        localStorage.setItem(LAYOUT_STORAGE_KEY, user.profile.board_layout);
      } catch {
        /* ignore */
      }
    }
  }, [user?.profile?.board_layout]);

  // Listen to custom layout change events across components
  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent<BoardLayout>).detail;
      if (isValidLayout(detail)) {
        setLocalLayout(detail);
      }
    };
    window.addEventListener('patzer-layout-change', handler);
    return () => window.removeEventListener('patzer-layout-change', handler);
  }, []);

  const changeLayout = useCallback(async (next: BoardLayout) => {
    setLocalLayout(next);
    setStoredLayout(next);
    if (user) {
      try {
        await api.patch('/api/settings/profile', { board_layout: next });
        await refresh();
      } catch {
        /* ignore network/server errors */
      }
    }
  }, [user, refresh]);

  return [layout, changeLayout];
}
