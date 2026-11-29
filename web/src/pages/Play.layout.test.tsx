// @vitest-environment happy-dom
import { cleanup, render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import i18n from '../i18n';
import Play from './Play';
import { useAuth } from '../state/auth';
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

// Mock ReconnectingSocket so startBot immediately connects and starts game
let lastSocketInstance: {
  connect: (url: string, msg?: unknown) => void;
  send: (msg: unknown) => void;
  close: () => void;
  options: {
    onMessage: (ev: MessageEvent) => void;
    onStatusChange: (connected: boolean) => void;
  };
} | null = null;

vi.mock('../lib/reconnectingSocket', () => {
  return {
    ReconnectingSocket: class {
      options: {
        onMessage: (ev: MessageEvent) => void;
        onStatusChange: (connected: boolean) => void;
      };
      constructor(options: {
        onMessage: (ev: MessageEvent) => void;
        onStatusChange: (connected: boolean) => void;
      }) {
        this.options = options;
        lastSocketInstance = this as never;
      }
      connect() {
        this.options.onStatusChange(true);
        this.options.onMessage({
          data: JSON.stringify({
            type: 'game_started',
            fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
            your_color: 'white',
            whiteTimeMs: 600000,
            blackTimeMs: 600000,
          }),
        } as MessageEvent);
      }
      send() { /* noop */ }
      close() { /* noop */ }
      disconnect() { /* noop */ }
    },
  };
});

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
    lichess_username: null,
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
  },
};

beforeEach(async () => {
  localStorage.clear();
  vi.clearAllMocks();
  await i18n.changeLanguage('en');
  get.mockResolvedValue({ bot: null, pvp: [] });
  patch.mockResolvedValue({});
  useAuth.setState({
    user: dummyUser,
    loading: false,
    refresh: vi.fn().mockResolvedValue(undefined),
  });

  // Setup ResizeObserver mock for happy-dom
  globalThis.ResizeObserver = class {
    observe() { /* noop */ }
    unobserve() { /* noop */ }
    disconnect() { /* noop */ }
  } as unknown as typeof ResizeObserver;
});

afterEach(cleanup);

describe('Play page layouts (Patzer, Chess.com, LiChess)', () => {
  it('starts game and renders in patzer layout by default', async () => {
    render(
      <MemoryRouter>
        <Play />
      </MemoryRouter>
    );

    // In setup tab, click Start Game
    const startBtn = screen.getByText('Start game');
    expect(startBtn).toBeTruthy();
    fireEvent.click(startBtn);

    // After startBot, the playing screen renders
    await waitFor(() => {
      const layoutEl = document.querySelector('.play-layout');
      expect(layoutEl).toBeTruthy();
      expect(layoutEl?.getAttribute('data-board-layout')).toBe('patzer');
    });

    // Check presence of board and sidebar elements
    expect(document.querySelector('.play-board-col')).toBeTruthy();
    expect(document.querySelector('.play-side-col')).toBeTruthy();
    expect(document.querySelector('.play-opp-bar')).toBeTruthy();
    expect(document.querySelector('.play-board-wrapper')).toBeTruthy();
    expect(document.querySelector('.play-user-bar')).toBeTruthy();
    expect(document.querySelector('.play-controls-deck')).toBeTruthy();
    expect(document.querySelector('.play-actions-bar')).toBeTruthy();
    expect(document.querySelector('.play-moves-card')).toBeTruthy();
  });

  it('cycles layout through Patzer -> Chess.com -> LiChess -> Patzer via switcher button', async () => {
    render(
      <MemoryRouter>
        <Play />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByText('Start game'));

    await waitFor(() => {
      expect(document.querySelector('.play-layout')?.getAttribute('data-board-layout')).toBe('patzer');
    });

    const switchBtn = document.querySelector('.play-action-btns button[title="Switch layout"]');
    expect(switchBtn).toBeTruthy();

    // Click 1: Switch to Chess.com
    fireEvent.click(switchBtn!);
    await waitFor(() => {
      const layoutEl = document.querySelector('.play-layout');
      expect(layoutEl?.getAttribute('data-board-layout')).toBe('chesscom');
      expect(layoutEl?.classList.contains('play-layout-chesscom')).toBe(true);
      expect(localStorage.getItem(LAYOUT_STORAGE_KEY)).toBe('chesscom');
    });

    // Click 2: Switch to LiChess
    fireEvent.click(switchBtn!);
    await waitFor(() => {
      const layoutEl = document.querySelector('.play-layout');
      expect(layoutEl?.getAttribute('data-board-layout')).toBe('lichess');
      expect(layoutEl?.classList.contains('play-layout-lichess')).toBe(true);
      expect(localStorage.getItem(LAYOUT_STORAGE_KEY)).toBe('lichess');
    });

    // Click 3: Switch back to Patzer
    fireEvent.click(switchBtn!);
    await waitFor(() => {
      const layoutEl = document.querySelector('.play-layout');
      expect(layoutEl?.getAttribute('data-board-layout')).toBe('patzer');
      expect(layoutEl?.classList.contains('play-layout-patzer')).toBe(true);
      expect(localStorage.getItem(LAYOUT_STORAGE_KEY)).toBe('patzer');
    });
  });

  it('initializes directly in chesscom layout if stored in localStorage for guest', async () => {
    useAuth.setState({ user: null, loading: false });
    localStorage.setItem(LAYOUT_STORAGE_KEY, 'chesscom');

    render(
      <MemoryRouter>
        <Play />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByText('Start game'));

    await waitFor(() => {
      const layoutEl = document.querySelector('.play-layout');
      expect(layoutEl?.getAttribute('data-board-layout')).toBe('chesscom');
    });
  });

  it('initializes directly in lichess layout if configured in user profile', async () => {
    useAuth.setState({
      user: {
        ...dummyUser,
        profile: {
          ...dummyUser.profile,
          board_layout: 'lichess',
        },
      },
      loading: false,
    });

    render(
      <MemoryRouter>
        <Play />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByText('Start game'));

    await waitFor(() => {
      const layoutEl = document.querySelector('.play-layout');
      expect(layoutEl?.getAttribute('data-board-layout')).toBe('lichess');
    });
  });

  it('preserves gameplay controls (flip board) across all layouts', async () => {
    render(
      <MemoryRouter>
        <Play />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByText('Start game'));

    await waitFor(() => {
      expect(document.querySelector('.play-layout')).toBeTruthy();
    });

    const flipBtn = document.querySelector('.play-action-btns button[title="Flip board"]');
    expect(flipBtn).toBeTruthy();

    // In white orientation initially:
    expect(cgApi.set).toHaveBeenCalledWith(expect.objectContaining({ orientation: 'white' }));

    // Click flip board
    fireEvent.click(flipBtn!);
    expect(cgApi.set).toHaveBeenCalledWith(expect.objectContaining({ orientation: 'black' }));

    // Switch to chesscom layout and ensure flip still works
    const switchBtn = document.querySelector('.play-action-btns button[title="Switch layout"]');
    fireEvent.click(switchBtn!);

    fireEvent.click(flipBtn!);
    expect(cgApi.set).toHaveBeenCalledWith(expect.objectContaining({ orientation: 'white' }));
  });
});
