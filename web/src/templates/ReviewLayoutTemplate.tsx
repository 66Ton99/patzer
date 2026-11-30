import type React from 'react';
import type { BoardLayout } from '../state/auth';

export interface ReviewLayoutTemplateProps {
  layout: BoardLayout;
  header: React.ReactNode;
  oppBar: React.ReactNode;
  board: React.ReactNode;
  userBar: React.ReactNode;
  boardControls: React.ReactNode;
  sidebarControls: React.ReactNode;
  sideContent: React.ReactNode;
}

export function ReviewLayoutTemplate({
  layout,
  header,
  oppBar,
  board,
  userBar,
  boardControls,
  sidebarControls,
  sideContent,
}: ReviewLayoutTemplateProps) {
  return (
    <div
      className={`review-layout review-layout-${layout} mx-auto pb-12 lg:pb-0 ${
        layout === 'chesscom' ? 'w-full max-w-[1720px] 2xl:max-w-none' : 'max-w-7xl'
      }`}
      data-board-layout={layout}
    >
      <div className="mb-3 flex items-center justify-between gap-3">
        {header}
      </div>

      <div className="review-container flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-center lg:gap-6">
        {/* BOARD COLUMN */}
        <div className="review-board-col mx-auto w-full lg:mx-0 lg:flex-1">
          <div className="review-opp-bar">{oppBar}</div>

          <div className="review-board-wrapper relative my-1 flex items-stretch justify-center gap-2">
            {board}
          </div>

          <div className="review-user-bar">{userBar}</div>

          <div className="review-board-controls mt-2 space-y-2">
            {boardControls}
          </div>
        </div>

        {/* RIGHT RAIL */}
        <div className="review-side-col min-w-0 space-y-3 lg:w-[420px] lg:flex-initial lg:max-w-lg lg:min-h-0 lg:overflow-y-auto lg:pr-1">
          <div className="review-sidebar-controls hidden lg:flex flex-col gap-2">
            {sidebarControls}
          </div>

          {sideContent}
        </div>
      </div>
    </div>
  );
}
