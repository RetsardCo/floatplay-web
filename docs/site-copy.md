# FloatPlay Website Copy Audit Reference

## Hero

1.28 MiB Portable Windows Binary · Pure Rust · Zero Electron.

Four offline mini-games in one borderless 1.28 MiB floating window.

Play Cat Runner, Sliding Puzzle, 2048 Merge, and Chess directly in this interactive replica. Drag the window over the workspace notes, enable Ghost Mode to click straight through it, or collapse it to the tray.

## Native Rust Captures

Pixel-exact 1.5x frames straight from floatplay.exe.

Every screenshot below was dumped directly from FloatPlay's offscreen softbuffer + fontdue renderer at 150% DPI scaling without post-processing.

## Four Built-In Modes

Fast reflex runs, spatial tile puzzles, and tactical chess.

Every game renders straight into FloatPlay's software pixel canvas and auto-saves progress to `%APPDATA%\FloatPlay\state.bin`.

### Cat Runner

Endless ginger rooftop runner with variable-height jump release, fast-fall crouch hitbox shrinking, parallax skylines, and a smooth midnight-to-plum dusk shift every 700 points.

### Sliding Photo Puzzle

Ships with four bundled nature JPEGs decoded in pure Rust plus out-of-process custom image import (+Img or drag-and-drop) so heavyweight OS codecs never bloat the main process.

### 2048 Merge

Clean 4x4 sliding number merge with FloatPlay's high-contrast tile palette, single-step Undo (Z), keyboard or swipe controls, and continuous play beyond the 2048 milestone tile.

### Pure-Rust Chess & Mate Puzzles

Play against Easy, Med, or Hard AI (backed by a 39-line classical opening book), or solve 100 built-in forced mates (40 M1, 35 M2, 25 M3) using full play-out mode. Add up to 500 custom FEN puzzles in `%APPDATA%\FloatPlay\puzzles.txt`.

## Resource Footprint

Built to sit quietly in memory until you summon it.

Drops to ~3 MB RAM and 0% idle CPU when closed to tray. Closing the window hides it to the Windows notification area instead of running a background browser renderer. Start with Windows is enabled by default so FloatPlay boots quietly in the tray at ~3 MB RAM and 0% idle CPU (toggleable off anytime in the tray menu). The software framebuffer, decoded puzzle tiles, and event loop pause until `Ctrl+Alt+G` or a tray click restores your exact state.

Custom puzzle photo picking runs in a transient `--pick-image` helper process so Windows Shell and WIC DLLs unload completely when the dialog closes.

Compiled with `opt-level = "s"`, `lto = "thin"`, `panic = "abort"`, and stripped symbols. Everything needed for all four games, 100 Mate puzzles, and 4 nature scenes lives inside one standalone executable (`1,339,392` bytes / `1.28 MiB`).

## Keyboard-First Controls

Every shortcut wired into muscle memory.

- `Ctrl+Alt+G`: Global Windows hotkey collapses FloatPlay to ~3 MB tray mode or brings it right back.
- `Ctrl+Alt+T`: Flips `WS_EX_TRANSPARENT` pass-through so mouse clicks go straight to apps behind it.
- `Space / Up / Down`: Jump, variable release, or prowl in Cat Runner, or slide tiles in Puzzle and 2048.
- `Z / R / H / M`: Undo (Z), Retry or Reset (R), Hint or Peek (H), and M1/M2/M3 Chess Mate tier jump (M).

## Download

Download the standalone Windows binary.

No installer, no Electron runtime, and no network access required after download. Run `floatplay-v0.2.2-windows-x64.exe` from any folder; Start with Windows is enabled by default so it boots hidden in the system tray (with persistent opt-out via the tray menu), and state saves automatically to `%APPDATA%\FloatPlay\state.bin`.

Windows SmartScreen note: Because the portable binary is unsigned, Windows may prompt "More info -> Run anyway" on first launch. You can verify the SHA-256 checksum on the right or compile straight from `RetsardCo/floatplay` with `cargo build --release`.
