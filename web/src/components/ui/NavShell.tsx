import type { ReactNode, Ref } from 'react';
import { NavLink } from 'react-router-dom';
import { clsx } from 'clsx';
import { Icon } from './Icon';

export interface NavItemSpec {
  to: string;
  icon: string;
  label: string;
}

export interface NavPillProps {
  to: string;
  icon: string;
  label: string;
  className?: never;
}

export function NavPill({ to, icon, label }: NavPillProps) {
  return (
    <NavLink
      to={to}
      end
      title={label}
      className={({ isActive }) =>
        clsx(
          'relative flex shrink-0 scroll-mx-8 items-center gap-2 whitespace-nowrap rounded-lg px-2.5 py-2 text-sm font-medium transition-colors 2xl:px-3',
          isActive ? 'text-white' : 'text-chesscom-300 hover:bg-chesscom-800 hover:text-white',
          isActive && 'after:absolute after:inset-x-3 after:-bottom-0.5 after:h-0.5 after:rounded-full after:bg-gold-500',
        )
      }
    >
      <Icon name={icon} size="md" shrink />
      <span>{label}</span>
    </NavLink>
  );
}

export function MobileNavItem({ to, icon, label }: NavPillProps) {
  return (
    <NavLink
      to={to}
      end
      className={({ isActive }) =>
        clsx(
          'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
          isActive ? 'bg-gold-500 text-chesscom-900' : 'text-chesscom-200 hover:bg-chesscom-800 hover:text-white',
        )
      }
    >
      <Icon name={icon} size="md" />
      <span>{label}</span>
    </NavLink>
  );
}

export interface AdminNavDropdownProps {
  label: string;
  open: boolean;
  onToggle: () => void;
  onClose: () => void;
  items: readonly NavItemSpec[];
  className?: never;
}

