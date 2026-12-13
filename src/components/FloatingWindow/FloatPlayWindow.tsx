import React, { useCallback, useRef, useState } from 'react';
import { RunnerView } from './RunnerView';
import { PuzzleView } from './PuzzleView';
import { MergeView } from './MergeView';
import { ChessView } from './ChessView';

export type GameTabId = 'runner' | 'puzzle' | 'merge' | 'chess';

interface FloatPlayWindowProps {
  activeTab: GameTabId;
  onSelectTab: (tab: GameTabId) => void;
  ghostMode: boolean;
  ghostOpacity: number;
  onToggleGhost: () => void;
  pinned: boolean;
  onTogglePin: () => void;
  onHideToTray: () => void;
  position: { x: number; y: number };
  onPositionChange: (pos: { x: number; y: number }) => void;
  onResetPosition: () => void;
  stageBoundsRef: React.RefObject<HTMLDivElement | null>;
  windowFocused: boolean;
  onFocusWindow: () => void;
  puzzleSceneTrigger?: { index: number; nonce: number };
  chessModeTrigger?: { mode: 'ai' | 'mate'; nonce: number };
  mobileScale: number;
}

const TABS: Array<{ id: GameTabId; label: string }> = [
  { id: 'runner', label: 'Run' },
  { id: 'puzzle', label: 'Puzzle' },
  { id: 'merge', label: '2048' },
  { id: 'chess', label: 'Chess' },
];

