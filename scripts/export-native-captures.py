"""Export FloatPlay native 1.5x HiDPI BMP captures to crisp WebP files and an animated reel."""

from __future__ import annotations

import json
from pathlib import Path
from PIL import Image, ImageDraw

DUMP_DIR = Path(
    r"C:\Users\Kurados\.t3\userdata\providers\antigravity\c9d31e39bd5cb14b5cf0127d6a8028c3215b9f4b724a35c13281697879f4a4d9\antigravity-acp\brain\93c0bac5-5806-46db-a286-85a9a69255f3\scratch\native-dump"
)
FLOATPLAY_ASSETS = Path(
    r"C:\Users\Kurados\.t3\scratch\2026-12-13-plan-i-want-to-make-bad7da4c\floatplay\assets"
)
OUT_DIR = Path(__file__).resolve().parent.parent / "public"
CAPTURES_DIR = OUT_DIR / "captures"
NATURE_DIR = OUT_DIR / "assets" / "nature"

CAPTURES = [
    {
        "id": "runner-play",
        "src": "runner_play_150.bmp",
        "dest": "runner-play.webp",
        "game": "runner",
        "title": "Cat Runner · Dusk Skyline",
        "caption": "520×180 logical canvas · 1.5× HiDPI capture · Chimney + succulent + drone obstacles",
        "dims": "520×180",
    },
    {
        "id": "runner-ghost",
        "src": "runner_ghost_150.bmp",
        "dest": "runner-ghost.webp",
        "game": "runner",
        "title": "Ghost Mode · 45% Click-Through",
        "caption": "WS_EX_TRANSPARENT + layered alpha · Input passes straight to underlying apps",
        "dims": "520×180",
    },
    {
        "id": "puzzle-4x4",
        "src": "puzzle_4x4_150.bmp",
        "dest": "puzzle-4x4.webp",
        "game": "puzzle",
        "title": "Sliding Puzzle · 4×4 Nature Grid",
        "caption": "376×436 logical canvas · Bundled JPEG decoded via zune-jpeg",
        "dims": "376×436",
    },
    {
        "id": "puzzle-peek",
        "src": "puzzle_peek_150.bmp",
        "dest": "puzzle-peek.webp",
        "game": "puzzle",
        "title": "Sliding Puzzle · Peek Overlay",
        "caption": "Hold Peek to reveal the full reference scene without resetting timer or moves",
        "dims": "376×436",
    },
    {
        "id": "puzzle-drop",
        "src": "puzzle_drop_150.bmp",
        "dest": "puzzle-drop.webp",
        "game": "puzzle",
        "title": "Sliding Puzzle · Custom Image Drop",
        "caption": "Out-of-process image picker & drag-and-drop import with zero DLL retention",
        "dims": "376×436",
    },
    {
        "id": "merge-play",
        "src": "merge_play_150.bmp",
        "dest": "merge-play.webp",
        "game": "merge",
        "title": "2048 Merge · Live Board",
        "caption": "Smooth tile slides, single-step Undo, and persistent BEST score",
        "dims": "376×436",
    },
    {
        "id": "merge-2048",
        "src": "merge_2048_150.bmp",
        "dest": "merge-2048.webp",
        "game": "merge",
        "title": "2048 Merge · Victory Tile",
        "caption": "Green #28C840 milestone badge with option to continue pushing past 2048",
        "dims": "376×436",
    },
    {
        "id": "chess-ai",
        "src": "chess_ai_150.bmp",
        "dest": "chess-ai.webp",
        "game": "chess",
        "title": "Chess · Pure-Rust vs AI",
        "caption": "Easy / Med / Hard search with 39-line classical opening book",
        "dims": "376×436",
    },
    {
        "id": "chess-promo",
        "src": "chess_promo_150.bmp",
        "dest": "chess-promo.webp",
        "game": "chess",
        "title": "Chess · Promotion Selector",
        "caption": "Queen, Rook, Bishop, or Knight chooser overlay directly on the board",
        "dims": "376×436",
    },
    {
        "id": "chess-mate",
        "src": "chess_mate_150.bmp",
        "dest": "chess-mate.webp",
        "game": "chess",
        "title": "Chess · 100 Mate Puzzles (M1–M3)",
        "caption": "v0.2.1 play-out mode with smart defender replies, Undo (Z), Retry (R), Hint (H)",
        "dims": "376×436",
    },
]

REEL_SLIDE_IDS = [
    "runner-play",
    "runner-ghost",
    "puzzle-4x4",
    "puzzle-peek",
    "merge-play",
    "merge-2048",
    "chess-ai",
    "chess-mate",
]