export function AdminNavDropdown({ label, open, onToggle, onClose, items }: AdminNavDropdownProps) {
  return (
    <>
      <span className="mx-2 h-5 w-px shrink-0 bg-chesscom-700" />
      <div className="relative shrink-0">
        <button
          type="button"
          onClick={onToggle}
          title={label}
          aria-expanded={open}
          aria-haspopup="menu"
          className={clsx(
            'relative flex items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-colors',
            open ? 'bg-chesscom-800 text-white' : 'text-chesscom-300 hover:bg-chesscom-800 hover:text-white',
          )}
        >
          <Icon name="Users" size="md" shrink />
          <span>{label}</span>
          <Icon name="ChevronDown" size="sm" />
        </button>
        {open && (
          <div
            role="menu"
            className="absolute left-0 top-full mt-1 min-w-44 rounded-lg border border-chesscom-700 bg-chesscom-900 p-1 shadow-lg"
          >
            {items.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                role="menuitem"
                onClick={onClose}
                className={({ isActive }) =>
                  clsx(
                    'flex items-center gap-2 rounded-md px-3 py-2 text-sm',
                    isActive ? 'bg-chesscom-800 text-white' : 'text-chesscom-200 hover:bg-chesscom-800 hover:text-white',
                  )
                }
              >
                <Icon name={item.icon} size="md" />
                <span>{item.label}</span>
              </NavLink>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

export interface DesktopNavBarProps {
  scrollRef: Ref<HTMLDivElement>;
  moreLeft: boolean;
  moreRight: boolean;
  onScroll: (side: 'left' | 'right') => void;
  adminMenu?: ReactNode;
  children: ReactNode;
  className?: never;
}

export function DesktopNavBar({
  scrollRef,
  moreLeft,
  moreRight,
  onScroll,
  adminMenu,
  children,
}: DesktopNavBarProps) {
  const renderScrollBtn = (side: 'left' | 'right') => (
    <button
      type="button"
      aria-hidden="true"
      tabIndex={-1}
      data-nav-scroll={side}
      onClick={() => onScroll(side)}
      className={clsx(
        'absolute inset-y-0 z-10 flex items-center from-chesscom-900 via-chesscom-900 to-transparent text-chesscom-200 hover:text-white',
        side === 'left' ? 'left-0 bg-gradient-to-r pr-4' : 'right-0 bg-gradient-to-l pl-4',
      )}
    >
      <Icon name={side === 'left' ? 'ChevronLeft' : 'ChevronRight'} size="md" />
    </button>
  );

  return (
    <nav className="ml-4 hidden min-w-0 flex-1 items-center gap-0.5 md:flex">
      <div className="relative flex min-w-0 items-center">
        {moreLeft && renderScrollBtn('left')}
        <div
          ref={scrollRef}
          className="flex min-w-0 items-center gap-0.5 overflow-x-auto py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {children}
        </div>
        {moreRight && renderScrollBtn('right')}
      </div>
      {adminMenu}
    </nav>
  );
}

export interface HeaderRightClusterProps {
  uiLang: string;
  languages: readonly { code: string; short: string }[];
  onLanguageChange: (code: string) => void;
  onOpenPalette?: () => void;
  paletteTitle: string;
  paletteSearchLabel: string;
  onOpenShortcuts?: () => void;
  shortcutsTitle: string;
  avatarEmoji: string;
  displayName?: string;
  username?: string;
  settingsTitle: string;
  logoutLabel: string;
  onLogout: () => void;
  onOpenDrawer: () => void;
  className?: never;
}

export function HeaderRightCluster({
  uiLang,
  languages,
  onLanguageChange,
  onOpenPalette,
  paletteTitle,
  paletteSearchLabel,
  onOpenShortcuts,
  shortcutsTitle,
  avatarEmoji,
  displayName,
  username,
  settingsTitle,
  logoutLabel,
  onLogout,
  onOpenDrawer,
}: HeaderRightClusterProps) {
  return (
    <div className="flex flex-1 items-center justify-end gap-2 md:flex-none">
      {onOpenPalette && (
        <button
          onClick={onOpenPalette}
          className="hidden shrink-0 items-center gap-2 rounded-md border border-chesscom-700 bg-chesscom-800/70 px-2.5 py-1.5 text-xs text-chesscom-300 hover:bg-chesscom-800 hover:text-white sm:inline-flex"
          title={paletteTitle}
        >
          <Icon name="Search" size="sm" />
          <span className="hidden min-[1800px]:inline">{paletteSearchLabel}</span>
          <kbd className="hidden rounded border border-chesscom-700 px-1 font-mono text-[11px] text-chesscom-300 min-[1800px]:inline">
            ⌘K
          </kbd>
        </button>
      )}
      {onOpenShortcuts && (
        <button
          onClick={onOpenShortcuts}
          className="hidden shrink-0 rounded-md p-2 text-chesscom-300 hover:bg-chesscom-800 hover:text-white min-[1800px]:inline-flex"
          title={shortcutsTitle}
        >
          <Icon name="Keyboard" size="md" />
        </button>
      )}
      <div className="hidden shrink-0 rounded-lg border border-chesscom-700 bg-chesscom-800 p-0.5 text-xs min-[1800px]:flex">
        {languages.map((l) => (
          <button
            key={l.code}
            onClick={() => onLanguageChange(l.code)}
            className={clsx(
              'rounded-md px-2 py-1 transition-colors',
              uiLang === l.code ? 'bg-gold-500 text-chesscom-900' : 'text-chesscom-300 hover:text-white',
            )}
          >
            {l.short}
          </button>
        ))}
      </div>

      <NavLink
        to="/settings"
        className="hidden shrink-0 items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-chesscom-800 sm:flex"
        title={`${displayName ?? ''} @${username ?? ''}`}
      >
        <span className="text-lg leading-none">{avatarEmoji}</span>
        <div className="hidden max-w-[10rem] text-right text-xs leading-tight xl:block">
          <div className="truncate font-medium">{displayName}</div>
          <div className="truncate text-[11px] text-chesscom-400">@{username}</div>
        </div>
      </NavLink>

      <NavLink
        to="/settings"
        className="hidden shrink-0 rounded-md p-2 text-chesscom-300 hover:bg-chesscom-800 hover:text-white xl:inline-flex"
        title={settingsTitle}
      >
        <Icon name="Settings" size="md" />
      </NavLink>

      <button
        onClick={onLogout}
        className="hidden shrink-0 items-center gap-1.5 rounded-md border border-chesscom-700 bg-chesscom-800/50 px-2.5 py-1.5 text-sm text-chesscom-200 hover:border-bad/60 hover:bg-bad/15 hover:text-white sm:inline-flex"
        title={logoutLabel}
      >
        <Icon name="LogOut" size="md" />
        <span className="hidden xl:inline">{logoutLabel}</span>
      </button>

      <button
        onClick={onOpenDrawer}
        className="rounded-lg p-2 text-chesscom-200 hover:bg-chesscom-800 md:hidden"
      >
        <Icon name="Menu" size="lg" />
      </button>
    </div>
  );
}

export interface MobileNavDrawerProps {
  logoLockup: ReactNode;
  onClose: () => void;
  userSummary?: {
    avatarEmoji: string;
    displayName: string;
    username: string;
  } | null;
  adminHeader?: string | null;
  adminItems?: readonly NavItemSpec[];
  uiLang: string;
  languages: readonly { code: string; short: string }[];
  onLanguageChange: (code: string) => void;
  logoutLabel: string;
  onLogout: () => void;
  children: ReactNode;
  className?: never;
}

export function MobileNavDrawer({
  logoLockup,
  onClose,
  userSummary,
  adminHeader,
  adminItems,
  uiLang,
  languages,
  onLanguageChange,
  logoutLabel,
  onLogout,
  children,
}: MobileNavDrawerProps) {
  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/50 md:hidden" onClick={onClose} />
      <aside className="fixed inset-y-0 right-0 z-50 flex w-72 max-w-[85vw] flex-col overflow-y-auto bg-chesscom-900 p-4 text-white md:hidden">
        <div className="mb-3 flex items-center justify-between">
          {logoLockup}
          <button onClick={onClose} className="rounded-lg p-1.5 text-chesscom-300 hover:bg-chesscom-800">
            <Icon name="X" size="lg" />
          </button>
        </div>
        {userSummary && (
          <NavLink
            to="/settings"
            className="mb-3 flex items-center gap-2 rounded-lg bg-chesscom-800/60 px-3 py-2 hover:bg-chesscom-800"
          >
            <span className="text-xl leading-none">{userSummary.avatarEmoji}</span>
            <div className="min-w-0 flex-1 leading-tight">
              <div className="truncate text-sm font-medium">{userSummary.displayName}</div>
              <div className="truncate text-xs text-chesscom-400">@{userSummary.username}</div>
            </div>
          </NavLink>
        )}
        <nav className="space-y-1">
          {children}
          {adminHeader && adminItems && (
            <>
              <div className="px-3 pt-4 pb-1 text-[11px] uppercase tracking-wide text-chesscom-400">{adminHeader}</div>
              {adminItems.map((item) => (
                <MobileNavItem key={item.to} to={item.to} icon={item.icon} label={item.label} />
              ))}
            </>
          )}
        </nav>
        <div className="mt-auto space-y-2 pt-6">
          <div className="flex gap-1">
            {languages.map((l) => (
              <button
                key={l.code}
                onClick={() => onLanguageChange(l.code)}
                className={clsx(
                  'flex-1 rounded-lg px-2 py-1 text-xs',
                  uiLang === l.code ? 'bg-gold-500 text-chesscom-900' : 'bg-chesscom-800 text-chesscom-200',
                )}
              >
                {l.short}
              </button>
            ))}
          </div>
          <button
            onClick={onLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-chesscom-200 hover:bg-chesscom-800"
          >
            <Icon name="LogOut" size="md" />
            {logoutLabel}
          </button>
        </div>
      </aside>
    </>
  );
}

export interface AppShellFrameProps {
  beforeHeader?: ReactNode;
  brandLogo: ReactNode;
  brandName: string;
  headerNav: ReactNode;
  headerRight: ReactNode;
  drawer?: ReactNode;
  version: string | null;
  changelogTitle: string;
  onOpenChangelog: () => void;
  footerExtra?: ReactNode;
  afterFooter?: ReactNode;
  children: ReactNode;
  className?: never;
}

export function AppShellFrame({
  beforeHeader,
  brandLogo,
  brandName,
  headerNav,
  headerRight,
  drawer,
  version,
  changelogTitle,
  onOpenChangelog,
  footerExtra,
  afterFooter,
  children,
}: AppShellFrameProps) {
  return (
    <div className="flex min-h-screen flex-col bg-panel dark:bg-chesscom-950">
      {beforeHeader}
      <header className="sticky top-0 z-30 bg-chesscom-900 text-white shadow-soft">
        <div className="mx-auto flex h-14 max-w-[1920px] items-center gap-2 px-3 sm:px-6">
          <NavLink to="/" className="flex shrink-0 items-center gap-2">
            {brandLogo}
            <span className="hidden text-base font-bold tracking-tight sm:inline">{brandName}</span>
          </NavLink>
          {headerNav}
          {headerRight}
        </div>
      </header>

      {drawer}

      <main className="flex-1">
        <div className="mx-auto max-w-7xl px-3 py-4 sm:px-6 sm:py-6">{children}</div>
      </main>

      <footer className="border-t border-chesscom-200 bg-white px-3 py-2 text-xs text-chesscom-400 dark:border-chesscom-800 dark:bg-chesscom-900">
        <div className="flex items-center justify-center gap-2">
          {version && (
            <button
              onClick={onOpenChangelog}
              className="hover:text-chesscom-700 dark:hover:text-chesscom-200"
              title={changelogTitle}
            >
              Patzer v{version}
            </button>
          )}
          {version && <span aria-hidden="true">·</span>}
          {footerExtra}
        </div>
      </footer>

      {afterFooter}
    </div>
  );
}
