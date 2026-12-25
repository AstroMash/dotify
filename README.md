# Dotify

Makes halftone dot patterns and saves them as SVG files. [Try it here](https://dotify.shultz.app).

![Dotify with a halftone pattern on the artboard and the controls beside it](docs/screenshot.jpg)

## What it does

- Sets the grid, dot size, angle and randomness, and fills the dots with one color or a gradient.
- Cuts the pattern to the shape of any SVG you upload.
- Has ready-made artboard sizes for square, Instagram, Twitter, Facebook and YouTube.
- Repeats exactly: the same seed always gives the same pattern.
- Saves a clean SVG. Everything runs in the browser.

## Shortcuts

| Key | Tool |
| --- | --- |
| `V` | Select: move and resize the mask |
| `H` | Pan |
| `Z` | Zoom |
| `R` | Resize the artboard |
| `Ctrl`/`Cmd` + `0` | Fit to screen |
| `Ctrl`/`Cmd` + `1` | Actual size |

## Run it

```bash
npm install
npm run dev
```

`npm run build` makes the finished site in `dist/`. Netlify builds the same thing from `netlify.toml`.

## How it's put together

React and Vite, styled with Tailwind. The pattern math in `src/core/` has no React in it. [docs/architecture.md](docs/architecture.md) covers the rest, and [tests/manual.md](tests/manual.md) is the checklist for testing it by hand.

## License

[MIT](LICENSE)
