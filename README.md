# Mirror Draw

Draw with symmetry — any stroke becomes a mandala or kaleidoscope pattern. Zero skill required to make beautiful art.

**[Try it live](https://noontech-ops.github.io/mirror-draw/)**

## What it does

Mirror Draw replicates every brushstroke around a central axis using rotational symmetry. Choose 2-fold through 12-fold symmetry, and each line you draw is mirrored and rotated to create intricate patterns instantly.

## Features

- **6 symmetry modes** — 2, 3, 4, 6, 8, or 12-fold rotational symmetry with kaleidoscope mirroring
- **3 drawing tools** — freehand, line, circle
- **3 brush types** — round, square, calligraphy (angled ellipse)
- **Smooth curves** — quadratic Bezier interpolation between sample points
- **Pressure sensitivity** — Pointer Events API maps pen pressure to brush size
- **Full brush control** — size, color (12 presets + picker), opacity
- **Background options** — 6 preset backgrounds + custom color
- **Undo/redo** — up to 50 states via canvas ImageData snapshots
- **High-res export** — saves at 2x resolution as PNG
- **Guideline overlay** — toggle axis lines for alignment
- **Dark/light UI** — dark mode first, toggleable
- **Mobile ready** — touch drawing with no-scroll, responsive toolbar
- **Keyboard shortcuts** — full control without touching the mouse

## How the math works

For N-fold symmetry, each point (x, y) is transformed to N positions by rotating it around the canvas center:

```
for i in 0..N:
  angle = i × 2π / N
  x' = cx + (x - cx) × cos(angle) - (y - cy) × sin(angle)
  y' = cy + (x - cx) × sin(angle) + (y - cy) × cos(angle)
```

Kaleidoscope mirroring adds a reflection for each rotation, giving 2N total copies that create the characteristic mandala effect.

## Tech

Vanilla HTML, CSS, and JavaScript. No build step, no dependencies. Canvas 2D API for rendering. Pointer Events API for pressure sensitivity. Runs entirely in the browser.

## License

MIT
