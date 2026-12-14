import React, { useState } from 'react';
import { Cpu, HardDrive, Layers } from 'lucide-react';
import { RELEASE, RUST_CRATES } from '../../data/release';

type FootprintTab = 'tray' | 'disk' | 'stack';

export const FootprintInspector: React.FC = () => {
  const [tab, setTab] = useState<FootprintTab>('tray');

  return (
    <section id="footprint" className="scroll-mt-20 mx-auto w-full max-w-6xl px-4 py-14 border-t border-[#262C3D]">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="font-mono text-xs font-medium uppercase tracking-wider text-[#2CE5C5]">
            Resource Footprint
          </span>
          <h2 className="mt-1.5 font-display text-2xl font-bold text-[#F0F3FA] sm:text-3xl">
            Built to sit quietly in memory until you summon it
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-1 self-start rounded-full border border-[#333B52] bg-[#1E2230] p-1">
          <button
            type="button"
            onClick={() => setTab('tray')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
              tab === 'tray'
                ? 'bg-[#2CE5C5] text-[#0B151A] font-semibold'
                : 'text-[#A8B4CD] hover:text-[#F0F3FA]'
            }`}
          >
            <Cpu className="h-3.5 w-3.5" />
            <span>Hidden in Tray</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('disk')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
              tab === 'disk'
                ? 'bg-[#2CE5C5] text-[#0B151A] font-semibold'
                : 'text-[#A8B4CD] hover:text-[#F0F3FA]'
            }`}
          >
            <HardDrive className="h-3.5 w-3.5" />
            <span>Binary on Disk</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('stack')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
              tab === 'stack'
                ? 'bg-[#2CE5C5] text-[#0B151A] font-semibold'
                : 'text-[#A8B4CD] hover:text-[#F0F3FA]'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            <span>Pure-Rust Stack</span>
          </button>
        </div>
      </div>

      <div className="mt-8 rounded-2xl border border-[#333B52] bg-[#1E2230] p-6">
        {tab === 'tray' && (
          <div className="grid gap-6 lg:grid-cols-2 lg:items-center">
            <div>
              <h3 className="font-display text-xl font-semibold text-[#F0F3FA]">
                Drops to ~3 MB RAM and 0% idle CPU when closed to tray
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#A8B4CD]">
                Closing the window hides it to the Windows notification area instead of running a
                background browser renderer. Start with Windows is enabled by default so FloatPlay
                boots quietly in the tray at ~3 MB RAM and 0% idle CPU (toggleable off anytime in
                the tray menu). The software framebuffer, decoded puzzle tiles, and event loop pause
                until{' '}
                <kbd className="rounded bg-[#292F42] px-1.5 py-0.5 font-mono text-xs text-[#F0F3FA]">
                  Ctrl+Alt+G
                </kbd>{' '}
                or a tray click restores your exact state.
              </p>

              <div className="mt-5 grid grid-cols-3 gap-3">
                <div className="rounded-xl border border-[#262C3D] bg-[#151822] p-3">
                  <div className="font-mono text-lg font-bold text-[#2CE5C5]">~3 MB</div>
                  <div className="mt-0.5 text-xs text-[#A8B4CD]">Tray Hidden RAM</div>
                </div>
                <div className="rounded-xl border border-[#262C3D] bg-[#151822] p-3">
                  <div className="font-mono text-lg font-bold text-[#F0F3FA]">0%</div>
                  <div className="mt-0.5 text-xs text-[#A8B4CD]">Idle CPU Usage</div>
                </div>
                <div className="rounded-xl border border-[#262C3D] bg-[#151822] p-3">
                  <div className="font-mono text-lg font-bold text-[#FF9F43]">Out-of-Proc</div>
                  <div className="mt-0.5 text-xs text-[#A8B4CD]">File Picker Helper</div>
                </div>
              </div>
            </div>

            <div className="space-y-4 rounded-xl border border-[#262C3D] bg-[#151822] p-5">
              <div className="flex items-center justify-between text-xs font-medium text-[#A8B4CD]">
                <span>Background Memory Footprint Comparison</span>
                <span className="font-mono text-[#8E9BB8]">Lower is better</span>
              </div>

              <div>
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-[#F0F3FA]">FloatPlay {RELEASE.tag} (Tray Hidden)</span>
                  <span className="font-mono font-semibold text-[#2CE5C5]">~3 MB RAM</span>
                </div>
                <div className="mt-1.5 h-3 w-full overflow-hidden rounded-full bg-[#252B3B]">
                  <div className="h-full w-[3%] min-w-[8px] rounded-full bg-[#2CE5C5]" />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs">
                  <span className="text-[#A8B4CD]">
                    Typical Chromium / Electron tray app (reference range)
                  </span>
                  <span className="font-mono text-[#98A4C0]">150–300 MB RAM</span>
                </div>
                <div className="mt-1.5 h-3 w-full overflow-hidden rounded-full bg-[#252B3B]">
                  <div className="h-full w-[78%] rounded-full bg-[#47546E]" />
                </div>
              </div>

              <p className="text-xs leading-relaxed text-[#8E9BB8]">
                Custom puzzle photo picking runs in a transient{' '}
                <code className="font-mono text-[#A8B4CD]">--pick-image</code> helper process so
                Windows Shell / WIC DLLs unload completely when the dialog closes.
              </p>
            </div>
          </div>
        )}

        {tab === 'disk' && (
          <div className="grid gap-6 lg:grid-cols-2 lg:items-center">
            <div>
              <h3 className="font-display text-xl font-semibold text-[#F0F3FA]">
                {RELEASE.sizeBytes.toLocaleString()} bytes ({RELEASE.sizeLabel}) total on disk — zero installers
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#A8B4CD]">
                Compiled with <code className="font-mono text-[#F0F3FA]">opt-level = &quot;s&quot;</code>,{' '}
                <code className="font-mono text-[#F0F3FA]">lto = &quot;thin&quot;</code>,{' '}
                <code className="font-mono text-[#F0F3FA]">panic = &quot;abort&quot;</code>, and
                stripped symbols. Everything needed for all four games, 100 Mate puzzles, and 4
                nature scenes lives inside one standalone executable.
              </p>

              <ul className="mt-4 space-y-2 font-mono text-xs text-[#A8B4CD]">
                <li>· Bundled nature scenes (4 JPEGs): 148,320 bytes (~145 KB)</li>
                <li>· Embedded Inter Regular + SemiBold subsets: 44,836 bytes (~44 KB)</li>
                <li>· Rust engine + UI + chess AI + 100 puzzles + ICO: remainder of {RELEASE.sizeLabel}</li>
              </ul>
            </div>

            <div className="space-y-4 rounded-xl border border-[#262C3D] bg-[#151822] p-5">
              <div className="flex items-center justify-between text-xs font-medium text-[#A8B4CD]">
                <span>Standalone Disk Footprint</span>
                <span className="font-mono text-[#8E9BB8]">Zero WebView2 / Electron</span>
              </div>

              <div>
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-[#F0F3FA]">
                    {RELEASE.fileName}
                  </span>
                  <span className="font-mono font-semibold text-[#2CE5C5]">{RELEASE.sizeLabel}</span>
                </div>
                <div className="mt-1.5 h-3 w-full overflow-hidden rounded-full bg-[#252B3B]">
                  <div className="h-full w-[2%] min-w-[8px] rounded-full bg-[#2CE5C5]" />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs">
                  <span className="text-[#A8B4CD]">
                    Typical Electron desktop bundle (reference range)
                  </span>
                  <span className="font-mono text-[#98A4C0]">80–150 MB</span>
                </div>
                <div className="mt-1.5 h-3 w-full overflow-hidden rounded-full bg-[#252B3B]">
                  <div className="h-full w-[82%] rounded-full bg-[#47546E]" />
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === 'stack' && (
          <div>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-lg font-semibold text-[#F0F3FA]">
                Exact 5 runtime dependencies from Cargo.toml (Rust edition 2024)
              </h3>
              <span className="font-mono text-xs text-[#2CE5C5]">No GPU context · No WebView</span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {RUST_CRATES.map((crate) => (
                <div
                  key={crate.name}
                  className="flex flex-col justify-between rounded-xl border border-[#262C3D] bg-[#151822] p-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-sm font-semibold text-[#F0F3FA]">
                        {crate.name}
                      </span>
                      <span className="rounded bg-[#292F42] px-1.5 py-0.5 font-mono text-[10px] text-[#2CE5C5]">
                        {crate.version}
                      </span>
                    </div>
                    <div className="mt-1.5 text-xs font-medium text-[#FF9F43]">{crate.role}</div>
                    <p className="mt-2 text-xs leading-relaxed text-[#A8B4CD]">{crate.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
