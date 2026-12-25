> This was the README while Dotify was being rebuilt from one big file. It still explains how the code is put together. One thing has changed since: Tailwind is built with the app now instead of loaded from its CDN.

# Dotify - Halftone Pattern Generator

A modular React application for generating deterministic halftone dot patterns with SVG masking capabilities.

## 🎯 Project Goals

This refactor transforms a 1,800+ line single-file React app into a clean, maintainable modular codebase while maintaining **100% visual and functional parity** with the original.

### North Star Principles

1. **Keep it simple** - KISS over clever abstractions
2. **Deterministic generation** - All patterns reproducible from seed
3. **Visual parity** - Identical look, feel, and behavior
4. **Minimal tooling** - Only what's needed, nothing more

---

## 🏗️ Architecture

### Stack Decision

**Selected:**

- ✅ **Vite** (React template, JavaScript)
- ✅ **Tailwind via CDN** (no build complexity)
- ✅ **React 18** (bundled normally)
- ✅ **React state only** (no Redux/Zustand)

**Rejected:**

- ❌ TypeScript (adds complexity without clear payoff for this project)
- ❌ Tailwind build (CDN preserves visuals, avoids config)
- ❌ State management library (React state is sufficient)
- ❌ Testing framework (manual validation adequate initially)
- ❌ CSS preprocessor (Tailwind classes are enough)

### Why These Choices?

#### Vite + React (JavaScript)

- **Minimal setup**: Zero config beyond defaults
- **Fast dev server**: HMR for rapid iteration
- **Simple build**: Single `npm run build` for production
- **JavaScript over TypeScript**: Less overhead, faster onboarding, easier debugging for visual tweaks

#### Tailwind via CDN

- **Preserves visuals**: No class purging, no config changes
- **Avoids build complexity**: No PostCSS, no Tailwind config, no content paths
- **Immediate availability**: All utility classes work out of the box
- **Trade-off accepted**: Slightly larger initial download (~3MB) vs. purged build (~10KB)
  - For this app, visual parity > bundle size optimization

#### React State Only

- **Sufficient complexity**: Config object + mask state fits comfortably in `useState`
- **Clear data flow**: Props down, events up
- **No boilerplate**: No actions, reducers, selectors, or store setup
- **Easy debugging**: React DevTools shows entire state tree

---

## 📁 File Structure

```text
/dotify
  index.html              # Tailwind CDN + Outfit font + mount point
  vite.config.js          # Minimal Vite config
  package.json            # Dependencies + scripts
  
  /src
    main.jsx              # React entry point
    App.jsx               # Main component orchestration
    
    /state
      configSchema.js     # Default config, ranges, clamps
      useConfig.js        # Config state hook with update helpers
    
    /core                 # Pure functions (no DOM/React)
      seededRandom.js     # Deterministic RNG
      generatePattern.js  # Pattern generation algorithm
      gradients.js        # Gradient calculations
      checkerboard.js     # Checkerboard removal logic
      geometry.js         # CTM mapping, bounds math
      mask.js             # SVG parsing, viewBox extraction
      svgExport.js        # Download SVG functionality
    
    /interaction          # Event handler factories
      panController.js    # Pan mode drag handlers
      maskController.js   # Mask move/resize with anchor logic
    
    /components
      App.jsx             # Main layout + orchestration
      Sidebar.jsx         # Control panel + tabs
      Canvas.jsx          # SVG rendering + interactions
      Toolbar.jsx         # Floating mode switcher
      Tabs.jsx            # Tab navigation
      InfoHint.jsx        # Tooltip component
      ColorPicker.jsx     # Color input wrapper
      
      /Controls           # Tab content components
        GridControls.jsx
        SizeControls.jsx
        ColorControls.jsx
        CanvasControls.jsx
        MaskControls.jsx
  
  /tests
    manual.md             # Acceptance test checklist
  
  /fonts                  # Outfit font files (local fallback)
```

---

## 🧠 Key Design Patterns

### 1. Pure Core, React Boundary

**Core functions** (`/src/core`) are **pure**: inputs → outputs, no side effects.

