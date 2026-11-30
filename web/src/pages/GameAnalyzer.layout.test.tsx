// @vitest-environment happy-dom
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import i18n from '../i18n';
import GameAnalyzer from './GameAnalyzer';
import { useAuth, type Profile } from '../state/auth';
import { LAYOUT_STORAGE_KEY } from '../lib/useBoardLayout';

// Mock chessground
const cgApi = {
  set: vi.fn(),
  setShapes: vi.fn(),
  redrawAll: vi.fn(),
  destroy: vi.fn(),
};
vi.mock('chessground', () => ({ Chessground: vi.fn(() => cgApi) }));

// Mock API
const { get, post, del, patch } = vi.hoisted(() => ({
  get: vi.fn(),
  post: vi.fn(),
  del: vi.fn(),
  patch: vi.fn(),
}));
vi.mock('../api', () => ({ api: { get, post, del, patch } }));

const dummyUser = {
  id: 1,
  username: 'patzer_fan',
  role: 'user' as const,
  created_at: '2026-01-01',
  profile: {
    user_id: 1,
    display_name: 'Patzer Fan',
    avatar_emoji: '🦊',
    language: 'en' as const,
    audience: 'intermediate' as const,
    chesscom_username: null,
    coach_behavior: 'on_demand' as const,
    tts_enabled: 0,
    tts_voice: null,
    tts_rate: 1,
    tts_pitch: 1,
    board_theme: 'wood' as const,
    piece_set: 'cburnett',
    site_theme: 'auto' as const,
    board_layout: 'patzer' as const,
    blunder_warning: 0,
    sound_enabled: 1,
    sound_set: 'classic' as const,
    move_sound_set: 'classic' as const,
    kid_piece_emotions: 0,
  } as unknown as Profile,
};

const dummyGame = {
  game: {
    id: 42,
    pgn: '1. e4 e5 2. Nf3 Nc6',
    white: 'Alice',
    black: 'Bob',
    result: '1-0',
    user_color: 'white' as const,
    eco: 'C44',
    opening_name: "King's Pawn Game",
    bookmarked: 0,
    notes: null,
    start_fen: null,
  },
  analysis: null,
};

let queryClient: QueryClient;

beforeEach(async () => {
  localStorage.clear();
  vi.clearAllMocks();
  await i18n.changeLanguage('en');

  queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });

  get.mockImplementation((url: string) => {
    if (url.includes('/api/games/42')) {
      return Promise.resolve(dummyGame);
    }
    if (url.includes('/api/coach/configured')) {
      return Promise.resolve({ configured: false });
    }
    return Promise.resolve({});
  });

  useAuth.setState({
    user: dummyUser,
    loading: false,
    refresh: vi.fn().mockResolvedValue(undefined),
  });

  globalThis.ResizeObserver = class {
    observe() { /* noop */ }
    unobserve() { /* noop */ }
    disconnect() { /* noop */ }
  } as unknown as typeof ResizeObserver;
});

afterEach(() => {
  cleanup();
  queryClient.clear();
});

function renderGameAnalyzer() {
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/review/42']}>
        <Routes>
          <Route path="/review/:id" element={<GameAnalyzer />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('GameAnalyzer page layouts (Patzer, Chess.com)', () => {
  it('renders in patzer layout by default', async () => {
    renderGameAnalyzer();

    await waitFor(() => {
      const layoutEl = document.querySelector('.review-layout');
      expect(layoutEl).toBeTruthy();
      expect(layoutEl?.getAttribute('data-board-layout')).toBe('patzer');
      expect(layoutEl?.classList.contains('review-layout-patzer')).toBe(true);
    });

    const boardCol = document.querySelector('.review-board-col');
    expect(boardCol).toBeTruthy();

    const oppBar = document.querySelector('.review-opp-bar');
    expect(oppBar).toBeTruthy();

    const boardWrapper = document.querySelector('.review-board-wrapper');
    expect(boardWrapper).toBeTruthy();

    const userBar = document.querySelector('.review-user-bar');
    expect(userBar).toBeTruthy();

    const boardControls = document.querySelector('.review-board-controls');
    expect(boardControls).toBeTruthy();

    const sidebarControls = document.querySelector('.review-sidebar-controls');
    expect(sidebarControls).toBeTruthy();
  });

  it('renders in chesscom layout when set in localStorage for guest', async () => {
    useAuth.setState({ user: null, loading: false });
    localStorage.setItem(LAYOUT_STORAGE_KEY, 'chesscom');

    renderGameAnalyzer();

    await waitFor(() => {
      const layoutEl = document.querySelector('.review-layout');
      expect(layoutEl).toBeTruthy();
      expect(layoutEl?.getAttribute('data-board-layout')).toBe('chesscom');
      expect(layoutEl?.classList.contains('review-layout-chesscom')).toBe(true);
    });
  });

  it('renders in chesscom layout when configured in user profile', async () => {
    useAuth.setState({
      user: {
        ...dummyUser,
        profile: {
          ...dummyUser.profile,
          board_layout: 'chesscom',
        },
      },
      loading: false,
    });

    renderGameAnalyzer();

    await waitFor(() => {
      const layoutEl = document.querySelector('.review-layout');
      expect(layoutEl).toBeTruthy();
      expect(layoutEl?.getAttribute('data-board-layout')).toBe('chesscom');
      expect(layoutEl?.classList.contains('review-layout-chesscom')).toBe(true);
    });
  });

  it('updates dynamically on custom layout change event', async () => {
    renderGameAnalyzer();

    await waitFor(() => {
      const layoutEl = document.querySelector('.review-layout');
      expect(layoutEl?.getAttribute('data-board-layout')).toBe('patzer');
    });

    window.dispatchEvent(new CustomEvent('patzer-layout-change', { detail: 'chesscom' }));

    await waitFor(() => {
      const layoutEl = document.querySelector('.review-layout');
      expect(layoutEl?.getAttribute('data-board-layout')).toBe('chesscom');
    });
  });
});
