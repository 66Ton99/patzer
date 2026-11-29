// @vitest-environment happy-dom
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import {
  getStoredLayout,
  setStoredLayout,
  isValidLayout,
  useBoardLayout,
  LAYOUT_STORAGE_KEY,
} from './useBoardLayout';
import { useAuth } from '../state/auth';
import { api } from '../api';

vi.mock('../api', () => ({
  api: {
    patch: vi.fn().mockResolvedValue({}),
    get: vi.fn(),
  },
}));

describe('useBoardLayout', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
    useAuth.setState({ user: null, loading: false });
  });

  describe('helpers', () => {
    it('validates allowed layouts', () => {
      expect(isValidLayout('patzer')).toBe(true);
      expect(isValidLayout('chesscom')).toBe(true);
      expect(isValidLayout('lichess')).toBe(false);
      expect(isValidLayout('other')).toBe(false);
      expect(isValidLayout(null)).toBe(false);
      expect(isValidLayout(123)).toBe(false);
    });

    it('defaults getStoredLayout to patzer if empty', () => {
      expect(getStoredLayout()).toBe('patzer');
    });

    it('reads valid stored layout from localStorage', () => {
      localStorage.setItem(LAYOUT_STORAGE_KEY, 'chesscom');
      expect(getStoredLayout()).toBe('chesscom');

      localStorage.setItem(LAYOUT_STORAGE_KEY, 'lichess');
      expect(getStoredLayout()).toBe('patzer');

      localStorage.setItem(LAYOUT_STORAGE_KEY, 'invalid');
      expect(getStoredLayout()).toBe('patzer');
    });

    it('setStoredLayout writes to localStorage and dispatches custom event', () => {
      const listener = vi.fn();
      window.addEventListener('patzer-layout-change', listener);

      setStoredLayout('chesscom');
      expect(localStorage.getItem(LAYOUT_STORAGE_KEY)).toBe('chesscom');
      expect(listener).toHaveBeenCalled();

      window.removeEventListener('patzer-layout-change', listener);
    });
  });

  describe('hook', () => {
    it('initializes from localStorage for anonymous user', () => {
      localStorage.setItem(LAYOUT_STORAGE_KEY, 'chesscom');
      const { result } = renderHook(() => useBoardLayout());
      expect(result.current[0]).toBe('chesscom');
    });

    it('initializes from user profile when available', () => {
      useAuth.setState({
        user: {
          id: 1,
          username: 'alice',
          role: 'user',
          created_at: '',
          profile: {
            user_id: 1,
            display_name: 'Alice',
            avatar_emoji: '♟',
            language: 'en',
            audience: 'intermediate',
            chesscom_username: null,
            lichess_username: null,
            coach_behavior: 'on_demand',
            tts_enabled: 0,
            tts_voice: null,
            tts_rate: 1,
            tts_pitch: 1,
            board_theme: 'wood',
            piece_set: 'cburnett',
            site_theme: 'auto',
            board_layout: 'chesscom',
            blunder_warning: 0,
            sound_enabled: 1,
            sound_set: 'classic',
            move_sound_set: 'classic',
            kid_piece_emotions: 0,
          },
        },
        loading: false,
      });

      const { result } = renderHook(() => useBoardLayout());
      expect(result.current[0]).toBe('chesscom');
      expect(localStorage.getItem(LAYOUT_STORAGE_KEY)).toBe('chesscom');
    });

    it('updates layout and saves to storage and backend when user changes it', async () => {
      const refreshMock = vi.fn().mockResolvedValue(undefined);
      useAuth.setState({
        user: {
          id: 1,
          username: 'alice',
          role: 'user',
          created_at: '',
          profile: {
            user_id: 1,
            display_name: 'Alice',
            avatar_emoji: '♟',
            language: 'en',
            audience: 'intermediate',
            chesscom_username: null,
            lichess_username: null,
            coach_behavior: 'on_demand',
            tts_enabled: 0,
            tts_voice: null,
            tts_rate: 1,
            tts_pitch: 1,
            board_theme: 'wood',
            piece_set: 'cburnett',
            site_theme: 'auto',
            board_layout: 'patzer',
            blunder_warning: 0,
            sound_enabled: 1,
            sound_set: 'classic',
            move_sound_set: 'classic',
            kid_piece_emotions: 0,
          },
        },
        loading: false,
        refresh: refreshMock,
      });

      const { result } = renderHook(() => useBoardLayout());
      expect(result.current[0]).toBe('patzer');

      await act(async () => {
        await result.current[1]('chesscom');
      });

      expect(result.current[0]).toBe('chesscom');
      expect(localStorage.getItem(LAYOUT_STORAGE_KEY)).toBe('chesscom');
      expect(api.patch).toHaveBeenCalledWith('/api/settings/profile', { board_layout: 'chesscom' });
      expect(refreshMock).toHaveBeenCalled();
    });

    it('syncs across components via patzer-layout-change event', () => {
      const { result: hook1 } = renderHook(() => useBoardLayout());
      const { result: hook2 } = renderHook(() => useBoardLayout());

      expect(hook1.current[0]).toBe('patzer');
      expect(hook2.current[0]).toBe('patzer');

      act(() => {
        setStoredLayout('chesscom');
      });

      expect(hook1.current[0]).toBe('chesscom');
      expect(hook2.current[0]).toBe('chesscom');
    });
  });
});
