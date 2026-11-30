import type React from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  LogOut,
  Home,
  Swords,
  BookOpen,
  Settings as SettingsIcon,
  Users,
  Server,
  Menu,
  X,
  BarChart3,
  Target,
  Search,
  Keyboard,
  BookMarked,
  ListChecks,
  Microscope,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
} from 'lucide-react';
import type { User } from '../state/auth';
import { cn } from '../lib/utils';
import { LogoMark, LogoLockup } from '../components/Logo';
import { LANGUAGES, normalizeLanguage } from '../lib/languages';
import UpdateNotice from '../components/UpdateNotice';
import ChangelogModal from '../components/ChangelogModal';
import GitHubStar from '../components/GitHubStar';

export interface AppLayoutTemplateProps {
  user: User | null;
  version: string;
  showChangelog: boolean;
  navOpen: boolean;
  adminOpen: boolean;
  navMore: { left: boolean; right: boolean };
  navScrollRef: React.RefObject<HTMLDivElement | null>;
  onNavScroll: (side: 'left' | 'right') => void;
  onSetNavOpen: (open: boolean) => void;
  onSetAdminOpen: (open: boolean | ((o: boolean) => boolean)) => void;
  onShowChangelog: () => void;
  onCloseChangelog: () => void;
  onLogout: () => void;
  onOpenPalette?: () => void;
  onOpenShortcuts?: () => void;
}

