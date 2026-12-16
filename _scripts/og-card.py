#!/usr/bin/env python3
"""Render pixel-art link preview cards (og:image) for jaxleedigital.com.

Each card is a 40x21 text grid in _scripts/og-cards/<slug>.txt, one
character per pixel. Rendered at 30px per cell: 1200x630, the standard
link preview size. Output: assets/images/og/<slug>.png

Usage:
  python3 _scripts/og-card.py            # render all grids
  python3 _scripts/og-card.py <slug>...  # render some
"""
import sys, pathlib
from PIL import Image, ImageDraw

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "_scripts" / "og-cards"
OUT = ROOT / "assets" / "images" / "og"
W, H, C = 40, 21, 30

# Site palette (assets/css/main.css) plus a few accents for subjects.
PALETTE = {
    ".": "#fcf2e8",  # paper
    "p": "#f5e8d8",  # paper-alt
    "a": "#db997c",  # accent
    "s": "#ddb49e",  # accent-soft
    "k": "#25262c",  # ink
    "d": "#3e3e3e",  # ink-soft
    "m": "#737373",  # ink-muted
    "f": "#a9a9a9",  # ink-faint
    "w": "#ffffff",
    "g": "#6f8f5e",  # green
    "G": "#4d6b40",  # dark green
    "b": "#6f8fae",  # blue
    "r": "#b5523b",  # red
    "y": "#e8b84a",  # yellow
}

def render(path):
    rows = [r for r in path.read_text().splitlines() if r and not r.startswith("#")]
    if len(rows) != H or any(len(r) != W for r in rows):
        sys.exit(f"{path.name}: grid must be {W}x{H}, got {len(rows)} rows, widths {sorted({len(r) for r in rows})}")
    img = Image.new("RGB", (W * C, H * C))
    d = ImageDraw.Draw(img)
    for y, row in enumerate(rows):
        for x, ch in enumerate(row):
            if ch not in PALETTE:
                sys.exit(f"{path.name}: unknown color '{ch}' at {x},{y}")
            d.rectangle([x * C, y * C, x * C + C - 1, y * C + C - 1], fill=PALETTE[ch])
    OUT.mkdir(parents=True, exist_ok=True)
    out = OUT / (path.stem + ".png")
    img.save(out, optimize=True)
    print(out.relative_to(ROOT))

slugs = sys.argv[1:]
files = [SRC / f"{s}.txt" for s in slugs] if slugs else sorted(SRC.glob("*.txt"))
for f in files:
    render(f)
