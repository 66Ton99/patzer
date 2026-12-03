import type React from 'react';
import { Outlet } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { LANGUAGES } from '../lib/languages';
import { LogoMark, LogoLockup } from '../components/Logo';
import UpdateNotice from '../components/UpdateNotice';
import ChangelogModal from '../components/ChangelogModal';
import GitHubStar from '../components/GitHubStar';
import type { User } from '../state/auth';
import {
  AdminNavDropdown,
  AppShellFrame,
  DesktopNavBar,
  HeaderRightCluster,
  MobileNavDrawer,
  MobileNavItem,
  NavPill,
  type NavItemSpec,
} from '../components/ui';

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

  const navItems: NavItemSpec[] = [
    { to: '/', icon: 'Home', label: t('app.home') },
    { to: '/play', icon: 'Swords', label: t('home.playTitle') },
    { to: '/review', icon: 'BookOpen', label: t('home.reviewTitle') },
    { to: '/insights', icon: 'BarChart3', label: t('insights.title', { defaultValue: 'Insights' }) },
    { to: '/train', icon: 'Target', label: t('train.nav', { defaultValue: 'Train' }) },
    { to: '/learn', icon: 'GraduationCap', label: t('learn.nav') },
    { to: '/openings', icon: 'BookMarked', label: t('openings.nav', { defaultValue: 'Openings' }) },
    { to: '/plan', icon: 'ListChecks', label: t('plan.nav', { defaultValue: 'Plan' }) },
    { to: '/players', icon: 'Users', label: t('players.nav', { defaultValue: 'Players' }) },
    { to: '/lab', icon: 'Microscope', label: t('lab.nav', { defaultValue: 'Lab' }) },
  ];

  const adminItems: NavItemSpec[] = [
    { to: '/admin/users', icon: 'Users', label: t('admin.users') },
    { to: '/admin/system', icon: 'Server', label: t('admin.system') },
  ];

  return (
    <AppShellFrame
      beforeHeader={<UpdateNotice />}
      brandLogo={<LogoMark size={28} />}
      brandName={t('app.name')}
      headerNav={
        <DesktopNavBar
          scrollRef={navScrollRef}
          moreLeft={navMore.left}
          moreRight={navMore.right}
          onScroll={onNavScroll}
          adminMenu={
            user?.role === 'admin' ? (
              <AdminNavDropdown
                label={t('common.admin', { defaultValue: 'Admin' })}
                open={adminOpen}
                onToggle={() => setAdminOpen((open) => !open)}
                onClose={() => setAdminOpen(false)}
                items={adminItems}
              />
            ) : undefined
          }
        >
          {navItems.map((item) => (
            <NavPill key={item.to} to={item.to} icon={item.icon} label={item.label} />
          ))}
        </DesktopNavBar>
      }
      headerRight={
        <HeaderRightCluster
          uiLang={uiLang}
          languages={LANGUAGES}
          onLanguageChange={onLanguageChange}
          onOpenPalette={onOpenPalette}
          paletteTitle={t('palette.open')}
          paletteSearchLabel={t('palette.search', { defaultValue: 'Search' })}
          onOpenShortcuts={onOpenShortcuts}
          shortcutsTitle={t('shortcuts.title', { defaultValue: 'Keyboard shortcuts' })}
          avatarEmoji={user?.profile.avatar_emoji ?? '♟'}
          displayName={user?.profile.display_name}
          username={user?.username}
          settingsTitle={t('common.settings')}
          logoutLabel={t('common.logout')}
          onLogout={onLogout}
          onOpenDrawer={() => setNavOpen(true)}
        />
      }
      drawer={
        navOpen ? (
          <MobileNavDrawer
            logoLockup={<LogoLockup size={24} />}
            onClose={() => setNavOpen(false)}
            userSummary={
              user
                ? {
                    avatarEmoji: user.profile.avatar_emoji ?? '♟',
                    displayName: user.profile.display_name,
                    username: user.username,
                  }
                : null
            }
            adminHeader={user?.role === 'admin' ? t('common.admin') : null}
            adminItems={user?.role === 'admin' ? adminItems : undefined}
            uiLang={uiLang}
            languages={LANGUAGES}
            onLanguageChange={onLanguageChange}
            logoutLabel={t('common.logout')}
            onLogout={onLogout}
          >
            {navItems.map((item) => (
              <MobileNavItem key={item.to} to={item.to} icon={item.icon} label={item.label} />
            ))}
            <MobileNavItem to="/settings" icon="Settings" label={t('common.settings')} />
          </MobileNavDrawer>
        ) : undefined
      }
      version={version}
      changelogTitle={t('common.viewChangelog')}
      onOpenChangelog={() => setShowChangelog(true)}
      footerExtra={<GitHubStar />}
      afterFooter={showChangelog ? <ChangelogModal onClose={() => setShowChangelog(false)} /> : undefined}
    >
      <Outlet />
    </AppShellFrame>
  );
}