export function AppLayoutTemplate({
  user,
  version,
  showChangelog,
  navOpen,
  adminOpen,
  navMore,
  navScrollRef,
  onNavScroll,
  onSetNavOpen,
  onSetAdminOpen,
  onShowChangelog,
  onCloseChangelog,
  onLogout,
  onOpenPalette,
  onOpenShortcuts,
}: AppLayoutTemplateProps) {
  const { t, i18n } = useTranslation();
  const uiLang = normalizeLanguage(i18n.language);

  return (
    <div className="min-h-screen flex flex-col bg-panel dark:bg-chesscom-950">
      <UpdateNotice />

      {/* Top bar */}
      <header className="sticky top-0 z-30 bg-chesscom-900 text-white shadow-soft">
        <div className="mx-auto flex h-14 max-w-[1920px] items-center gap-2 px-3 sm:px-6">
          <NavLink to="/" className="flex items-center gap-2 pr-2">
            <span className="sm:hidden"><LogoMark size={28} /></span>
            <span className="hidden sm:inline"><LogoLockup size={24} /></span>
          </NavLink>

          {/* Scrollable nav row */}
          <nav className="relative flex flex-1 min-w-0 items-center gap-1">
            {navMore.left && (
              <button
                type="button"
                onClick={() => onNavScroll('left')}
                data-nav-scroll="left"
                aria-label={t('common.previous', { defaultValue: 'Scroll left' })}
                className="absolute left-0 z-10 flex h-8 w-6 items-center justify-center rounded-l-lg bg-gradient-to-r from-chesscom-900 via-chesscom-900/90 to-transparent text-chesscom-300 hover:text-white"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
            )}

            <div
              ref={navScrollRef as React.LegacyRef<HTMLDivElement>}
              className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto scroll-smooth py-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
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

            {navMore.right && (
              <button
                type="button"
                onClick={() => onNavScroll('right')}
                data-nav-scroll="right"
                aria-label={t('common.next', { defaultValue: 'Scroll right' })}
                className="absolute right-0 z-10 flex h-8 w-6 items-center justify-center rounded-r-lg bg-gradient-to-l from-chesscom-900 via-chesscom-900/90 to-transparent text-chesscom-300 hover:text-white"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            )}

            {user?.role === 'admin' && (
              <div className="relative shrink-0">
                <button
                  onClick={() => onSetAdminOpen((o) => !o)}
                  className="flex items-center gap-1 rounded-lg px-2.5 py-2 text-sm font-medium text-chesscom-300 hover:bg-chesscom-800 hover:text-white 2xl:px-3"
                  aria-expanded={adminOpen}
                  aria-haspopup="menu"
                >
                  <Server className="h-4 w-4 shrink-0" />
                  <span>{t('common.admin')}</span>
                  <ChevronDown className={cn('h-3.5 w-3.5 transition-transform duration-150', adminOpen && 'rotate-180')} />
                </button>
                {adminOpen && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => onSetAdminOpen(false)} />
                    <div role="menu" className="absolute right-0 top-full z-50 mt-1 min-w-[10rem] rounded-lg border border-chesscom-700 bg-chesscom-900 p-1 shadow-xl">
                      <NavLink
                        to="/admin/users"
                        role="menuitem"
                        onClick={() => onSetAdminOpen(false)}
                        className={({ isActive }) =>
                          cn(
                            'flex items-center gap-2 rounded-md px-3 py-2 text-xs font-medium text-chesscom-200 hover:bg-chesscom-800 hover:text-white',
                            isActive && 'bg-chesscom-800 text-white',
                          )
                        }
                      >
                        <Users className="h-3.5 w-3.5" />
                        {t('admin.users')}
                      </NavLink>
                      <NavLink
                        to="/admin/system"
                        role="menuitem"
                        onClick={() => onSetAdminOpen(false)}
                        className={({ isActive }) =>
                          cn(
                            'flex items-center gap-2 rounded-md px-3 py-2 text-xs font-medium text-chesscom-200 hover:bg-chesscom-800 hover:text-white',
                            isActive && 'bg-chesscom-800 text-white',
                          )
                        }
                      >
                        <Server className="h-3.5 w-3.5" />
                        {t('admin.system')}
                      </NavLink>
                    </div>
                  </>
                )}
              </div>
            )}
          </nav>

          {/* Right cluster */}
          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            {onOpenPalette && (
              <button
                onClick={onOpenPalette}
                className="hidden shrink-0 items-center gap-2 rounded-lg border border-chesscom-700 bg-chesscom-800/60 px-2.5 py-1.5 text-xs text-chesscom-300 hover:border-chesscom-600 hover:bg-chesscom-800 hover:text-white sm:flex"
                title={t('palette.search', { defaultValue: 'Search anything (⌘K)' })}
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
                  onClick={() => i18n.changeLanguage(l.code)}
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
              onClick={() => onSetNavOpen(true)}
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
          <div className="fixed inset-0 z-40 bg-black/50 md:hidden" onClick={() => onSetNavOpen(false)} />
          <aside className="fixed inset-y-0 right-0 z-50 flex w-72 max-w-[85vw] flex-col overflow-y-auto bg-chesscom-900 p-4 text-white md:hidden">
            <div className="mb-3 flex items-center justify-between">
              <LogoLockup size={24} />
              <button onClick={() => onSetNavOpen(false)} className="rounded-lg p-1.5 text-chesscom-300 hover:bg-chesscom-800">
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
                  <button key={l.code} onClick={() => i18n.changeLanguage(l.code)} className={cn('flex-1 rounded-lg px-2 py-1 text-xs', uiLang === l.code ? 'bg-gold-500 text-chesscom-900' : 'bg-chesscom-800 text-chesscom-200')}>{l.short}</button>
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
              onClick={onShowChangelog}
              className="hover:text-chesscom-700 dark:hover:text-chesscom-200"
              title={t('common.viewChangelog')}
            >
              Patzer v{version}
            </button>
          )}
          {version && <span aria-hidden="true">·</span>}
          <GitHubStar />
        </div>
      </footer>

      {showChangelog && <ChangelogModal onClose={onCloseChangelog} />}
    </div>
  );
}

function NavPill({ to, icon: Icon, label }: { to: string; icon: React.ElementType; label: string }) {
  return (
    <NavLink
      to={to}
      end
      title={label}
      className={({ isActive }) =>
        cn(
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
