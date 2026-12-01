import { Fragment, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { clsx } from 'clsx';
import { LogoMark } from './Logo';
import { LANGUAGES, normalizeLanguage } from '../lib/languages';
import GitHubStar from './GitHubStar';

export interface AuthShellProps {
  title?: string;
  subtitle?: string;
  width?: 'sm' | 'xl';
  headerTitle?: string;
  headerSubtitle?: string;
  cardVariant?: 'default' | 'bare' | 'setup';
  showLanguagePicker?: boolean;
  showGitHubStar?: boolean;
  children: ReactNode;
}

// Shared visual frame for the unauthenticated pages (login / signup / forgot /
// reset / verify / setup) so they all read as the same product.
export default function AuthShell({
  title,
  subtitle,
  width = 'sm',
  headerTitle,
  headerSubtitle,
  cardVariant = 'default',
  showLanguagePicker = true,
  showGitHubStar = true,
  children,
}: AuthShellProps) {
  const { t, i18n } = useTranslation();
  const isSetup = cardVariant === 'setup';

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-cream px-4 py-10 dark:bg-ink-900">
      <div className="pointer-events-none absolute -left-40 -top-40 h-[480px] w-[480px] rounded-full bg-amber-200/30 blur-3xl dark:bg-amber-700/10" />
      <div className="pointer-events-none absolute -bottom-40 -right-40 h-[480px] w-[480px] rounded-full bg-emerald-200/30 blur-3xl dark:bg-emerald-700/10" />
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className={clsx('relative w-full', width === 'xl' ? 'max-w-xl' : 'max-w-sm')}
      >
        <div className={clsx(isSetup ? 'mb-6' : 'mb-8', 'flex flex-col items-center text-center')}>
          <LogoMark size={64} className="mb-3" />
          <h1 className="text-3xl font-bold tracking-tight">{headerTitle ?? t('app.name')}</h1>
          <p className={isSetup ? 'page-sub' : 'mt-1 text-sm text-ink-500'}>
            {headerSubtitle ?? t('app.tagline')}
          </p>
        </div>

        {cardVariant === 'bare' ? (
          children
        ) : cardVariant === 'setup' ? (
          <div className="card overflow-hidden p-6 shadow-lift sm:p-8">{children}</div>
        ) : (
          <div className="card space-y-4 p-6 shadow-lift">
            <div>
              {title && <h2 className="text-lg font-semibold">{title}</h2>}
              {subtitle && <p className="mt-1 text-sm text-ink-500">{subtitle}</p>}
            </div>
            {children}
          </div>
        )}

        {showLanguagePicker && (
          <div className="mt-6 flex justify-center gap-3 text-xs text-ink-400">
            {LANGUAGES.map((l, i) => (
              <Fragment key={l.code}>
                {i > 0 && <span>·</span>}
                <button
                  type="button"
                  onClick={() => i18n.changeLanguage(l.code)}
                  className={`px-2 py-1 ${normalizeLanguage(i18n.language) === l.code ? 'text-ink-700 underline dark:text-ink-200' : 'hover:text-ink-700'}`}
                >
                  {l.short}
                </button>
              </Fragment>
            ))}
          </div>
        )}

        {/* The login card is also where someone evaluating Patzer lands, so the
            repo gets one quiet line here too. */}
        {showGitHubStar && (
          <div className="mt-2 flex justify-center">
            <GitHubStar />
          </div>
        )}
      </motion.div>
    </div>
  );
}