export const FloatPlayWindow: React.FC<FloatPlayWindowProps> = ({
  activeTab,
  onSelectTab,
  ghostMode,
  ghostOpacity,
  onToggleGhost,
  pinned,
  onTogglePin,
  onHideToTray,
  position,
  onPositionChange,
  onResetPosition,
  stageBoundsRef,
  windowFocused,
  onFocusWindow,
  puzzleSceneTrigger,
  chessModeTrigger,
  mobileScale,
}) => {
  const [runnerScores, setRunnerScores] = useState({ score: 0, hi: 0 });
  const [puzzleStatus, setPuzzleStatus] = useState('0m 00:00');
  const [mergeScores, setMergeScores] = useState({ score: 0, best: 0 });
  const [chessStatus, setChessStatus] = useState('#01/12');
  const [dragging, setDragging] = useState(false);

  const dragOffsetRef = useRef<{
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);

  const winWidth = activeTab === 'runner' ? 520 : 376;
  const winHeight = activeTab === 'runner' ? 180 : 436;

  const handleRunnerScore = useCallback((score: number, hi: number) => {
    setRunnerScores({ score, hi });
  }, []);

  const handleMergeScore = useCallback((score: number, best: number) => {
    setMergeScores({ score, best });
  }, []);

  const handleTitleBarPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (ghostMode) return;
    if ((e.target as HTMLElement).closest('button')) return;
    e.preventDefault();
    onFocusWindow();
    setDragging(true);
    dragOffsetRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: position.x,
      origY: position.y,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleTitleBarPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging || !dragOffsetRef.current) return;
    const dx = e.clientX - dragOffsetRef.current.startX;
    const dy = e.clientY - dragOffsetRef.current.startY;
    const stageEl = stageBoundsRef.current;
    let nextX = dragOffsetRef.current.origX + dx;
    let nextY = dragOffsetRef.current.origY + dy;

    if (stageEl) {
      const rect = stageEl.getBoundingClientRect();
      const scaledW = winWidth * mobileScale;
      const scaledH = winHeight * mobileScale;
      const maxX = Math.max(0, (rect.width - scaledW) / 2);
      const maxY = Math.max(0, (rect.height - scaledH) / 2);
      nextX = Math.max(-maxX, Math.min(maxX, nextX));
      nextY = Math.max(-maxY, Math.min(maxY, nextY));
    }
    onPositionChange({ x: Math.round(nextX), y: Math.round(nextY) });
  };

  const handleTitleBarPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    setDragging(false);
    dragOffsetRef.current = null;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture already released
    }
  };

  const rightMetric =
    activeTab === 'runner' ? (
      <span className="flex items-center gap-2 font-mono text-[11px] tabular-nums">
        <span className="text-[#8E9BB8]">HI {String(runnerScores.hi).padStart(5, '0')}</span>
        <span className="font-semibold text-[#F0F3FA]">
          {String(runnerScores.score).padStart(5, '0')}
        </span>
      </span>
    ) : activeTab === 'puzzle' ? (
      <span className="font-mono text-[11px] font-medium tabular-nums text-[#F0F3FA]">
        {puzzleStatus}
      </span>
    ) : activeTab === 'merge' ? (
      <span className="flex items-center gap-2 font-mono text-[11px] tabular-nums">
        <span className="text-[#8E9BB8]">HI {mergeScores.best}</span>
        <span className="font-semibold text-[#F0F3FA]">{mergeScores.score}</span>
      </span>
    ) : (
      <span className="font-mono text-[11px] font-semibold tabular-nums text-[#F0F3FA]">
        {chessStatus}
      </span>
    );

  return (
    <div
      onMouseDown={() => {
        if (!ghostMode) onFocusWindow();
      }}
      aria-label="Interactive FloatPlay borderless window"
      className={`relative overflow-hidden rounded-[12px] bg-[#151822] fp-window-shadow transition-[width,height,opacity,box-shadow] duration-200 ease-out ${
        ghostMode ? 'pointer-events-none' : ''
      } ${
        windowFocused && !ghostMode
          ? 'ring-1 ring-[#2CE5C5]/55'
          : 'ring-1 ring-[#333B52]/90'
      }`}
      style={{
        width: `${winWidth}px`,
        height: `${winHeight}px`,
        opacity: ghostMode ? ghostOpacity : 1,
        transform: `translate3d(${position.x}px, ${position.y}px, 0) scale(${mobileScale})`,
        transformOrigin: 'center center',
      }}
    >
      {/* 34px FloatPlay Custom Borderless Titlebar */}
      <div
        onPointerDown={handleTitleBarPointerDown}
        onPointerMove={handleTitleBarPointerMove}
        onPointerUp={handleTitleBarPointerUp}
        onDoubleClick={onResetPosition}
        title="Drag to move window anywhere · Double-click to center"
        className={`flex h-[34px] w-full items-center justify-between border-b border-[#262C3D] bg-[#151822] px-3 select-none ${
          dragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      >
        <div className="flex items-center gap-2">
          {/* Authentic Traffic Lights */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onHideToTray}
              title="Hide to system tray (Ctrl+Alt+G)"
              aria-label="Hide FloatPlay window to tray"
              className="group flex h-3 w-3 items-center justify-center rounded-full border border-[#E0443E] bg-[#FF5F57] transition-transform hover:scale-110"
            >
              <span className="h-[1.5px] w-1.5 rounded bg-[#5A0A06] opacity-0 group-hover:opacity-100" />
            </button>
            <button
              type="button"
              onClick={onToggleGhost}
              title="Toggle Ghost Mode click-through (Ctrl+Alt+T)"
              aria-label="Toggle Ghost Mode"
              className="group flex h-3 w-3 items-center justify-center rounded-full border border-[#D89E24] bg-[#FEBC2E] transition-transform hover:scale-110"
            >
              <span className="h-[2px] w-[2px] rounded-full bg-[#6E4700] opacity-0 group-hover:opacity-100" />
            </button>
            <button
              type="button"
              onClick={onTogglePin}
              title={pinned ? 'Always on top (Pinned)' : 'Unpinned'}
              aria-label="Toggle always on top pin"
              className={`group flex h-3 w-3 items-center justify-center rounded-full border transition-transform hover:scale-110 ${
                pinned
                  ? 'border-[#1AAB29] bg-[#28C840]'
                  : 'border-[#333B52] bg-[#3A4F3E]'
              }`}
            >
              <span className="h-1 w-1 rounded-full bg-[#054D10] opacity-0 group-hover:opacity-100" />
            </button>
          </div>

          {/* Game Tab Strip */}
          <div
            role="tablist"
            aria-label="Select FloatPlay mini-game"
            className="flex items-center rounded-md border border-[#262C3D] bg-[#1E2230] p-0.5"
          >
            {TABS.map((tab) => {
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={isSelected}
                  type="button"
                  onClick={() => {
                    onSelectTab(tab.id);
                    onFocusWindow();
                  }}
                  className={`relative rounded px-2 py-0.5 text-[11px] font-medium transition-colors ${
                    isSelected
                      ? 'bg-[#292F42] text-[#F0F3FA]'
                      : 'text-[#A8B4CD] hover:text-[#F0F3FA]'
                  }`}
                >
                  {tab.label}
                  {isSelected && (
                    <span className="absolute bottom-0 left-1.5 right-1.5 h-[2px] rounded-full bg-[#2CE5C5]" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center">{rightMetric}</div>
      </div>

      {/* Active Game Surface */}
      <div className={activeTab === 'runner' ? 'block' : 'hidden'}>
        <RunnerView
          active={activeTab === 'runner'}
          paused={false}
          windowFocused={windowFocused && !ghostMode}
          onScoreChange={handleRunnerScore}
        />
      </div>
      <div className={activeTab === 'puzzle' ? 'block' : 'hidden'}>
        <PuzzleView
          active={activeTab === 'puzzle'}
          windowFocused={windowFocused && !ghostMode}
          initialSceneIndex={puzzleSceneTrigger}
          onStatusChange={setPuzzleStatus}
        />
      </div>
      <div className={activeTab === 'merge' ? 'block' : 'hidden'}>
        <MergeView
          active={activeTab === 'merge'}
          windowFocused={windowFocused && !ghostMode}
          onScoreChange={handleMergeScore}
        />
      </div>
      <div className={activeTab === 'chess' ? 'block' : 'hidden'}>
        <ChessView
          active={activeTab === 'chess'}
          windowFocused={windowFocused && !ghostMode}
          initialMode={chessModeTrigger}
          onStatusChange={setChessStatus}
        />
      </div>
    </div>
  );
};
