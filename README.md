<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="public/dotify.svg" />
    <img src="docs/logo-light-mode.svg" alt="Dotify" width="280" />
  </picture>
</h1>

<p align="center">
  Create customizable halftone dot patterns and export them as clean, scalable SVGs.
  <br />
  Entirely in your browser.
</p>

<p align="center">
  <a href="https://app.netlify.com/projects/dotify-halftone/deploys">
    <img src="https://api.netlify.com/api/v1/badges/a3438f08-1b74-4006-93ad-def3f6181b91/deploy-status" alt="Netlify Status" />
  </a>
</p>

<p align="center">
  <strong><a href="https://dotify.shultz.app">Launch Dotify ↗</a></strong>
  &nbsp;·&nbsp;
  <a href="#features">Features</a>
  &nbsp;·&nbsp;
  <a href="#keyboard-shortcuts">Shortcuts</a>
  &nbsp;·&nbsp;
  <a href="#development">Development</a>
</p>

<br />

[![Dotify editor showing a halftone pattern and customization controls](docs/screenshot.jpg)](https://dotify.shultz.app)

## Features

- **Pattern controls** — Fine-tune the grid, dot size, angle, and randomness.
- **Colors and gradients** — Fill your dots with a solid color or gradient.
- **SVG masking** — Upload an SVG to constrain the pattern to a custom shape.
- **Artboard presets** — Start with common dimensions for Instagram, Twitter, Facebook, YouTube, and square formats.
- **Reproducible patterns** — Use the same seed and settings to recreate a pattern exactly.
- **Vector export** — Download clean SVGs that scale to any size.

Everything runs locally in your browser.

## Keyboard shortcuts

| Shortcut | Action |
| :--- | :--- |
| <kbd>V</kbd> | Select, move, and resize the mask |
| <kbd>H</kbd> | Pan |
| <kbd>Z</kbd> | Zoom |
| <kbd>R</kbd> | Resize the artboard |
| <kbd>Ctrl</kbd> / <kbd>⌘</kbd> + <kbd>0</kbd> | Fit to screen |
| <kbd>Ctrl</kbd> / <kbd>⌘</kbd> + <kbd>1</kbd> | Actual size |

## Development

Built with **React**, **Vite**, and **Tailwind CSS**.

### Getting started

```bash
npm install
npm run dev
```

### Production build

```bash
npm run build
```

The production build is written to `dist/`. Netlify uses the same build command, configured in [`netlify.toml`](netlify.toml).

### Tests

```bash
npm test
```

### Under the hood

The pattern generation logic lives in [`src/core/`](src/core/) and is independent of React.

- [Architecture](docs/architecture.md) — How the application fits together.
- [Manual testing](tests/manual.md) — Checklist for verifying functionality.

## License

Released under the [MIT License](LICENSE).
