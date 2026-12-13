export interface NativeCapture {
  id: string;
  file: string;
  game: 'runner' | 'puzzle' | 'merge' | 'chess';
  title: string;
  caption: string;
  dims: string;
  pixelWidth: number;
  pixelHeight: number;
}

export interface CrateDependency {
  name: string;
  version: string;
  role: string;
  detail: string;
}

export const BASE_URL = import.meta.env.BASE_URL;

export const assetUrl = (relativePath: string): string => {
  const normalized = relativePath.startsWith('/') ? relativePath.slice(1) : relativePath;
  return `${BASE_URL}${normalized}`;
};

export const RELEASE = {
  appName: 'FloatPlay',
  version: '0.2.1',
  tag: 'v0.2.1',
  fileName: 'floatplay-v0.2.1-windows-x64.exe',
  sizeBytes: 1_336_832,
  sizeLabel: '1.27 MiB',
  hiddenRamLabel: '~3 MB',
  idleCpuLabel: '0%',
  platform: 'Windows 10 / 11 (x64)',
  sha256: '9A93EE0B801ACE38E2CC26C141B6EC16C3A5C9A538959AA667343F3A084E8DCA',
  // Option A (Recommended): Direct 1-click download from GitHub Releases (unlimited bandwidth).
  // Option B: If mirrored inside public/downloads/, switch downloadUrl to assetUrl('downloads/floatplay-v0.2.1-windows-x64.exe').
  downloadUrl:
    'https://github.com/RetsardCo/floatplay/releases/download/v0.2.1/floatplay-v0.2.1-windows-x64.exe',
  repoUrl: 'https://github.com/RetsardCo/floatplay',
  releaseUrl: 'https://github.com/RetsardCo/floatplay/releases/tag/v0.2.1',
  license: 'Apache-2.0',
  fontLicense: 'SIL OFL 1.1',
} as const;

export const RUST_CRATES: CrateDependency[] = [
  {
    name: 'winit',
    version: '0.30',
    role: 'Borderless Window & Input',
    detail: 'Creates the frameless, always-on-top, DPI-aware window with zero Chromium or WebView shell.',
  },
  {
    name: 'softbuffer',
    version: '0.4',
    role: 'CPU Pixel Blitter',
    detail: 'Presents a raw ARGB pixel buffer directly to the OS window only on active frames or dirty rects.',
  },
  {
    name: 'fontdue',
    version: '0.9',
    role: 'Subset Font Rasterizer',
    detail: 'Rasterizes embedded Inter Regular & SemiBold subsets in pure Rust (~44.8 KB total font data).',
  },
  {
    name: 'zune-jpeg',
    version: '0.5',
    role: 'Pure-Rust JPEG Decoder',
    detail: 'Decodes the 4 bundled nature scenes directly from memory without external image codecs.',
  },
  {
    name: 'windows-sys',
    version: '0.61',
    role: 'Win32 Tray & Ghost Mode',
    detail: 'Registers Ctrl+Alt+G / Ctrl+Alt+T hotkeys, system tray restore, and WS_EX_TRANSPARENT pass-through.',
  },
];

export const NATURE_SCENES = [
  { id: 'lake', label: 'Lake', file: 'assets/nature/nature_lake.jpg' },
  { id: 'forest', label: 'Forest', file: 'assets/nature/nature_forest.jpg' },
  { id: 'coast', label: 'Coast', file: 'assets/nature/nature_coast.jpg' },
  { id: 'falls', label: 'Falls', file: 'assets/nature/nature_waterfall.jpg' },
] as const;

export const NATIVE_CAPTURES: NativeCapture[] = [
  {
    id: 'runner-play',
    file: 'captures/runner-play.webp',
    game: 'runner',
    title: 'Cat Runner · Dusk Skyline',
    caption: '520×180 logical canvas · 1.5× HiDPI capture · Chimney + succulent + drone obstacles',
    dims: '520×180',
    pixelWidth: 780,
    pixelHeight: 270,
  },
  {
    id: 'runner-ghost',
    file: 'captures/runner-ghost.webp',
    game: 'runner',
    title: 'Ghost Mode · Click-Through Overlay',
    caption: 'WS_EX_TRANSPARENT + layered window alpha · Clicks pass through to windows underneath',
    dims: '520×180',
    pixelWidth: 780,
    pixelHeight: 270,
  },
  {
    id: 'puzzle-4x4',
    file: 'captures/puzzle-4x4.webp',
    game: 'puzzle',
    title: 'Sliding Puzzle · 4×4 Nature Grid',
    caption: '376×436 logical canvas · Supports 3×3, 4×4, and 5×5 with 4 bundled JPEG scenes',
    dims: '376×436',
    pixelWidth: 564,
    pixelHeight: 654,
  },
  {
    id: 'puzzle-peek',
    file: 'captures/puzzle-peek.webp',
    game: 'puzzle',
    title: 'Sliding Puzzle · Reference Peek',
    caption: 'Hold Peek (H) to inspect the target photo without resetting elapsed time or moves',
    dims: '376×436',
    pixelWidth: 564,
    pixelHeight: 654,
  },
  {
    id: 'puzzle-drop',
    file: 'captures/puzzle-drop.webp',
    game: 'puzzle',
    title: 'Sliding Puzzle · Custom Image Drop',
    caption: 'Out-of-process image helper & drag-and-drop import with zero DLL retention in main process',
    dims: '376×436',
    pixelWidth: 564,
    pixelHeight: 654,
  },
  {
    id: 'merge-play',
    file: 'captures/merge-play.webp',
    game: 'merge',
    title: '2048 Merge · Live Board',
    caption: 'Smooth tile slides, single-step Undo, and persistent BEST score',
    dims: '376×436',
    pixelWidth: 564,
    pixelHeight: 654,
  },
  {
    id: 'merge-2048',
    file: 'captures/merge-2048.webp',
    game: 'merge',
    title: '2048 Merge · Victory State',
    caption: '2048 target milestone overlay with option to keep playing past 2048',
    dims: '376×436',
    pixelWidth: 564,
    pixelHeight: 654,
  },
  {
    id: 'chess-ai',
    file: 'captures/chess-ai.webp',
    game: 'chess',
    title: 'Chess · Pure-Rust vs AI',
    caption: 'Easy / Med / Hard alpha-beta engine paired with a 39-line classical opening book',
    dims: '376×436',
    pixelWidth: 564,
    pixelHeight: 654,
  },
  {
    id: 'chess-promo',
    file: 'captures/chess-promo.webp',
    game: 'chess',
    title: 'Chess · Promotion Selector',
    caption: 'Inline Queen, Rook, Bishop, and Knight promotion chooser directly over the board',
    dims: '376×436',
    pixelWidth: 564,
    pixelHeight: 654,
  },
  {
    id: 'chess-mate',
    file: 'captures/chess-mate.webp',
    game: 'chess',
    title: 'Chess · Forced Mate Puzzles',
    caption: 'v0.2.1 bundles 100 M1–M3 puzzles (40 M1, 35 M2, 25 M3) plus custom puzzles.txt loading',
    dims: '376×436',
    pixelWidth: 564,
    pixelHeight: 654,
  },
];
