import type React from 'react';
import type { BoardLayout } from '../state/auth';

export interface PlayLayoutTemplateProps {
  layout: BoardLayout;
  oppBar: React.ReactNode;
  notifications?: React.ReactNode;
  board: React.ReactNode;
  userBar: React.ReactNode;
  boardControls: React.ReactNode;
  phoneStatus?: React.ReactNode;
  premovesBar?: React.ReactNode;
  coachCard?: React.ReactNode;
  movesCard: React.ReactNode;
  sidebarControls: React.ReactNode;
  resultCard?: React.ReactNode;
  phoneActionBar?: React.ReactNode;
  modals?: React.ReactNode;
}

export function PlayLayoutTemplate({
  layout,
  oppBar,
  notifications,
  board,
  userBar,
  boardControls,
  phoneStatus,
  premovesBar,
  coachCard,
  movesCard,
  sidebarControls,
  resultCard,
  phoneActionBar,
  modals,
}: PlayLayoutTemplateProps) {
  return (
    <div
      className={`play-layout play-layout-${layout} mx-auto pb-24 lg:pb-0 ${
        layout === 'chesscom' ? 'w-full max-w-[1720px] 2xl:max-w-none' : 'max-w-7xl'
      }`}
      data-board-layout={layout}
    >
      <div className="play-container flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-center lg:gap-6">
        {/* BOARD COLUMN */}
        <div className="play-board-col mx-auto w-full lg:mx-0 lg:flex-1">
          <div className="play-opp-bar">{oppBar}</div>

          {notifications}

          <div className="play-board-wrapper my-1 sm:my-1.5 flex justify-center">
            {board}
          </div>

          <div className="play-user-bar">{userBar}</div>

          <div className="play-board-controls">{boardControls}</div>

          {phoneStatus}

          {premovesBar}
        </div>

        {/* SIDE PANEL */}
        <div className="play-side-col flex-1 space-y-3 lg:w-[360px] lg:flex-initial lg:max-w-md">
          {coachCard && <div className="play-coach-card">{coachCard}</div>}

          <div className="play-moves-card card hidden max-h-72 overflow-auto p-4 lg:block">
            {movesCard}
          </div>

          <div className="play-sidebar-controls hidden lg:flex">
            {sidebarControls}
          </div>

          <div className="play-result-card">{resultCard}</div>
        </div>
      </div>

      {phoneActionBar}
      {modals}
    </div>
  );
}
