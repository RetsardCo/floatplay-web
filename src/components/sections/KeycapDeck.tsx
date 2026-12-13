import React, { useEffect, useState } from 'react';
import { Keyboard } from 'lucide-react';

interface ShortcutSpec {
  id: string;
  keys: string[];
  matchCodes: string[];
  requireCtrlAlt?: boolean;
  title: string;
  detail: string;
}

const SHORTCUTS: ShortcutSpec[] = [
  {
    id: 'hide',
    keys: ['Ctrl', 'Alt', 'G'],
    matchCodes: ['KeyG'],
    requireCtrlAlt: true,
    title: 'Show / Hide to Tray',
    detail: 'Global Windows hotkey collapses FloatPlay to ~3 MB tray mode or brings it right back.',
  },
  {
    id: 'ghost',
    keys: ['Ctrl', 'Alt', 'T'],
    matchCodes: ['KeyT'],
    requireCtrlAlt: true,
    title: 'Toggle Ghost Mode',
    detail: 'Flips WS_EX_TRANSPARENT pass-through so mouse clicks go straight to apps behind it.',
  },
  {
    id: 'runner',
    keys: ['Space', '↑', '↓'],
    matchCodes: ['Space', 'ArrowUp', 'ArrowDown'],
    title: 'Runner & Grid Controls',
    detail: 'Jump / variable release / prowl in Cat Runner, or slide tiles in Puzzle and 2048.',
  },
  {
    id: 'chess',
    keys: ['Z', 'R', 'H', 'M'],
    matchCodes: ['KeyZ', 'KeyR', 'KeyH', 'KeyM'],
    title: 'Puzzle & Chess Quick Keys',
    detail: 'Undo (Z), Retry/Reset (R), Hint/Peek (H), and M1/M2/M3 Chess Mate tier jump (M).',
  },
];

export const KeycapDeck: React.FC = () => {
  const [pressedId, setPressedId] = useState<string | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'TEXTAREA' || target.tagName === 'INPUT')) return;
      for (const sc of SHORTCUTS) {
        if (sc.requireCtrlAlt) {
          if (e.ctrlKey && e.altKey && sc.matchCodes.includes(e.code)) {
            setPressedId(sc.id);
            return;
          }
        } else if (sc.matchCodes.includes(e.code)) {
          setPressedId(sc.id);
          return;
        }
      }
    };
    const onKeyUp = () => setPressedId(null);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-14 border-t border-[#262C3D]">
      <div className="flex items-center justify-between gap-4">
        <div>
          <span className="font-mono text-xs font-medium uppercase tracking-wider text-[#2CE5C5]">
            Keyboard-First Controls
          </span>
          <h2 className="mt-1.5 font-display text-2xl font-bold text-[#F0F3FA] sm:text-3xl">
            Every shortcut wired into muscle memory
          </h2>
        </div>
        <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[#333B52] bg-[#1E2230] px-3 py-1 font-mono text-xs text-[#A8B4CD]">
          <Keyboard className="h-3.5 w-3.5 text-[#2CE5C5]" />
          <span>Press keys on your keyboard to test</span>
        </span>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {SHORTCUTS.map((sc) => {
          const active = pressedId === sc.id;
          return (
            <button
              key={sc.id}
              type="button"
              onMouseDown={() => setPressedId(sc.id)}
              onMouseUp={() => setPressedId(null)}
              onMouseLeave={() => {
                if (pressedId === sc.id) setPressedId(null);
              }}
              className={`flex flex-col justify-between rounded-2xl border p-5 text-left transition-all ${
                active
                  ? 'translate-y-0.5 border-[#2CE5C5] bg-[#292F42] shadow-inner'
                  : 'border-[#333B52] bg-[#1E2230] hover:border-[#8E9BB8]'
              }`}
            >
              <div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {sc.keys.map((k) => (
                    <kbd
                      key={k}
                      className={`inline-flex min-w-7 items-center justify-center rounded-md border px-2 py-1 font-mono text-xs font-semibold transition-transform ${
                        active
                          ? 'translate-y-0.5 border-[#2CE5C5] bg-[#2CE5C5] text-[#0B151A]'
                          : 'border-[#333B52] bg-[#151822] text-[#F0F3FA] shadow-[0_2px_0_#0D1017]'
                      }`}
                    >
                      {k}
                    </kbd>
                  ))}
                </div>
                <h3 className="mt-4 font-display text-base font-semibold text-[#F0F3FA]">
                  {sc.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#A8B4CD]">{sc.detail}</p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};
