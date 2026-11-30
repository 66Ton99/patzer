import type React from 'react';
import type { BoardLayout } from '../state/auth';

export interface AppLayoutTemplateProps {
  layout: BoardLayout;
  banner?: React.ReactNode;
  logo: React.ReactNode;
  nav: React.ReactNode;
  cluster: React.ReactNode;
  navFooter: React.ReactNode;
  mobileDrawer?: React.ReactNode;
  mainContent: React.ReactNode;
  pageFooter: React.ReactNode;
  modal?: React.ReactNode;
}

export function AppLayoutTemplate({
  layout,
  banner,
  logo,
  nav,
  cluster,
  navFooter,
  mobileDrawer,
  mainContent,
  pageFooter,
  modal,
}: AppLayoutTemplateProps) {
  return (
    <div
      className={`app-shell min-h-screen flex flex-col bg-panel dark:bg-chesscom-950 app-shell-${layout}`}
      data-app-layout={layout}
    >
      {banner}
      <div className="app-layout flex flex-col flex-1 min-h-screen">
        {/* Top bar (Patzer) / Left rail (Chess.com) */}
        <header className="app-header sticky top-0 z-30 bg-chesscom-900 text-white shadow-soft">
          <div className="app-header-inner mx-auto flex h-14 max-w-[1920px] items-center gap-2 px-3 sm:px-6">
            {logo}
            {nav}
            {cluster}
            <div className="app-nav-footer mt-auto hidden w-full border-t border-chesscom-700/60 pt-2 pb-1 text-center text-xs text-chesscom-400">
              {navFooter}
            </div>
          </div>
        </header>

        {mobileDrawer}

        {/* Main content wrapper */}
        <div className="app-main-area flex-1 flex flex-col min-w-0">
          <main className="app-main flex-1">
            <div className="app-main-container mx-auto max-w-7xl px-3 py-4 sm:px-6 sm:py-6">
              {mainContent}
            </div>
          </main>

          {/* Footer with version chip and the one place the repo is advertised. */}
          <footer className="app-footer border-t border-chesscom-200 bg-white px-3 py-2 text-xs text-chesscom-400 dark:border-chesscom-800 dark:bg-chesscom-900">
            {pageFooter}
          </footer>
        </div>
      </div>

      {modal}
    </div>
  );
}
