import React, { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Film,
  Images,
  Maximize2,
  Pause,
  Play,
  X,
} from 'lucide-react';
import { assetUrl, NATIVE_CAPTURES, NativeCapture } from '../../data/release';
import { GameTabId } from '../FloatingWindow/FloatPlayWindow';

interface AppReelGalleryProps {
  onLaunchGame: (tab: GameTabId) => void;
}

export const AppReelGallery: React.FC<AppReelGalleryProps> = ({ onLaunchGame }) => {
  const [viewMode, setViewMode] = useState<'gallery' | 'reel'>('gallery');
  const [activeIdx, setActiveIdx] = useState(0);
  const [autoPlay, setAutoPlay] = useState(() => {
    if (typeof window === 'undefined') return true;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const current: NativeCapture = NATIVE_CAPTURES[activeIdx] ?? NATIVE_CAPTURES[0]!;

  useEffect(() => {
    if (viewMode !== 'gallery' || !autoPlay || lightboxOpen) return;
    const id = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % NATIVE_CAPTURES.length);
    }, 3200);
    return () => window.clearInterval(id);
  }, [viewMode, autoPlay, lightboxOpen]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Escape') setLightboxOpen(false);
      if (e.code === 'ArrowRight') setActiveIdx((prev) => (prev + 1) % NATIVE_CAPTURES.length);
      if (e.code === 'ArrowLeft')
        setActiveIdx((prev) => (prev - 1 + NATIVE_CAPTURES.length) % NATIVE_CAPTURES.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxOpen]);

  return (
    <section id="captures" className="scroll-mt-20 mx-auto w-full max-w-6xl px-4 py-14 border-t border-[#262C3D]">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="font-mono text-xs font-medium uppercase tracking-wider text-[#2CE5C5]">
            Native Rust Captures
          </span>
          <h2 className="mt-1.5 font-display text-2xl font-bold text-[#F0F3FA] sm:text-3xl">
            Pixel-exact 1.5x frames straight from floatplay.exe
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-[#A8B4CD]">
            Every screenshot below was dumped directly from FloatPlay&apos;s offscreen{' '}
            <code className="rounded bg-[#1E2230] px-1.5 py-0.5 font-mono text-xs text-[#F0F3FA]">
              softbuffer
            </code>{' '}
            +{' '}
            <code className="rounded bg-[#1E2230] px-1.5 py-0.5 font-mono text-xs text-[#F0F3FA]">
              fontdue
            </code>{' '}
            renderer at 150% DPI scaling without post-processing.
          </p>
        </div>

        {/* Mode Toggle: Interactive Explorer vs Animated Reel */}
        <div className="flex items-center gap-1 self-start rounded-full border border-[#333B52] bg-[#1E2230] p-1">
          <button
            type="button"
            onClick={() => setViewMode('gallery')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
              viewMode === 'gallery'
                ? 'bg-[#2CE5C5] text-[#0B151A] font-semibold'
                : 'text-[#A8B4CD] hover:text-[#F0F3FA]'
            }`}
          >
            <Images className="h-3.5 w-3.5" />
            <span>Capture Explorer</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('reel')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
              viewMode === 'reel'
                ? 'bg-[#2CE5C5] text-[#0B151A] font-semibold'
                : 'text-[#A8B4CD] hover:text-[#F0F3FA]'
            }`}
          >
            <Film className="h-3.5 w-3.5" />
            <span>Animated Reel</span>
          </button>
        </div>
      </div>

      {viewMode === 'gallery' ? (
        <div className="mt-8 min-w-0 rounded-2xl border border-[#333B52] bg-[#1E2230] p-4 sm:p-6">
          <div className="grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-center">
            {/* Main Stage Frame */}
            <div className="relative flex min-h-[360px] sm:min-h-[430px] items-center justify-center overflow-hidden rounded-xl border border-[#262C3D] bg-[#0D1017] p-4">
              <img
                src={assetUrl(current.file)}
                alt={current.title}
                className="max-h-[390px] w-auto rounded-lg object-contain shadow-2xl shadow-black/70"
              />
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                aria-label="Inspect full size native capture"
                className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-[#333B52] bg-[#151822]/90 px-3 py-1 text-[11px] font-medium text-[#F0F3FA] hover:border-[#2CE5C5]"
              >
                <Maximize2 className="h-3 w-3 text-[#2CE5C5]" />
                <span>Zoom</span>
              </button>
              <span className="absolute left-3 top-3 rounded-full border border-[#333B52] bg-[#151822]/90 px-2.5 py-0.5 font-mono text-[11px] text-[#A8B4CD]">
                {current.pixelWidth}×{current.pixelHeight}px (1.5× DPI)
              </span>
            </div>

            {/* Capture Metadata & Controls */}
            <div className="flex flex-col justify-between gap-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full border border-[#333B52] bg-[#292F42] px-2.5 py-0.5 font-mono text-[11px] text-[#2CE5C5]">
                    {String(activeIdx + 1).padStart(2, '0')} /{' '}
                    {String(NATIVE_CAPTURES.length).padStart(2, '0')}
                  </span>
                  <span className="font-mono text-xs text-[#98A4C0]">{current.dims} logical</span>
                </div>

                <h3 className="mt-3 font-display text-xl font-semibold text-[#F0F3FA]">
                  {current.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#A8B4CD]">{current.caption}</p>

                <div className="mt-4 inline-flex items-center rounded-lg border border-[#262C3D] bg-[#151822] px-3 py-1.5 font-mono text-[11px] text-[#A8B4CD]">
                  1:1 Native Capture · softbuffer + fontdue
                </div>
              </div>

              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => onLaunchGame(current.game)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#2CE5C5] px-4 py-2.5 text-xs font-semibold text-[#0B151A] transition-colors hover:bg-[#52F0D4]"
                >
                  <span>Try this game live</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>

                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setActiveIdx(
                          (prev) => (prev - 1 + NATIVE_CAPTURES.length) % NATIVE_CAPTURES.length,
                        )
                      }
                      aria-label="Previous capture"
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-[#333B52] bg-[#292F42] text-[#F0F3FA] hover:border-[#2CE5C5]"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveIdx((prev) => (prev + 1) % NATIVE_CAPTURES.length)}
                      aria-label="Next capture"
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-[#333B52] bg-[#292F42] text-[#F0F3FA] hover:border-[#2CE5C5]"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setAutoPlay((p) => !p)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#333B52] bg-[#292F42] px-3.5 text-xs font-medium text-[#F0F3FA] hover:border-[#2CE5C5]"
                  >
                    {autoPlay ? (
                      <>
                        <Pause className="h-3.5 w-3.5 text-[#2CE5C5]" />
                        <span>Pause Reel</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-3.5 w-3.5 text-[#2CE5C5]" />
                        <span>Auto Cycle</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Thumbnail Filmstrip */}
          <div className="fp-scrollbar mt-5 flex gap-2.5 overflow-x-auto pb-2">
            {NATIVE_CAPTURES.map((cap, idx) => {
              const selected = idx === activeIdx;
              return (
                <button
                  key={cap.id}
                  type="button"
                  onClick={() => {
                    setActiveIdx(idx);
                    setAutoPlay(false);
                  }}
                  className={`group flex w-36 shrink-0 flex-col overflow-hidden rounded-lg border text-left transition-colors ${
                    selected
                      ? 'border-[#2CE5C5] bg-[#292F42]'
                      : 'border-[#333B52] bg-[#151822] hover:border-[#8E9BB8]'
                  }`}
                >
                  <div className="flex h-20 w-full items-center justify-center bg-[#0D1017] p-1.5">
                    <img
                      src={assetUrl(cap.file)}
                      alt=""
                      className="max-h-full max-w-full rounded object-contain"
                    />
                  </div>
                  <div className="truncate px-2 py-1.5 text-[11px] font-medium text-[#F0F3FA]">
                    {cap.title}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="mt-8 rounded-2xl border border-[#333B52] bg-[#1E2230] p-4 sm:p-6">
          <div className="flex flex-col items-center">
            <img
              src={assetUrl('captures/floatplay-reel.webp')}
              alt="Animated sequence cycling through native 1.5x Rust captures of Cat Runner, Sliding Puzzle, 2048 Merge, and Chess"
              className="max-h-[520px] w-auto rounded-xl border border-[#262C3D] shadow-2xl shadow-black/60"
            />
            <p className="mt-4 text-center font-mono text-xs text-[#A8B4CD]">
              8-scene animated WebP filmstrip composited directly from floatplay.exe --dump-all BMPs
            </p>
          </div>
        </div>
      )}

      {/* Lightbox Modal */}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={current.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D1017]/90 p-4 backdrop-blur-sm"
          onClick={() => setLightboxOpen(false)}
        >
          <div
            className="relative max-w-3xl rounded-2xl border border-[#333B52] bg-[#151822] p-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between gap-4">
              <div>
                <div className="font-display text-base font-semibold text-[#F0F3FA]">
                  {current.title}
                </div>
                <div className="font-mono text-xs text-[#A8B4CD]">
                  {current.pixelWidth}×{current.pixelHeight}px native softbuffer capture
                </div>
              </div>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label="Close capture lightbox"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[#333B52] bg-[#1E2230] text-[#F0F3FA] hover:border-[#2CE5C5]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <img
              src={assetUrl(current.file)}
              alt={current.title}
              className="max-h-[75vh] w-auto rounded-lg object-contain"
            />
          </div>
        </div>
      )}
    </section>
  );
};
