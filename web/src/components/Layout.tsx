import { useEffect, useRef, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { api } from '../api';
import { useAuth } from '../state/auth';
import { endSession } from '../lib/logout';
import { AppLayoutTemplate } from '../templates/AppLayoutTemplate';

interface LayoutProps {
  onOpenPalette?: () => void;
  onOpenShortcuts?: () => void;
}

export default function Layout({ onOpenPalette, onOpenShortcuts }: LayoutProps) {
  const { i18n } = useTranslation();
  const { user, refresh } = useAuth();
  const nav = useNavigate();
  const location = useLocation();
  const [navOpen, setNavOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [showChangelog, setShowChangelog] = useState(false);
  const [version, setVersion] = useState<string>('');

  useEffect(() => {
    api.get<{ version: string }>('/api/meta')
      .then((d) => setVersion(d.version))
      .catch(() => setVersion(''));
  }, []);

  // Auto-close mobile drawer and the admin menu on route change
  useEffect(() => {
    setNavOpen(false);
    setAdminOpen(false);
  }, [location.pathname]);

  async function logout() {
    if (await endSession()) return;
    await refresh();
    nav('/login');
  }

  // The pills keep their titles in every language, so on a laptop (and more
  // so for an admin, or in German or Bulgarian) they can be wider than the
  // bar and the strip scrolls sideways. Two things keep every destination
  // reachable with a plain mouse: an arrow on whichever edge has more pills
  // behind it, and the current page's pill is always scrolled into view.
  const navScrollRef = useRef<HTMLDivElement | null>(null);
  const [navMore, setNavMore] = useState({ left: false, right: false });

  useEffect(() => {
    const el = navScrollRef.current;
    if (!el) return;
    const update = () => {
      const left = el.scrollLeft > 1;
      const right = el.scrollLeft + el.clientWidth < el.scrollWidth - 1;
      setNavMore((prev) => (prev.left === left && prev.right === right ? prev : { left, right }));
    };
    update();
    el.addEventListener('scroll', update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => {
      el.removeEventListener('scroll', update);
      ro.disconnect();
    };
  }, [i18n.language, user?.role]);

  useEffect(() => {
    navScrollRef.current
      ?.querySelector('[aria-current="page"]')
      ?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
  }, [location.pathname, i18n.language]);

  const handleNavScroll = (side: 'left' | 'right') => {
    const el = navScrollRef.current;
    el?.scrollBy({ left: (side === 'left' ? -1 : 1) * Math.max(120, el.clientWidth * 0.6), behavior: 'smooth' });
  };

  return (
    <AppLayoutTemplate
      user={user}
      uiLang={i18n.language}
      navOpen={navOpen}
      setNavOpen={setNavOpen}
      adminOpen={adminOpen}
      setAdminOpen={setAdminOpen}
      navMore={navMore}
      navScrollRef={navScrollRef}
      onNavScroll={handleNavScroll}
      onOpenPalette={onOpenPalette}
      onOpenShortcuts={onOpenShortcuts}
      onLanguageChange={(code) => i18n.changeLanguage(code)}
      onLogout={logout}
      showChangelog={showChangelog}
      setShowChangelog={setShowChangelog}
      version={version}
    />
  );
}