```javascript
// ✅ Pure function - deterministic, testable
export function generatePattern(config) {
  const shapes = []
  const rng = createSeededRNG(config.seed)
  // ... logic ...
  return shapes // data only
}

// ❌ NOT pure - mutates DOM, uses Math.random()
function generatePattern() {
  document.getElementById('svg').innerHTML = '...'
  if (Math.random() > 0.5) { /* ... */ }
}
```

**React components** assemble data from pure functions and render JSX.

### 2. Deterministic Randomness

**CRITICAL:** All randomness uses seeded RNG, never `Math.random()`.

```javascript
// Seeded RNG - reproducible
const rng = createSeededRNG(seed)
for (let i = 0; i < 100; i++) {
  if (rng() < 0.1) continue // same sequence every time
}

// ❌ Never use this
if (Math.random() < 0.1) continue // different every time
```

### 3. Immutable State Updates

Always use functional updates to avoid stale closures:

```javascript
// ✅ Correct
setConfig(prev => ({ ...prev, gridSize: 20 }))

// ❌ Incorrect - stale closure risk
setConfig({ ...config, gridSize: 20 })
```

### 4. Memoization for Performance

Expensive calculations are memoized with exact dependencies:

```javascript
const shapes = useMemo(() => {
  return generatePattern(config)
}, [
  config.gridSize,
  config.maxSize,
  // ... only the inputs that affect output
])
```

Over-broad deps (e.g., `[config]`) cause unnecessary recalculations.

### 5. Controller Pattern for Interactions

Interaction logic lives in controller factories, not components:

```javascript
// Controller returns event handlers
export function createPanHandlers(config, setConfig) {
  return {
    handleMouseDown: (pos) => { /* ... */ },
    handleMouseMove: (pos) => { /* ... */ },
    handleMouseUp: () => { /* ... */ },
  }
}

// Component wires them up
const panController = useRef(null)
useEffect(() => {
  panController.current = createPanHandlers(config, setConfig)
}, [config, setConfig])
```

---

## 🔑 Critical Implementation Details

### Mask Bounds Calculation

**NEVER hardcode mask dimensions.** Always use parsed viewBox:

```javascript
// ✅ Correct - uses actual SVG dimensions
const bounds = {
  x: clipOffsetX,
  y: clipOffsetY,
  width: clipViewBox.width * clipScale,
  height: clipViewBox.height * clipScale,
}

// ❌ Wrong - breaks with non-square SVGs
const bounds = {
  width: 100 * clipScale,
  height: 100 * clipScale,
}
```

### Mask Resize Anchor Point

Corner resize scales around the **opposite corner** (anchor):

```javascript
// Dragging bottom-right → top-left stays fixed
const anchorX = bounds.x // left edge
const anchorY = bounds.y // top edge

const newScale = initialScale * scaleFactor
const newOffsetX = anchorX - (anchorX - initialOffsetX) * scaleDiff
const newOffsetY = anchorY - (anchorY - initialOffsetY) * scaleDiff
```

This keeps one corner stationary while the opposite corner tracks the mouse.

### Pan Mode Offset Update

Pattern offset updates during drag **must not** update sliders to avoid infinite loops:

```javascript
// ✅ Correct - uses delta from dragStart
setConfig(prev => ({
  ...prev,
  patternOffsetX: prev.patternOffsetX + dx,
  patternOffsetY: prev.patternOffsetY + dy,
}))

// ❌ Wrong - causes infinite re-render
updateConfig('patternOffsetX', newValue) // triggers useEffect
```

### SVG Transform Application

Transforms are applied during SVG generation, **not** in pattern calculation:

```javascript
// Shapes calculated in grid space
const shapes = generatePattern(config) // no offset

// Offset applied when rendering
shapes.map(s => 
  `<rect x="${s.x + patternOffsetX}" y="${s.y + patternOffsetY}" .../>`
)
```

---

## 🚀 Getting Started

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
# Open http://localhost:5173
```

### Production Build

```bash
npm run build
# Output in /dist directory

