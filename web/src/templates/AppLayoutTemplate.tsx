import type React from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Menu, X, Home, Swords, BookOpen, BarChart3, Target, GraduationCap,
  BookMarked, ListChecks, Users, Microscope, Settings as SettingsIcon,
  LogOut, Server, ChevronDown, ChevronLeft, ChevronRight,
  Search, Keyboard,
} from 'lucide-react';
function cn(...classes: (string | boolean | undefined | null)[]) {
  return classes.filter(Boolean).join(' ');
}
import { LANGUAGES } from '../lib/languages';
import { LogoMark, LogoLockup } from '../components/Logo';
import UpdateNotice from '../components/UpdateNotice';
import ChangelogModal from '../components/ChangelogModal';
import GitHubStar from '../components/GitHubStar';
import type { User } from '../state/auth';

export interface AppLayoutTemplateProps {
  user: User | null;
  uiLang: string;
  navOpen: boolean;
  setNavOpen: (open: boolean) => void;
  adminOpen: boolean;
  setAdminOpen: (open: boolean | ((prev: boolean) => boolean)) => void;
  navMore: { left: boolean; right: boolean };
  navScrollRef: React.Ref<HTMLDivElement>;
  onNavScroll: (side: 'left' | 'right') => void;
  onOpenPalette?: () => void;
  onOpenShortcuts?: () => void;
  onLanguageChange: (code: string) => void;
  onLogout: () => void;
  showChangelog: boolean;
  setShowChangelog: (show: boolean) => void;
  version: string | null;
}

function NavPill({ to, icon: Icon, label }: { to: string; icon: React.ElementType; label: string }) {
  return (
    <NavLink
      to={to}
      end
      title={label}
      className={({ isActive }) =>
        cn(
          // scroll-mx: scrolled into view, a pill stops clear of the edge arrows.
          'relative flex shrink-0 scroll-mx-8 items-center gap-2 whitespace-nowrap rounded-lg px-2.5 py-2 text-sm font-medium transition-colors 2xl:px-3',
          isActive
            ? 'text-white'
            : 'text-chesscom-300 hover:bg-chesscom-800 hover:text-white',
          isActive && 'after:absolute after:inset-x-3 after:-bottom-0.5 after:h-0.5 after:rounded-full after:bg-gold-500',
        )
      }
    >
      <Icon className="h-4 w-4 shrink-0" />
      <span>{label}</span>
    </NavLink>
  );
}

function MobileNavItem({ to, icon: Icon, label }: { to: string; icon: React.ElementType; label: string }) {
  return (
    <NavLink
      to={to}
      end
      className={({ isActive }) =>
        cn(
          'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
          isActive
            ? 'bg-gold-500 text-chesscom-900'
            : 'text-chesscom-200 hover:bg-chesscom-800 hover:text-white',
        )
      }
    >
      <Icon className="h-4 w-4" />
      <span>{label}</span>
    </NavLink>
  );
}

