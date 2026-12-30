# Pixel-art cards for Jaxlee

The workflow skill lives in [pixel-art-card](../../.agents/skills/pixel-art-card/SKILL.md). This guide holds the site-specific renderer contract.

## Inputs and output

- Renderer: `_scripts/og-card.py`, using Python 3 and Pillow.
- Source: `_scripts/og-cards/<slug>.txt`.
- Grid: 40 columns by 21 rows. Empty lines and lines beginning with `#` are ignored. Do not indent rows.
- Palette: the `PALETTE` mapping in the renderer is authoritative. Each character is one color; `.` is paper, not transparency.
- Output: `assets/images/og/<slug>.png`, RGB, 1200 by 630 pixels. Each grid cell becomes a 30 by 30 pixel square.
- Bad dimensions and unknown palette characters stop rendering with an error.

## Render

Run from the repository root, in a Python environment with Pillow installed:

```bash
python3 _scripts/og-card.py default
python3 _scripts/og-card.py <slug>
```

The first command regenerates the default card. Replace `<slug>` in the second command with the source filename without `.txt`. With no arguments the renderer regenerates all cards; avoid that for a one-card edit.

## Site integration

Use `image: /assets/images/og/<slug>.png` in post front matter for a selected card. Home and post headers prefer the page's selected image and fall back to `/assets/images/og/default.png`. Keep existing photographs and project-specific selections. The default is the pixelated Jaxlee mark.

The palette starts with the site's paper, ink and rose-gold colors, with additional subject colors defined in the renderer. Inspect both the standalone image and the rendered header: a readable text panel must not conceal the subject.
