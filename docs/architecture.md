# How Dotify fits together

Dotify is one page with no server. A single `config` object describes a pattern. Plain functions turn it into SVG, and React draws the result and the controls around it.

```text
controls and tools -> config -> generatePattern -> renderPattern -> preview
                                                                 -> buildSVG -> download
```

## Where things are

| Folder | What's in it |
| :--- | :--- |
| `src/core/` | The pattern, the mask, the geometry and the export. No React. |
| `src/state/` | The default settings and their limits, and the hook that holds them. |
| `src/hooks/` | Keyboard shortcuts, and dragging in the workspace. |
| `src/components/` | The preview, the tools and the sidebar. `Controls/` has one file per tab. |
| `tests/` | Automated tests for `src/core/`, and a checklist for the rest. |

## Config and workspace

`config` is the pattern: grid, dots, colors, artboard and mask position. Anything that changes the download belongs here.

`workspace` is how you're looking at it: zoom, pan, the current tool and the ratio lock.

## How a pattern is made

1. `generatePattern` walks over the artboard's grid, row by row.
2. `calculateDotSize` finds how far along the pattern angle a cell is. Dots shrink from the maximum size to the minimum along that line.
3. Past the checkerboard threshold, every other dot is left out.
4. Random removal drops some of what's left, using numbers that come from the seed.
5. `renderPattern` writes the dots as SVG, with the gradient and the mask if there are any.

## Good to know

- **Seeds are whole numbers from 0 to 9999.** Dot removal never uses `Math.random()`, so a seed and its settings always give the same pattern.
- **The preview is one path, and the download is one shape per dot.** A browser draws a single path much faster. Separate shapes are easier to edit in a drawing app.
- **An uploaded SVG is rebuilt, not copied.** `parseSVGMask` keeps only the outline of each visible shape and where it sits. Scripts, styles and anything else in the file never reach the page.
- **The mask outline is only part of the preview.** It's drawn above the artboard with the handles, so it can't end up in a download.
- **Handles carry their own name.** `useWorkspaceDrag` reads `data-handle` from whatever was grabbed, such as `br` for the bottom right corner.
- **The artboard is drawn around its center.** Pulling one side also shifts the view by half as much, which keeps the other side still.

## Adding a setting

1. Add its default and its limits to `src/state/configSchema.js`.
2. Add a control to the right file in `src/components/Controls/`.
3. Add its name to that tab in `src/components/Sidebar.jsx`, so Reset covers it.
4. Use it in `src/core/`.