export function AppLayoutTemplate({
  user,
  uiLang,
  navOpen,
  setNavOpen,
  adminOpen,
  setAdminOpen,
  navMore,
  navScrollRef,
  onNavScroll,
  onOpenPalette,
  onOpenShortcuts,
  onLanguageChange,
  onLogout,
  showChangelog,
  setShowChangelog,
  version,
}: AppLayoutTemplateProps) {
  const { t } = useTranslation();

  // Pointer-only: keyboard and screen-reader users reach every pill by
  // tabbing through the links, which scrolls the focused one into view.
  function navScrollButton(side: 'left' | 'right') {
    const Icon = side === 'left' ? ChevronLeft : ChevronRight;
    return (
      <button
        type="button"
        aria-hidden="true"
        tabIndex={-1}
        data-nav-scroll={side}
        onClick={() => onNavScroll(side)}
        className={cn(
          'absolute inset-y-0 z-10 flex items-center from-chesscom-900 via-chesscom-900 to-transparent text-chesscom-200 hover:text-white',
          side === 'left' ? 'left-0 bg-gradient-to-r pr-4' : 'right-0 bg-gradient-to-l pl-4',
        )}
      >
        <Icon className="h-4 w-4" />
      </button>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-panel dark:bg-chesscom-950">
      <UpdateNotice />
      {/* Top bar — dark sage, horizontal nav. */}
      <header className="sticky top-0 z-30 bg-chesscom-900 text-white shadow-soft">
        <div className="mx-auto flex h-14 max-w-[1920px] items-center gap-2 px-3 sm:px-6">
          <NavLink to="/" className="flex shrink-0 items-center gap-2">
            <LogoMark size={28} />
            <span className="hidden text-base font-bold tracking-tight sm:inline">{t('app.name')}</span>
          </NavLink>

          {/* Desktop nav */}
          <nav className="ml-4 hidden min-w-0 flex-1 items-center gap-0.5 md:flex">
            <div className="relative flex min-w-0 items-center">
              {navMore.left && navScrollButton('left')}
              {/* No scrollbar: it would squeeze the pills inside the 56px bar. The arrows show there is more. */}
              <div
                ref={navScrollRef}
                className="flex min-w-0 items-center gap-0.5 overflow-x-auto py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              >
                <NavPill to="/" icon={Home} label={t('app.home')} />
                <NavPill to="/play" icon={Swords} label={t('home.playTitle')} />
                <NavPill to="/review" icon={BookOpen} label={t('home.reviewTitle')} />
                <NavPill to="/insights" icon={BarChart3} label={t('insights.title', { defaultValue: 'Insights' })} />
                <NavPill to="/train" icon={Target} label={t('train.nav', { defaultValue: 'Train' })} />
                <NavPill to="/learn" icon={GraduationCap} label={t('learn.nav')} />
                <NavPill to="/openings" icon={BookMarked} label={t('openings.nav', { defaultValue: 'Openings' })} />
                <NavPill to="/plan" icon={ListChecks} label={t('plan.nav', { defaultValue: 'Plan' })} />
                <NavPill to="/players" icon={Users} label={t('players.nav', { defaultValue: 'Players' })} />
                <NavPill to="/lab" icon={Microscope} label={t('lab.nav', { defaultValue: 'Lab' })} />
              </div>
              {navMore.right && navScrollButton('right')}
            </div>
            {/* Keep the dropdown outside the scroller so it is not clipped. */}
            {user?.role === 'admin' && (
              <>
                <span className="mx-2 h-5 w-px shrink-0 bg-chesscom-700" />
                <div className="relative shrink-0">
                  <button
                    type="button"
                    onClick={() => setAdminOpen((open) => !open)}
                    title={t('common.admin', { defaultValue: 'Admin' })}
                    aria-expanded={adminOpen}
                    aria-haspopup="menu"
                    className={cn(
                      'relative flex items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                      adminOpen
                        ? 'bg-chesscom-800 text-white'
                        : 'text-chesscom-300 hover:bg-chesscom-800 hover:text-white',
                    )}
                  >
                    <Users className="h-4 w-4 shrink-0" />
                    <span>{t('common.admin', { defaultValue: 'Admin' })}</span>
                    <ChevronDown className="h-3.5 w-3.5" />
                  </button>
                  {adminOpen && (
                    <div
                      role="menu"
                      className="absolute left-0 top-full mt-1 min-w-44 rounded-lg border border-chesscom-700 bg-chesscom-900 p-1 shadow-lg"
                    >
                      <NavLink
                        to="/admin/users"
                        role="menuitem"
                        onClick={() => setAdminOpen(false)}
                        className={({ isActive }) => cn(
                          'flex items-center gap-2 rounded-md px-3 py-2 text-sm',
                          isActive
                            ? 'bg-chesscom-800 text-white'
                            : 'text-chesscom-200 hover:bg-chesscom-800 hover:text-white',
                        )}
                      >
                        <Users className="h-4 w-4" />
                        <span>{t('admin.users')}</span>
                      </NavLink>
                      <NavLink
                        to="/admin/system"
                        role="menuitem"
                        onClick={() => setAdminOpen(false)}
                        className={({ isActive }) => cn(
                          'flex items-center gap-2 rounded-md px-3 py-2 text-sm',
                          isActive
                            ? 'bg-chesscom-800 text-white'
                            : 'text-chesscom-200 hover:bg-chesscom-800 hover:text-white',
                        )}
                      >
                        <Server className="h-4 w-4" />
                        <span>{t('admin.system')}</span>
                      </NavLink>
                    </div>
                  )}
                </div>
              </>
            )}
          </nav>

          {/* Right cluster */}
          <div className="flex flex-1 items-center justify-end gap-2 md:flex-none">
            {/* Command palette quick-trigger — visible cue for ⌘K. */}
            {onOpenPalette && (
              <button
                onClick={onOpenPalette}
                className="hidden shrink-0 items-center gap-2 rounded-md border border-chesscom-700 bg-chesscom-800/70 px-2.5 py-1.5 text-xs text-chesscom-300 hover:bg-chesscom-800 hover:text-white sm:inline-flex"
                title={t('palette.open')}
              >
                <Search className="h-3.5 w-3.5" />
                <span className="hidden min-[1800px]:inline">{t('palette.search', { defaultValue: 'Search' })}</span>
                <kbd className="hidden rounded border border-chesscom-700 px-1 font-mono text-[11px] text-chesscom-300 min-[1800px]:inline">⌘K</kbd>
              </button>
            )}
            {onOpenShortcuts && (
              <button
                onClick={onOpenShortcuts}
                className="hidden shrink-0 rounded-md p-2 text-chesscom-300 hover:bg-chesscom-800 hover:text-white min-[1800px]:inline-flex"
                title={t('shortcuts.title', { defaultValue: 'Keyboard shortcuts' })}
              >
                <Keyboard className="h-4 w-4" />
              </button>
            )}
            {/* Language toggle — only on genuinely wide screens (2xl). Below
                that the nav plus the user cluster already fill the bar, and
                this was the first thing to hang off the right edge on a
                laptop. Nothing becomes unreachable: the switch is in
                Settings, in the command palette (⌘K → "Switch to …") and in
                the mobile drawer. */}
            <div className="hidden shrink-0 rounded-lg border border-chesscom-700 bg-chesscom-800 p-0.5 text-xs min-[1800px]:flex">
              {LANGUAGES.map((l) => (
                <button
                  key={l.code}
                  onClick={() => onLanguageChange(l.code)}
                  className={cn('rounded-md px-2 py-1 transition-colors', uiLang === l.code ? 'bg-gold-500 text-chesscom-900' : 'text-chesscom-300 hover:text-white')}
                >{l.short}</button>
              ))}
            </div>

            {/* User chip */}
            <NavLink
              to="/settings"
              className="hidden shrink-0 items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-chesscom-800 sm:flex"
              title={`${user?.profile.display_name ?? ''} @${user?.username ?? ''}`}
            >
              <span className="text-lg leading-none">{user?.profile.avatar_emoji ?? '♟'}</span>
              <div className="hidden max-w-[10rem] text-right text-xs leading-tight xl:block">
                <div className="truncate font-medium">{user?.profile.display_name}</div>
                <div className="truncate text-[11px] text-chesscom-400">@{user?.username}</div>
              </div>
            </NavLink>

            <NavLink
              to="/settings"
              className="hidden shrink-0 rounded-md p-2 text-chesscom-300 hover:bg-chesscom-800 hover:text-white xl:inline-flex"
              title={t('common.settings')}
            >
              <SettingsIcon className="h-4 w-4" />
            </NavLink>

            <button
              onClick={onLogout}
              className="hidden shrink-0 items-center gap-1.5 rounded-md border border-chesscom-700 bg-chesscom-800/50 px-2.5 py-1.5 text-sm text-chesscom-200 hover:border-bad/60 hover:bg-bad/15 hover:text-white sm:inline-flex"
              title={t('common.logout')}
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden xl:inline">{t('common.logout')}</span>
            </button>

            {/* Mobile menu button */}
            <button
              onClick={() => setNavOpen(true)}
              className="rounded-lg p-2 text-chesscom-200 hover:bg-chesscom-800 md:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile drawer */}
      {navOpen && (
        <>
          <div className="fixed inset-0 z-40 bg-black/50 md:hidden" onClick={() => setNavOpen(false)} />
          <aside className="fixed inset-y-0 right-0 z-50 flex w-72 max-w-[85vw] flex-col overflow-y-auto bg-chesscom-900 p-4 text-white md:hidden">
            <div className="mb-3 flex items-center justify-between">
              <LogoLockup size={24} />
              <button onClick={() => setNavOpen(false)} className="rounded-lg p-1.5 text-chesscom-300 hover:bg-chesscom-800">
                <X className="h-5 w-5" />
              </button>
            </div>
            {user && (
              <NavLink
                to="/settings"
                className="mb-3 flex items-center gap-2 rounded-lg bg-chesscom-800/60 px-3 py-2 hover:bg-chesscom-800"
              >
                <span className="text-xl leading-none">{user.profile.avatar_emoji ?? '♟'}</span>
                <div className="min-w-0 flex-1 leading-tight">
                  <div className="truncate text-sm font-medium">{user.profile.display_name}</div>
                  <div className="truncate text-xs text-chesscom-400">@{user.username}</div>
                </div>
              </NavLink>
            )}
            <nav className="space-y-1">
              <MobileNavItem to="/" icon={Home} label={t('app.home')} />
              <MobileNavItem to="/play" icon={Swords} label={t('home.playTitle')} />
              <MobileNavItem to="/review" icon={BookOpen} label={t('home.reviewTitle')} />
              <MobileNavItem to="/insights" icon={BarChart3} label={t('insights.title', { defaultValue: 'Insights' })} />
              <MobileNavItem to="/train" icon={Target} label={t('train.nav', { defaultValue: 'Train' })} />
              <MobileNavItem to="/learn" icon={GraduationCap} label={t('learn.nav')} />
              <MobileNavItem to="/openings" icon={BookMarked} label={t('openings.nav', { defaultValue: 'Openings' })} />
              <MobileNavItem to="/plan" icon={ListChecks} label={t('plan.nav', { defaultValue: 'Plan' })} />
              <MobileNavItem to="/players" icon={Users} label={t('players.nav', { defaultValue: 'Players' })} />
              <MobileNavItem to="/lab" icon={Microscope} label={t('lab.nav', { defaultValue: 'Lab' })} />
              <MobileNavItem to="/settings" icon={SettingsIcon} label={t('common.settings')} />
              {user?.role === 'admin' && (
                <>
                  <div className="px-3 pt-4 pb-1 text-[11px] uppercase tracking-wide text-chesscom-400">{t('common.admin')}</div>
                  <MobileNavItem to="/admin/users" icon={Users} label={t('admin.users')} />
                  <MobileNavItem to="/admin/system" icon={Server} label={t('admin.system')} />
                </>
              )}
            </nav>
            <div className="mt-auto space-y-2 pt-6">
              <div className="flex gap-1">
                {LANGUAGES.map((l) => (
                  <button
                    key={l.code}
                    onClick={() => onLanguageChange(l.code)}
                    className={cn('flex-1 rounded-lg px-2 py-1 text-xs', uiLang === l.code ? 'bg-gold-500 text-chesscom-900' : 'bg-chesscom-800 text-chesscom-200')}
                  >
                    {l.short}
                  </button>
                ))}
              </div>
              <button onClick={onLogout} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-chesscom-200 hover:bg-chesscom-800">
                <LogOut className="h-4 w-4" />
                {t('common.logout')}
              </button>
            </div>
          </aside>
        </>
      )}

      {/* Main content */}
      <main className="flex-1">
        <div className="mx-auto max-w-7xl px-3 py-4 sm:px-6 sm:py-6">
          <Outlet />
        </div>
      </main>

      {/* Footer with version chip and the one place the repo is advertised. */}
      <footer className="border-t border-chesscom-200 bg-white px-3 py-2 text-xs text-chesscom-400 dark:border-chesscom-800 dark:bg-chesscom-900">
        <div className="flex items-center justify-center gap-2">
          {version && (
            <button
              onClick={() => setShowChangelog(true)}
              className="hover:text-chesscom-700 dark:hover:text-chesscom-200"
              title={t('common.viewChangelog')}
            >
              Patzer v{version}
            </button>
          )}
          {version && <span aria-hidden="true">·</span>}
          <Link to="/help" className="hover:text-chesscom-700 dark:hover:text-chesscom-200">
            {t('help.nav')}
          </Link>
          <span aria-hidden="true">·</span>
          <GitHubStar />
        </div>
      </footer>

      {showChangelog && <ChangelogModal onClose={() => setShowChangelog(false)} />}
    </div>
  );
}