def make_reel_canvas(width: int = 860, height: int = 700) -> Image.Image:
    base = Image.new("RGBA", (width, height), (13, 16, 23, 255))
    draw = ImageDraw.Draw(base)
    # Subtle dot grid matching FloatPlay dark surface
    for y in range(24, height, 28):
        for x in range(24, width, 28):
            draw.point((x, y), fill=(51, 59, 82, 130))
    # Subtle top-center Mint ambient glow (drawn softly via concentric ellipses)
    glow = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    gdraw = ImageDraw.Draw(glow)
    for r, alpha in [(260, 10), (190, 14), (120, 16)]:
        gdraw.ellipse(
            [width // 2 - r, height // 2 - r, width // 2 + r, height // 2 + r],
            fill=(44, 229, 197, alpha),
        )
    return Image.alpha_composite(base, glow).convert("RGB")


def compose_on_stage(stage_bg: Image.Image, capture: Image.Image) -> Image.Image:
    sw, sh = stage_bg.size
    cw, ch = capture.size
    # Runner 520x180 at 1.5x is 780x270; 376x436 at 1.5x is 564x654 -> fits comfortably inside 860x700!
    frame = stage_bg.copy()
    x = (sw - cw) // 2
    y = (sh - ch) // 2
    # Subtle drop shadow rectangle
    overlay = Image.new("RGBA", (sw, sh), (0, 0, 0, 0))
    od = ImageDraw.Draw(overlay)
    od.rounded_rectangle(
        [x - 2, y + 6, x + cw + 2, y + ch + 14],
        radius=16,
        fill=(0, 0, 0, 125),
    )
    frame = Image.alpha_composite(frame.convert("RGBA"), overlay)
    frame.paste(capture.convert("RGBA"), (x, y))
    # Hairline outer rim matching BORDER (#333B52)
    fd = ImageDraw.Draw(frame)
    fd.rectangle([x - 1, y - 1, x + cw, y + ch], outline=(51, 59, 82, 220), width=1)
    return frame.convert("RGB")


def main() -> None:
    CAPTURES_DIR.mkdir(parents=True, exist_ok=True)
    NATURE_DIR.mkdir(parents=True, exist_ok=True)

    manifest = []
    loaded: dict[str, Image.Image] = {}

    for item in CAPTURES:
        src_path = DUMP_DIR / item["src"]
        if not src_path.exists():
            raise FileNotFoundError(f"Missing native dump: {src_path}")
        img = Image.open(src_path).convert("RGB")
        # Verify image is non-blank
        extrema = img.getextrema()
        if all(lo == hi for lo, hi in extrema):
            raise RuntimeError(f"Blank native dump image: {src_path}")

        dest_path = CAPTURES_DIR / item["dest"]
        img.save(dest_path, format="WEBP", quality=92, method=6)
        loaded[item["id"]] = img
        manifest.append(
            {
                "id": item["id"],
                "file": item["dest"],
                "game": item["game"],
                "title": item["title"],
                "caption": item["caption"],
                "dims": item["dims"],
                "pixelWidth": img.width,
                "pixelHeight": img.height,
            }
        )
        print(f"Exported {dest_path.name}: {img.width}x{img.height} ({dest_path.stat().st_size} bytes)")

    # Build animated WebP reel cycling cleanly across real native captures
    stage_bg = make_reel_canvas(860, 700)
    frames: list[Image.Image] = []
    durations: list[int] = []

    slides = [compose_on_stage(stage_bg, loaded[sid]) for sid in REEL_SLIDE_IDS]
    for idx, slide in enumerate(slides):
        next_slide = slides[(idx + 1) % len(slides)]
        frames.append(slide)
        durations.append(1600)
        # 2 smooth crossfade steps
        for alpha in (0.35, 0.7):
            frames.append(Image.blend(slide, next_slide, alpha))
            durations.append(75)

    reel_path = CAPTURES_DIR / "floatplay-reel.webp"
    frames[0].save(
        reel_path,
        format="WEBP",
        save_all=True,
        append_images=frames[1:],
        duration=durations,
        loop=0,
        quality=86,
        method=4,
    )
    print(f"Exported {reel_path.name}: {len(frames)} frames ({reel_path.stat().st_size} bytes)")

    manifest_path = CAPTURES_DIR / "captures-manifest.json"
    manifest_path.write_text(json.dumps(manifest, indent=2), encoding="utf-8")

    # Copy bundled nature JPEGs verbatim
    for jpg_name in ("nature_lake.jpg", "nature_forest.jpg", "nature_coast.jpg", "nature_waterfall.jpg"):
        src = FLOATPLAY_ASSETS / jpg_name
        if not src.exists():
            raise FileNotFoundError(f"Missing nature asset: {src}")
        dst = NATURE_DIR / jpg_name
        dst.write_bytes(src.read_bytes())
        print(f"Copied {dst.name} ({dst.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
