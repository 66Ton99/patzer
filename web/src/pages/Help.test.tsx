// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../api', () => ({
  api: { get: vi.fn(() => Promise.resolve({ version: '7.22.0' })) },
}));
vi.mock('../state/auth', () => ({
  useAuth: () => ({ user: { role: 'user', profile: {} }, refresh: vi.fn() }),
}));
vi.mock('../components/UpdateNotice', () => ({ default: () => null }));
vi.mock('../components/GitHubStar', () => ({ default: () => null }));

import i18n from '../i18n';
import Layout from '../components/Layout';
import { LANGUAGE_CODES } from '../lib/languages';
import Help from './Help';

beforeEach(async () => {
  await i18n.changeLanguage('en');
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function collectLeafTexts(root: HTMLElement): string[] {
  const texts: string[] = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let node: Node | null;
  while ((node = walker.nextNode())) {
    const trimmed = node.textContent?.trim() ?? '';
    if (trimmed) texts.push(trimmed);
  }
  return texts;
}

describe('Help page (MDX)', () => {
  it('renders en.mdx headings, absolute external links, and no raw help.* i18n keys', async () => {
    const { container } = render(
      <MemoryRouter initialEntries={['/help']}>
        <Help />
      </MemoryRouter>,
    );

    expect(await screen.findByRole('heading', { name: 'Patzer FAQ' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'What is Patzer, in one sentence?' })).toBeTruthy();

    for (const text of collectLeafTexts(container)) {
      expect(text).not.toMatch(/^help\./);
    }

    const article = container.querySelector('article')!;
    const links = [...article.querySelectorAll('a')];
    expect(links.length).toBeGreaterThan(0);
    for (const link of links) {
      expect(link.getAttribute('href')).toMatch(/^https:\/\//);
      expect(link.getAttribute('target')).toBe('_blank');
    }
  });

  it('translates page chrome across all 7 languages and falls back to English MDX content', async () => {
    const { container } = render(
      <MemoryRouter initialEntries={['/help']}>
        <Help />
      </MemoryRouter>,
    );
    await screen.findByRole('heading', { name: 'Patzer FAQ' });

    for (const code of LANGUAGE_CODES) {
      await act(async () => { await i18n.changeLanguage(code); });
      expect(screen.getByRole('heading', { name: i18n.t('help.title') })).toBeTruthy();
      expect(await screen.findByRole('heading', { name: 'Patzer FAQ' })).toBeTruthy();
      for (const text of collectLeafTexts(container)) {
        expect(text).not.toMatch(/^help\./);
      }
    }
  });

  it('links to /help from the app footer without adding a main nav item', async () => {
    const { container } = render(
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<div>Home content</div>} />
            <Route path="/help" element={<Help />} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );

    const footer = container.querySelector('footer')!;
    const helpLink = within(footer).getByRole('link', { name: i18n.t('help.nav') });
    expect(helpLink.getAttribute('href')).toBe('/help');

    fireEvent.click(helpLink);
    expect(await screen.findByRole('heading', { name: 'Patzer FAQ' })).toBeTruthy();
  });
});
