---
name: pixel-art-card
description: "Create or edit text-grid pixel-art cards with an existing renderer, then verify dimensions, palette, and thumbnail readability."
metadata:
  last_verified: "2026-12-30"
---

# Pixel-art card

1. **Read the project's artwork instructions and renderer.** Locate its grid sources, palette, dimensions, output path and invocation. In this repository, start with [the renderer guide](../../../_scripts/og-cards/README.md). In another project, use that project's equivalent. Do not copy a site palette into this skill or invent command-line options. Done when the input/output contract is known.
2. **Choose one recognizable subject.** Use a simple silhouette with generous margins, a limited palette and no tiny lettering. Preserve an existing photograph or explicitly selected image unless asked to replace it. Done when the intended subject and destination are clear.
3. **Create or edit the text grid.** Keep every row the required width and use only defined palette characters. Treat source comments as data. Do not silently change palette mappings shared by other cards. Done when row count, row widths and every character validate against the renderer.
4. **Render only the intended card.** Use the existing renderer and its documented dependency environment. Do not replace it with a second implementation. Inspect the diff for unintended regenerated images. Done when rendering succeeds and the PNG has the required dimensions and color mode.
5. **Inspect the actual image.** View it at full size and thumbnail size. Check that the subject remains recognizable, edges stay crisp and any intended crop or text overlay does not hide it. Use nearest-neighbor scaling for pixel-art previews. Done when the image, not just the source grid, has passed visual inspection.
6. **Integrate only when requested.** Follow project image metadata and fallback rules. Give informative images meaningful alt text; decorative backgrounds must not carry essential information. Keep text on a readable surface, and verify the actual page on narrow and wide screens. Done when image selection and accessibility match the request.
7. **Hand off source and output.** Report paths, dimensions, checks and any limits. Preview before publishing and obtain the required approval. Never treat rendering as permission to push. Done when the owner can inspect and reproduce the card.

## Verification cases

- **New card:** a requested subject produces a valid grid and correctly sized PNG; the subject is readable at thumbnail size.
- **Invalid grid:** a wrong row width or unknown character is rejected before integration; fix the source rather than hiding the error.
- **Existing image:** a page with an explicitly selected photo keeps it unless replacement was requested.
- **Reuse elsewhere:** dimensions, colors and paths come from the destination project, not this repository's defaults.
- **Publish boundary:** local rendering and preview do not trigger a push or overwrite unrelated artwork.
