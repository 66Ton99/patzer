import type React from 'react';
import type { BoardLayout } from '../state/auth';

export interface LabLayoutTemplateProps {
  layout: BoardLayout;
  header: React.ReactNode;
  turnIndicator: React.ReactNode;
  board: React.ReactNode;
  boardControls: React.ReactNode;
  boardFen: React.ReactNode;
  sidebarControls: React.ReactNode;
  sidebarFen: React.ReactNode;
  analysisContent: React.ReactNode;
}

export function LabLayoutTemplate({
  layout,
  header,
  turnIndicator,
  board,
  boardControls,
  boardFen,
  sidebarControls,
  sidebarFen,
  analysisContent,
}: LabLayoutTemplateProps) {
  return (
    <div
      className={`lab-layout lab-layout-${layout} mx-auto pb-12 lg:pb-0 ${
        layout === 'chesscom' ? 'w-full max-w-[1720px] 2xl:max-w-none' : 'max-w-7xl space-y-5'
      }`}
      data-board-layout={layout}
    >
      <header className="lab-header mb-3 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>{header}</div>
        <div className="text-xs text-chesscom-500">{turnIndicator}</div>
      </header>

      <div className="lab-container flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-center lg:gap-6">
        {/* Board pane */}
        <section className="lab-board-col mx-auto w-full lg:mx-0 lg:flex-1 space-y-2">
          <div className="lab-board-wrapper flex justify-center my-1">
            {board}
          </div>

          <div className="lab-board-controls card p-2.5">
            {boardControls}
          </div>

          <div className="lab-board-fen card space-y-2 p-3">
            {boardFen}
          </div>
        </section>

        {/* Analysis pane */}
        <aside className="lab-side-col min-w-0 space-y-3 lg:w-[420px] lg:flex-initial lg:max-w-lg lg:min-h-0 lg:overflow-y-auto lg:pr-1">
          <div className="lab-sidebar-controls hidden lg:block card p-2.5">
            {sidebarControls}
          </div>

          <div className="lab-sidebar-fen hidden lg:block card space-y-2 p-3">
            {sidebarFen}
          </div>

          {analysisContent}
        </aside>
      </div>
    </div>
  );
}