npm run preview
# Preview production build
```

---

## 🧪 Testing

See [tests/manual.md](./tests/manual.md) for comprehensive acceptance tests.

**Key verification points:**

- Seed determinism (same seed = same pattern)
- Checkerboard threshold behavior
- Gradient angle smoothness
- Pan mode (no infinite loops)
- Mask resize (anchor point fixed)
- SVG export (valid XML structure)

---

## 🎨 Visual Styling

### Glassmorphism Theme

- Background: `linear-gradient(135deg, #3a3897 0%, #2c2a72 40%, #1a1a4e 100%)`
- Sidebar: `from-purple-700/70 via-indigo-800/60 to-blue-900/70 backdrop-blur-lg`
- Shimmer: Rotating radial gradients in sidebar `::before` pseudo-element

### Custom CSS Classes

All styling preserved from original:

- `.custom-slider` - Range input styling
- `.custom-button` - Button variants (primary, success)
- `.toggle-group` - Segmented control
- `.color-picker` - Color input
- `.tab-button` - Tab navigation
- `.info-hint` - Tooltip system

### Fonts

- Primary: **Outfit** (Google Fonts CDN)
- Weights: 300, 400, 500, 600, 700
- Fallback: system-ui, -apple-system, BlinkMacSystemFont

---

## 📊 Performance

- **Initial load**: < 1 second
- **Pattern generation**: < 100ms (600×600 canvas)
- **Drag interactions**: 60fps (no frame drops)
- **Maximum canvas**: 2000×2000px (smooth rendering)

### Optimization Strategies

1. **useMemo** for expensive pattern generation
2. **Functional setConfig** to avoid stale closures
3. **Minimal re-renders** via exact dependency arrays
4. **No premature optimization** - measure first

---

## 🔮 Future Enhancements

These were intentionally **not included** but are easy to add:

### Low Effort

- **localStorage persistence** - Save/load presets
- **Keyboard shortcuts** - Undo/redo, quick toggles
- **Export formats** - PNG, WebP via canvas rendering
- **Color presets** - Predefined color schemes

### Medium Effort

- **TypeScript migration** - Add types incrementally
- **Unit tests** - Vitest for core functions
- **Tailwind build** - Purge unused classes (save ~2.9MB)
- **Accessibility audit** - ARIA labels, keyboard nav

### High Effort

- **Undo/redo system** - State history management
- **Multi-layer patterns** - Composite multiple patterns
- **Animation export** - Animated SVG or GIF output
- **WebGL rendering** - GPU-accelerated pattern generation

---

## 🐛 Known Quirks

These behaviors are **intentional** and preserved from the original:

1. Pattern offset sliders don't update during pan drag
2. Seed is random on mount but stable during session
3. Checkerboard uses `(row + col) % 2` formula
4. Gradient sizing uses trigonometry (not linear)
5. Mask bounds use actual viewBox dimensions

---

## 📝 Development Notes

### Adding New Controls

1. Add default value to `configSchema.js`
2. Add range to `CONFIG_RANGES` if applicable
3. Create control in appropriate `Controls/*.jsx` component
4. Pattern regenerates automatically via `useEffect` in `App.jsx`

### Debugging Pattern Generation

```javascript
// In generatePattern.js
console.log('Shapes generated:', shapes.length)
console.log('First shape:', shapes[0])

// In browser console
window.config = config // Expose for debugging
```

### Common Issues

**Problem:** Pattern doesn't update

- **Fix:** Check `useMemo` dependencies in `App.jsx`

**Problem:** Pan mode causes infinite loop

- **Fix:** Ensure pan handlers use `prev =>` functional updates

**Problem:** Mask resizes incorrectly

- **Fix:** Verify anchor point calculation in `maskController.js`

---

## 🤝 Contributing

This project prioritizes **simplicity** and **maintainability**.

Before adding complexity:

1. Can it be solved with existing patterns?
2. Does it maintain visual parity?
3. Is it the simplest solution that works?

---

## 📄 License

MIT License - See LICENSE file for details

---

## 🙏 Acknowledgments

- Original single-file implementation: Preserved as `index.html.original`
- Tailwind CSS: Utility-first CSS framework
- React: UI library
- Vite: Build tool

---

**Built with ❤️ and a commitment to simplicity**
