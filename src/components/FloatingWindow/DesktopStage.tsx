import React, { useEffect, useRef, useState } from 'react';
import {
  CheckSquare,
  Download,
  EyeOff,
  FileCode2,
  Ghost,
  Pin,
  RotateCcw,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { RELEASE } from '../../data/release';
import { soundFx } from '../../games/sound';
import { CatMark } from '../CatMark';
import { FloatPlayWindow, GameTabId } from './FloatPlayWindow';

type BackdropTab = 'notes' | 'code' | 'tasks';

interface DesktopStageProps {
  activeTab: GameTabId;
  onSelectTab: (tab: GameTabId) => void;
  puzzleSceneTrigger?: { index: number; nonce: number };
  chessModeTrigger?: { mode: 'ai' | 'mate'; nonce: number };
}

const INITIAL_NOTES = `# Sprint Notes — FloatPlay ${RELEASE.tag}

Try toggling Ghost Mode below (yellow dot or Ctrl+Alt+T),
then click directly inside these notes and type right through
the translucent FloatPlay window.

- Borderless 520x180 runner / 376x436 puzzle & chess bar
- Click-through WS_EX_TRANSPARENT mode leaves focus untouched
- Starts hidden in tray on Windows boot (toggle in tray menu)
- Hide to tray (red dot): ~3 MB RAM, 0% idle CPU`;

const INITIAL_TASKS = [
  { id: 1, text: 'Toggle Ghost Mode and click this checklist through the window', done: false },
  { id: 2, text: 'Drag the FloatPlay title bar anywhere across the stage', done: true },
  { id: 3, text: 'Hide to tray via red button and restore with state intact', done: false },
];

export const DesktopStage: React.FC<DesktopStageProps> = ({
  activeTab,
  onSelectTab,
  puzzleSceneTrigger,
  chessModeTrigger,
}) => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [backdropTab, setBackdropTab] = useState<BackdropTab>('notes');
  const [notesText, setNotesText] = useState(INITIAL_NOTES);
  const [tasks, setTasks] = useState(INITIAL_TASKS);

  const [ghostMode, setGhostMode] = useState(false);
  const [ghostOpacity, setGhostOpacity] = useState(0.45);
  const [pinned, setPinned] = useState(true);
  const [hiddenToTray, setHiddenToTray] = useState(false);
  const [windowFocused, setWindowFocused] = useState(true);
  const [soundOn, setSoundOn] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [stageWidth, setStageWidth] = useState(1024);

  // Measure stage width so mobile viewports scale the 520px Runner cleanly without horizontal overflow
  useEffect(() => {
    const updateWidth = () => {
      if (stageRef.current) {
        setStageWidth(stageRef.current.clientWidth);
      }
    };
    updateWidth();
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  // Global hotkeys matching FloatPlay desktop (Ctrl+Alt+G hide/show, Ctrl+Alt+T Ghost Mode)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.altKey && e.code === 'KeyG') {
        e.preventDefault();
        setHiddenToTray((prev) => !prev);
      } else if (e.ctrlKey && e.altKey && e.code === 'KeyT') {
        e.preventDefault();
        setGhostMode((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const targetLogicalWidth = activeTab === 'runner' ? 520 : 376;
  const availableW = Math.max(280, stageWidth - 28);
  const mobileScale = Math.min(1, availableW / targetLogicalWidth);

  const toggleSound = () => {
    setSoundOn((prev) => {
      const next = !prev;
      soundFx.enabled = next;
      if (next) soundFx.slide();
      return next;
    });
  };

  return (
    <section id="playground" className="scroll-mt-20 mx-auto w-full max-w-6xl px-4 pt-10 pb-14">
      {/* Crisp Hero Header */}
      <div className="mx-auto max-w-3xl text-center">
        <div className="inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1 rounded-2xl sm:rounded-full border border-[#333B52] bg-[#1E2230] px-3.5 py-1 text-xs text-[#A8B4CD]">
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
            <span className="h-2 w-2 rounded-full bg-[#2CE5C5]" />
            <span className="font-mono text-[#F0F3FA]">{RELEASE.sizeLabel}</span>
            <span>Portable Windows Binary</span>
          </span>
          <span className="text-[#8E9BB8]" aria-hidden="true">·</span>
          <span className="whitespace-nowrap">Pure Rust</span>
          <span className="text-[#8E9BB8]" aria-hidden="true">·</span>
          <span className="whitespace-nowrap">Zero Electron</span>
        </div>

        <h1 className="mt-5 font-display text-3xl font-bold tracking-tight text-[#F0F3FA] sm:text-5xl">
          Four offline mini-games in one borderless{' '}
          <span className="text-[#2CE5C5]">{RELEASE.sizeLabel}</span> floating window.
        </h1>

        <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-[#A8B4CD] sm:text-base">
          Play Cat Runner, Sliding Puzzle, 2048 Merge, and Chess directly in this interactive
          replica. Drag the window over the workspace notes, enable Ghost Mode to click straight
          through it, or collapse it to the tray.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <a
            href={RELEASE.downloadUrl}
            download={RELEASE.fileName}
            className="inline-flex h-11 items-center gap-2 rounded-full bg-[#2CE5C5] px-6 text-sm font-semibold text-[#0B151A] shadow-lg shadow-[#2CE5C5]/15 transition-colors hover:bg-[#52F0D4]"
          >
            <Download className="h-4 w-4" />
            <span>Download for Windows · {RELEASE.sizeLabel}</span>
          </a>
          <a
            href="#captures"
            className="inline-flex h-11 items-center gap-2 rounded-full border border-[#333B52] bg-[#1E2230] px-5 text-sm font-medium text-[#F0F3FA] transition-colors hover:border-[#2CE5C5]/60 hover:bg-[#292F42]"
          >
            <span>Inspect Native Rust Captures</span>
          </a>
        </div>
      </div>

      {/* Interactive Simulated Desktop Stage */}
      <div className="mt-10">
        <div
          ref={stageRef}
          className="relative flex min-h-[500px] w-full items-center justify-center overflow-hidden rounded-2xl border border-[#333B52] bg-[#0B0E14] shadow-2xl shadow-black/60"
        >
          {/* Simulated Workspace Editor Underneath */}
          <div className="absolute inset-0 flex flex-col">
            {/* Workspace Top Bar */}
            <div className="flex h-10 items-center justify-between border-b border-[#262C3D] bg-[#111520] px-4">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] font-medium text-[#8E9BB8]">
                  workspace://
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setBackdropTab('notes');
                      setWindowFocused(false);
                    }}
                    className={`rounded-md px-2.5 py-1 font-mono text-[11px] transition-colors ${
                      backdropTab === 'notes'
                        ? 'bg-[#1E2230] text-[#F0F3FA] border border-[#333B52]'
                        : 'text-[#8E9BB8] hover:text-[#F0F3FA]'
                    }`}
                  >
                    notes.md
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setBackdropTab('tasks');
                      setWindowFocused(false);
                    }}
                    className={`rounded-md px-2.5 py-1 font-mono text-[11px] transition-colors ${
                      backdropTab === 'tasks'
                        ? 'bg-[#1E2230] text-[#F0F3FA] border border-[#333B52]'
                        : 'text-[#8E9BB8] hover:text-[#F0F3FA]'
                    }`}
                  >
                    tasks.log
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setBackdropTab('code');
                      setWindowFocused(false);
                    }}
                    className={`hidden sm:inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-mono text-[11px] transition-colors ${
                      backdropTab === 'code'
                        ? 'bg-[#1E2230] text-[#F0F3FA] border border-[#333B52]'
                        : 'text-[#8E9BB8] hover:text-[#F0F3FA]'
                    }`}
                  >
                    <FileCode2 className="h-3 w-3" />
                    theme.rs
                  </button>
                </div>
              </div>
              <span className="hidden sm:inline font-mono text-[11px] text-[#8E9BB8]">
                {ghostMode
                  ? 'Ghost Mode active — clicks pass through'
                  : 'Click notes below or drag the window'}
              </span>
            </div>

            {/* Interactive Backdrop Content */}
            <div
              className="flex-1 overflow-auto p-5 sm:p-7"
              onMouseDown={() => setWindowFocused(false)}
            >
              {backdropTab === 'notes' && (
                <div className="mx-auto max-w-2xl">
                  <label htmlFor="stage-notes-editor" className="sr-only">
                    Interactive notes editor behind FloatPlay window
                  </label>
                  <textarea
                    id="stage-notes-editor"
                    value={notesText}
                    onChange={(e) => setNotesText(e.target.value)}
                    onFocus={() => setWindowFocused(false)}
                    rows={12}
                    spellCheck={false}
                    className="h-80 w-full resize-none rounded-xl border border-[#262C3D] bg-[#121621]/90 p-4 font-mono text-xs leading-relaxed text-[#A8B4CD] focus:border-[#2CE5C5]/60 focus:outline-none"
                  />
                </div>
              )}

              {backdropTab === 'tasks' && (
                <div className="mx-auto max-w-2xl space-y-2.5">
                  <div className="mb-3 font-mono text-xs font-medium text-[#8E9BB8]">
                    Interactive checklist (click checkboxes right through Ghost Mode)
                  </div>
                  {tasks.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() =>
                        setTasks((prev) =>
                          prev.map((item) =>
                            item.id === t.id ? { ...item, done: !item.done } : item,
                          ),
                        )
                      }
                      className="flex w-full items-center gap-3 rounded-xl border border-[#262C3D] bg-[#121621]/95 px-4 py-3 text-left transition-colors hover:border-[#333B52]"
                    >
                      {t.done ? (
                        <CheckSquare className="h-4 w-4 shrink-0 text-[#2CE5C5]" />
                      ) : (
                        <Square className="h-4 w-4 shrink-0 text-[#8E9BB8]" />
                      )}
                      <span
                        className={`text-sm ${
                          t.done ? 'line-through text-[#8E9BB8]' : 'text-[#F0F3FA]'
                        }`}
                      >
                        {t.text}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {backdropTab === 'code' && (
                <pre className="mx-auto max-w-2xl overflow-x-auto rounded-xl border border-[#262C3D] bg-[#121621]/95 p-4 font-mono text-xs leading-relaxed text-[#A8B4CD]">
{`// floatplay/src/ui/theme.rs
pub const BG: u32 = 0x0015_1822;
pub const SURFACE: u32 = 0x001E_2230;
pub const SURFACE_ELEVATED: u32 = 0x0029_2F42;
pub const BORDER: u32 = 0x0033_3B52;
pub const ACCENT: u32 = 0x002C_E5C5;
pub const BRAND_WARM: u32 = 0x00FF_9F43;

// Cargo.toml [profile.release]
// opt-level = "s", lto = "thin", panic = "abort", strip = true`}
                </pre>
              )}
            </div>
          </div>

          {/* Floating FloatPlay Window (or System Tray Pill when hidden) */}
          {!hiddenToTray ? (
            <div className="relative z-10 flex items-center justify-center p-4 pointer-events-none">
              <div className={ghostMode ? 'pointer-events-none' : 'pointer-events-auto'}>
                <FloatPlayWindow
                  activeTab={activeTab}
                  onSelectTab={onSelectTab}
                  ghostMode={ghostMode}
                  ghostOpacity={ghostOpacity}
                  onToggleGhost={() => setGhostMode((p) => !p)}
                  pinned={pinned}
                  onTogglePin={() => setPinned((p) => !p)}
                  onHideToTray={() => setHiddenToTray(true)}
                  position={position}
                  onPositionChange={setPosition}
                  onResetPosition={() => setPosition({ x: 0, y: 0 })}
                  stageBoundsRef={stageRef}
                  windowFocused={windowFocused}
                  onFocusWindow={() => setWindowFocused(true)}
                  puzzleSceneTrigger={puzzleSceneTrigger}
                  chessModeTrigger={chessModeTrigger}
                  mobileScale={mobileScale}
                />
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                setHiddenToTray(false);
                setWindowFocused(true);
              }}
              className="fp-glass-pill absolute bottom-4 right-4 z-20 flex items-center gap-2.5 rounded-full px-4 py-2 text-xs font-medium text-[#F0F3FA] shadow-xl transition-transform hover:scale-[1.02] hover:border-[#2CE5C5]"
            >
              <CatMark size={18} />
              <span>FloatPlay in Tray</span>
              <span className="font-mono text-[11px] text-[#2CE5C5]">~3 MB · 0% CPU</span>
              <span className="rounded-full bg-[#2CE5C5] px-2 py-0.5 text-[10px] font-semibold text-[#0B151A]">
                Restore
              </span>
            </button>
          )}
        </div>

        {/* Liquid-Glass Stage Control Dock */}
        <div className="fp-glass-pill mx-auto mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-2.5 shadow-lg shadow-black/30">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setGhostMode((p) => !p)}
              aria-pressed={ghostMode}
              className={`inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-xs font-medium transition-colors ${
                ghostMode
                  ? 'bg-[#FEBC2E] text-[#1A1200] font-semibold'
                  : 'border border-[#333B52] bg-[#1E2230] text-[#F0F3FA] hover:border-[#2CE5C5]/60'
              }`}
            >
              <Ghost className="h-3.5 w-3.5" />
              <span>Ghost Mode</span>
              <kbd className="hidden sm:inline rounded bg-black/25 px-1.5 py-0.5 font-mono text-[10px]">
                Ctrl+Alt+T
              </kbd>
            </button>

            <label className="flex items-center gap-2 rounded-full border border-[#333B52] bg-[#1E2230] px-3 py-1 text-xs text-[#A8B4CD]">
              <span>Opacity</span>
              <input
                type="range"
                min={25}
                max={85}
                value={Math.round(ghostOpacity * 100)}
                onChange={(e) => {
                  setGhostOpacity(Number(e.target.value) / 100);
                  if (!ghostMode) setGhostMode(true);
                }}
                aria-label="Ghost Mode opacity percentage"
                className="h-1.5 w-20 accent-[#2CE5C5] cursor-pointer"
              />
              <span className="w-8 text-right font-mono text-[11px] text-[#F0F3FA]">
                {Math.round(ghostOpacity * 100)}%
              </span>
            </label>

            <button
              type="button"
              onClick={() => {
                setHiddenToTray((p) => !p);
                setWindowFocused(true);
              }}
              className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[#333B52] bg-[#1E2230] px-3 text-xs font-medium text-[#F0F3FA] transition-colors hover:border-[#2CE5C5]/60"
            >
              <EyeOff className="h-3.5 w-3.5 text-[#FF5F57]" />
              <span>{hiddenToTray ? 'Restore Window' : 'Hide to Tray'}</span>
              <kbd className="hidden md:inline rounded bg-[#292F42] px-1.5 py-0.5 font-mono text-[10px] text-[#A8B4CD]">
                Ctrl+Alt+G
              </kbd>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPinned((p) => !p)}
              aria-pressed={pinned}
              className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[#333B52] bg-[#1E2230] px-3 text-xs font-medium text-[#A8B4CD] hover:text-[#F0F3FA]"
            >
              <Pin className={`h-3.5 w-3.5 ${pinned ? 'text-[#28C840]' : 'text-[#8E9BB8]'}`} />
              <span>{pinned ? 'Pinned' : 'Unpinned'}</span>
            </button>

            <button
              type="button"
              onClick={() => setPosition({ x: 0, y: 0 })}
              className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[#333B52] bg-[#1E2230] px-3 text-xs font-medium text-[#A8B4CD] hover:text-[#F0F3FA]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Center</span>
            </button>

            <button
              type="button"
              onClick={toggleSound}
              aria-pressed={soundOn}
              aria-label="Toggle retro sound effects"
              className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors ${
                soundOn
                  ? 'border-[#2CE5C5] bg-[#2CE5C5]/15 text-[#2CE5C5]'
                  : 'border-[#333B52] bg-[#1E2230] text-[#A8B4CD] hover:text-[#F0F3FA]'
              }`}
            >
              {soundOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
              <span>{soundOn ? 'Sound On' : 'Muted'}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
