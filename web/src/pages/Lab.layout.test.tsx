// @vitest-environment happy-dom
import { cleanup, render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import i18n from '../i18n';
import Lab from './Lab';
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

let queryClient: QueryClient;

beforeEach(async () => {
  localStorage.clear();
  vi.clearAllMocks();
  await i18n.changeLanguage('en');

  queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  get.mockResolvedValue({});
  post.mockResolvedValue({ fen: '', depth: 12, lines: [] });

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

function renderLab() {
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <Lab />
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('Lab page layouts (Patzer, Chess.com)', () => {
  it('renders in patzer layout by default', async () => {
    renderLab();

    const layoutEl = document.querySelector('.lab-layout');
    expect(layoutEl).toBeTruthy();
    expect(layoutEl?.getAttribute('data-board-layout')).toBe('patzer');
    expect(layoutEl?.classList.contains('lab-layout-patzer')).toBe(true);

    const boardCol = document.querySelector('.lab-board-col');
    expect(boardCol).toBeTruthy();

    const boardControls = document.querySelector('.lab-board-controls');
    expect(boardControls).toBeTruthy();

    const boardFen = document.querySelector('.lab-board-fen');
    expect(boardFen).toBeTruthy();

    const sideCol = document.querySelector('.lab-side-col');
    expect(sideCol).toBeTruthy();

    const sidebarControls = document.querySelector('.lab-sidebar-controls');
    expect(sidebarControls).toBeTruthy();

    const sidebarFen = document.querySelector('.lab-sidebar-fen');
    expect(sidebarFen).toBeTruthy();
  });

  it('renders in chesscom layout when set in localStorage for guest', async () => {
    useAuth.setState({ user: null, loading: false });
    localStorage.setItem(LAYOUT_STORAGE_KEY, 'chesscom');

    renderLab();

    const layoutEl = document.querySelector('.lab-layout');
    expect(layoutEl).toBeTruthy();
    expect(layoutEl?.getAttribute('data-board-layout')).toBe('chesscom');
    expect(layoutEl?.classList.contains('lab-layout-chesscom')).toBe(true);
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

    renderLab();

    const layoutEl = document.querySelector('.lab-layout');
    expect(layoutEl).toBeTruthy();
    expect(layoutEl?.getAttribute('data-board-layout')).toBe('chesscom');
    expect(layoutEl?.classList.contains('lab-layout-chesscom')).toBe(true);
  });

  it('updates dynamically on custom layout change event', async () => {
    renderLab();

    const layoutEl = document.querySelector('.lab-layout');
    expect(layoutEl?.getAttribute('data-board-layout')).toBe('patzer');

    window.dispatchEvent(new CustomEvent('patzer-layout-change', { detail: 'chesscom' }));

    await waitFor(() => {
      expect(layoutEl?.getAttribute('data-board-layout')).toBe('chesscom');
    });
  });

  it('flips board and resets smoothly', async () => {
    renderLab();

    // Reset button in board controls
    const resetButtons = screen.getAllByRole('button', { name: /reset/i });
    expect(resetButtons.length).toBeGreaterThan(0);
    fireEvent.click(resetButtons[0]);

    // Flip button
    const flipButtons = screen.getAllByRole('button', { name: /flip/i });
    expect(flipButtons.length).toBeGreaterThan(0);
    fireEvent.click(flipButtons[0]);
  });
});
