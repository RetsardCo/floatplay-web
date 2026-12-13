import React, { useState } from 'react';
import { ArrowUpRight, Check, Copy, Cpu, Grid3X3, Image as ImageIcon, Zap } from 'lucide-react';
import { assetUrl, NATURE_SCENES } from '../../data/release';
import { GameTabId } from '../FloatingWindow/FloatPlayWindow';

interface GamesShowcaseProps {
  onLaunchGame: (tab: GameTabId, opts?: { puzzleScene?: number; chessMode?: 'ai' | 'mate' }) => void;
}

const PUZZLES_TXT_SAMPLE = `# Title | FEN | mate_in (1..=3)  OR  FEN | mate_in
Back-Rank Strike | 6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1 | 1
Philidor Legacy | 5r1k/6pp/7N/8/8/1Q6/8/6K1 w - - 0 1 | 2`;

export const GamesShowcase: React.FC<GamesShowcaseProps> = ({ onLaunchGame }) => {
  const [selectedScene, setSelectedScene] = useState(0);
  const [copiedTxt, setCopiedTxt] = useState(false);

  const copyPuzzlesExample = async () => {
    try {
      await navigator.clipboard.writeText(PUZZLES_TXT_SAMPLE);
      setCopiedTxt(true);
      window.setTimeout(() => setCopiedTxt(false), 1800);
    } catch {
      // Ignore clipboard failures in restricted contexts
    }
  };

  return (
    <section id="games" className="scroll-mt-20 mx-auto w-full max-w-6xl px-4 py-14 border-t border-[#262C3D]">
      <div className="max-w-2xl">
        <span className="font-mono text-xs font-medium uppercase tracking-wider text-[#2CE5C5]">
          Four Built-In Modes
        </span>
        <h2 className="mt-1.5 font-display text-2xl font-bold text-[#F0F3FA] sm:text-3xl">
          Fast reflex runs, spatial tile puzzles, and tactical chess
        </h2>
        <p className="mt-2 text-sm text-[#A8B4CD]">
          Every game renders straight into FloatPlay&apos;s software pixel canvas and auto-saves
          progress to{' '}
          <code className="rounded bg-[#1E2230] px-1.5 py-0.5 font-mono text-xs text-[#F0F3FA]">
            %APPDATA%\FloatPlay\state.bin
          </code>
          .
        </p>
      </div>

      {/* Asymmetric Opaque Bento Grid */}
      <div className="mt-8 grid gap-5 md:grid-cols-2">
        {/* Card 1: Cat Runner */}
        <article className="flex min-w-0 flex-col justify-between rounded-2xl border border-[#333B52] bg-[#1E2230] p-6">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#292F42] px-2.5 py-1 font-mono text-[11px] font-medium text-[#FF9F43]">
                <Zap className="h-3.5 w-3.5" />
                520×180 Bar
              </span>
              <span className="font-mono text-xs text-[#8E9BB8]">120 Hz Fixed Step</span>
            </div>
            <h3 className="mt-4 font-display text-xl font-semibold text-[#F0F3FA]">Cat Runner</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#A8B4CD]">
              Endless ginger rooftop runner with variable-height jump release, fast-fall crouch
              hitbox shrinking, parallax skylines, and a smooth midnight-to-plum dusk shift every
              700 points.
            </p>
            <ul className="mt-4 space-y-1.5 font-mono text-xs text-[#A8B4CD]">
              <li>· Jump buffer + variable cut on Space/Up release</li>
              <li>· Chimneys, succulent planters, AC units, and flying drones</li>
              <li>· Persistent HI score across restarts</li>
            </ul>
          </div>
          <div className="mt-5 pt-4 border-t border-[#262C3D]">
            <button
              type="button"
              onClick={() => onLaunchGame('runner')}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#292F42] px-4 py-2 text-xs font-semibold text-[#F0F3FA] border border-[#333B52] hover:border-[#2CE5C5] hover:text-[#2CE5C5]"
            >
              <span>Play Cat Runner in Window</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </article>

        {/* Card 2: Sliding Puzzle + Interactive 4-scene strip */}
        <article className="flex min-w-0 flex-col justify-between rounded-2xl border border-[#333B52] bg-[#1E2230] p-6">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#292F42] px-2.5 py-1 font-mono text-[11px] font-medium text-[#2CE5C5]">
                <ImageIcon className="h-3.5 w-3.5" />
                3×3 · 4×4 · 5×5
              </span>
              <span className="font-mono text-xs text-[#8E9BB8]">zune-jpeg 0.5</span>
            </div>
            <h3 className="mt-4 font-display text-xl font-semibold text-[#F0F3FA]">
              Sliding Photo Puzzle
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#A8B4CD]">
              Ships with four bundled nature JPEGs decoded in pure Rust plus out-of-process custom
              image import (+Img or drag-and-drop) so heavyweight OS codecs never bloat the main
              process.
            </p>

            {/* Interactive 4-Scene Nature Selector */}
            <div className="mt-4 grid grid-cols-4 gap-2">
              {NATURE_SCENES.map((scene, idx) => {
                const active = selectedScene === idx;
                return (
                  <button
                    key={scene.id}
                    type="button"
                    onClick={() => setSelectedScene(idx)}
                    className={`group overflow-hidden rounded-lg border text-left transition-colors ${
                      active
                        ? 'border-[#2CE5C5] ring-1 ring-[#2CE5C5]'
                        : 'border-[#333B52] hover:border-[#8E9BB8]'
                    }`}
                  >
                    <img
                      src={assetUrl(scene.file)}
                      alt={`${scene.label} scene`}
                      className="h-14 w-full object-cover"
                    />
                    <div className="bg-[#151822] px-1.5 py-1 text-center font-mono text-[10px] font-medium text-[#F0F3FA]">
                      {scene.label}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 pt-4 border-t border-[#262C3D]">
            <button
              type="button"
              onClick={() => onLaunchGame('puzzle', { puzzleScene: selectedScene })}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#292F42] px-4 py-2 text-xs font-semibold text-[#F0F3FA] border border-[#333B52] hover:border-[#2CE5C5] hover:text-[#2CE5C5]"
            >
              <span>Load {NATURE_SCENES[selectedScene]?.label} in Window</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
            <span className="font-mono text-[11px] text-[#8E9BB8]">Peek (H) · Drop PNG/JPG</span>
          </div>
        </article>

        {/* Card 3: 2048 Merge */}
        <article className="flex min-w-0 flex-col justify-between rounded-2xl border border-[#333B52] bg-[#1E2230] p-6">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#292F42] px-2.5 py-1 font-mono text-[11px] font-medium text-[#FEBC2E]">
                <Grid3X3 className="h-3.5 w-3.5" />
                4×4 Classic Grid
              </span>
              <span className="font-mono text-xs text-[#8E9BB8]">Single-Step Undo</span>
            </div>
            <h3 className="mt-4 font-display text-xl font-semibold text-[#F0F3FA]">2048 Merge</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#A8B4CD]">
              Clean 4×4 sliding number merge with FloatPlay&apos;s high-contrast tile palette,
              single-step Undo (Z), keyboard or swipe controls, and continuous play beyond the 2048
              milestone tile.
            </p>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {[2, 4, 8, 16, 64, 256, 1024, 2048].map((val) => {
                const bg =
                  val === 2
                    ? '#3A3D47'
                    : val === 4
                      ? '#484C5C'
                      : val === 8
                        ? '#D9773B'
                        : val === 16
                          ? '#DC5A38'
                          : val === 64
                            ? '#C92E5C'
                            : val === 256
                              ? '#DFB330'
                              : val === 1024
                                ? '#ECCB22'
                                : '#28C840';
                const fg = val >= 256 && val < 2048 ? '#161619' : val === 2048 ? '#071C0C' : '#F0F3FA';
                return (
                  <span
                    key={val}
                    className="rounded-md px-2 py-1 font-mono text-[11px] font-bold"
                    style={{ backgroundColor: bg, color: fg }}
                  >
                    {val}
                  </span>
                );
              })}
            </div>
          </div>
          <div className="mt-5 pt-4 border-t border-[#262C3D]">
            <button
              type="button"
              onClick={() => onLaunchGame('merge')}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#292F42] px-4 py-2 text-xs font-semibold text-[#F0F3FA] border border-[#333B52] hover:border-[#2CE5C5] hover:text-[#2CE5C5]"
            >
              <span>Play 2048 in Window</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </article>

        {/* Card 4: Pure-Rust Chess + Custom puzzles.txt */}
        <article className="flex min-w-0 flex-col justify-between rounded-2xl border border-[#333B52] bg-[#1E2230] p-6">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#292F42] px-2.5 py-1 font-mono text-[11px] font-medium text-[#2CE5C5]">
                <Cpu className="h-3.5 w-3.5" />
                AI + 100 Mate Puzzles
              </span>
              <span className="font-mono text-xs text-[#8E9BB8]">M1 · M2 · M3</span>
            </div>
            <h3 className="mt-4 font-display text-xl font-semibold text-[#F0F3FA]">
              Pure-Rust Chess &amp; Mate Puzzles
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#A8B4CD]">
              Play against Easy, Med, or Hard AI (backed by a 39-line classical opening book), or
              solve 100 built-in forced mates (40 M1, 35 M2, 25 M3) using v0.2.1 full play-out mode.
              Add up to 500 custom FEN puzzles in{' '}
              <code className="rounded bg-[#151822] px-1 py-0.5 font-mono text-[11px] text-[#F0F3FA]">
                %APPDATA%\FloatPlay\puzzles.txt
              </code>
              .
            </p>

            {/* Copyable puzzles.txt snippet */}
            <div className="mt-4 rounded-xl border border-[#262C3D] bg-[#151822] p-3">
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#262C3D]">
                <span className="font-mono text-[11px] text-[#8E9BB8]">puzzles.txt format</span>
                <button
                  type="button"
                  onClick={copyPuzzlesExample}
                  className="inline-flex items-center gap-1 rounded px-2 py-0.5 font-mono text-[11px] text-[#2CE5C5] hover:bg-[#292F42]"
                >
                  {copiedTxt ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  <span>{copiedTxt ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              <pre className="mt-2 overflow-x-auto font-mono text-[11px] leading-relaxed text-[#A8B4CD]">
                {PUZZLES_TXT_SAMPLE}
              </pre>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-2 pt-4 border-t border-[#262C3D]">
            <button
              type="button"
              onClick={() => onLaunchGame('chess', { chessMode: 'mate' })}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#292F42] px-4 py-2 text-xs font-semibold text-[#F0F3FA] border border-[#333B52] hover:border-[#2CE5C5] hover:text-[#2CE5C5]"
            >
              <span>Solve M1–M3 in Window</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onLaunchGame('chess', { chessMode: 'ai' })}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#151822] px-4 py-2 text-xs font-medium text-[#A8B4CD] border border-[#333B52] hover:border-[#2CE5C5] hover:text-[#F0F3FA]"
            >
              <span>Play vs AI</span>
            </button>
          </div>
        </article>
      </div>
    </section>
  );
};
