// @vitest-environment happy-dom
import { cleanup, render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import i18n from '../i18n';
import Settings from './Settings';
import { useAuth } from '../state/auth';
import { LAYOUT_STORAGE_KEY } from '../lib/useBoardLayout';

const { patch, get } = vi.hoisted(() => ({ patch: vi.fn(), get: vi.fn() }));
vi.mock('../api', () => ({ api: { patch, get } }));

const dummyUser = {
  id: 1,
  username: 'chesspatzer',
  role: 'user' as const,
  created_at: '2026-01-01',
  profile: {
    user_id: 1,
    display_name: 'Chess Patzer',
    avatar_emoji: '♟',
    language: 'en' as const,
    audience: 'intermediate' as const,
    chesscom_username: null,
    lichess_username: null,
    coach_behavior: 'on_demand' as const,
    tts_enabled: 0,
    tts_voice: null,
    tts_rate: 1,
    tts_pitch: 1,
    board_theme: 'green' as const,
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
  patch.mockResolvedValue({});
  useAuth.setState({
    user: dummyUser,
    loading: false,
    refresh: vi.fn().mockResolvedValue(undefined),
  });
});

afterEach(cleanup);

describe('Settings layout selection', () => {
  it('renders all three layout options under Appearance', async () => {
    render(
      <MemoryRouter>
        <Settings />
      </MemoryRouter>
    );

    expect(screen.getByText('Layout')).toBeTruthy();
    expect(screen.getByText('Patzer')).toBeTruthy();
    expect(screen.getByText('Chess.com')).toBeTruthy();
    expect(screen.getByText('Lichess')).toBeTruthy();
  });

  it('allows picking chesscom and lichess layouts and saves them', async () => {
    render(
      <MemoryRouter>
        <Settings />
      </MemoryRouter>
    );

    // Pick Chess.com layout
    const chesscomBtn = screen.getByText('Chess.com').closest('button');
    expect(chesscomBtn).toBeTruthy();
    fireEvent.click(chesscomBtn!);

    // Should sync to localStorage
    expect(localStorage.getItem(LAYOUT_STORAGE_KEY)).toBe('chesscom');

    // Click Save
    const saveBtn = screen.getByText('Save').closest('button');
    expect(saveBtn).toBeTruthy();
    fireEvent.click(saveBtn!);

    await waitFor(() => {
      expect(patch).toHaveBeenCalledWith(
        '/api/settings/profile',
        expect.objectContaining({
          board_layout: 'chesscom',
        })
      );
    });

    // Now pick Lichess layout
    const lichessBtn = screen.getByText('Lichess').closest('button');
    expect(lichessBtn).toBeTruthy();
    fireEvent.click(lichessBtn!);

    expect(localStorage.getItem(LAYOUT_STORAGE_KEY)).toBe('lichess');

    fireEvent.click(saveBtn!);

    await waitFor(() => {
      expect(patch).toHaveBeenCalledWith(
        '/api/settings/profile',
        expect.objectContaining({
          board_layout: 'lichess',
        })
      );
    });
  });
});
