# Dotify AI Instructions

## Architecture Overview

**Modular Vite + React application** - Refactored from single-file to maintainable codebase while preserving 100% visual and functional parity.

### Tech Stack

- **Vite**: Build tool with React template (JavaScript, not TypeScript)
- **React 18**: UI library (bundled, not CDN)
- **Tailwind CSS**: Via CDN (no build process)
- **No state management library**: React state only

### Core Principles

1. **Deterministic**: All randomness from seeded RNG, never Math.random()
2. **Pure core**: Core logic is pure functions (no DOM/React coupling)
3. **Immutable updates**: Always use functional `setConfig(prev => ...)`
4. **Visual parity**: Glassmorphism theme and all CSS classes preserved exactly

---

## Project Structure

```text
/src
  main.jsx              - React entry point
  App.jsx               - Main component, orchestrates everything
  
  /state
    configSchema.js     - DEFAULT_CONFIG, DEFAULT_WORKSPACE, ranges, clamp
    useConfig.js        - Config state hook with updateConfig, randomize
  
  /core                 - Pure functions (no React/DOM)
    seededRandom.js     - createSeededRNG() for deterministic randomness
    generatePattern.js  - Pattern generation algorithm (config → shapes[])
    gradients.js        - Gradient calculations, color interpolation
    checkerboard.js     - Checkerboard removal logic
    geometry.js         - CTM mouse mapping, bounds calculations
    mask.js             - SVG parsing, viewBox extraction, transform calcs
    svgExport.js        - downloadSVG() function
  
  /interaction          - Controller factories (event handler logic)
    panController.js    - Pan mode handlers (pattern pan)
    maskController.js   - Mask move/resize with anchor point logic
    toolController.js   - Workspace tool handlers (select, pan, zoom, artboard)
  
  /hooks
    useKeyboardShortcuts.js - Keyboard shortcuts (V/H/Z/R, Cmd+0/1)
  
  /components
    Workspace.jsx       - Infinite canvas container (pan/zoom)
    Artboard.jsx        - Export boundary (shows dimensions, pattern overflow)
    ToolPalette.jsx     - Vertical tool selector
    Canvas.jsx          - Main workspace wrapper
    Sidebar.jsx         - Control panel with tabs
    Toolbar.jsx         - (Legacy) Floating mode switcher
    Tabs.jsx            - Tab navigation component
    InfoHint.jsx        - Tooltip component (? icon with hover text)
    ColorPicker.jsx     - Color input wrapper
    
    /Controls           - Tab content components
      GridControls.jsx  - Pattern tab controls
      SizeControls.jsx  - Dots tab controls
      ColorControls.jsx - Color tab controls (solid/gradient)
      ArtboardControls.jsx - Artboard tab controls (renamed from Canvas)
      MaskControls.jsx  - Mask tab controls (upload, transform)
```

---

## Core State Structure

### Config Object (Persisted Pattern Settings)

```javascript
config = {
  // Pattern generation
  gridSize: 20,           // Cell spacing
  maxSize: 18,            // Max dot size
  minSize: 2,             // Min dot size
  cornerRadius: 0,        // 0-100% rounding
  randomRemoval: 15,      // % of dots to remove randomly
  gradientAngle: 0,       // 0-360° gradient direction
  checkerboardThreshold: 50, // % position where checkerboard starts
  seed: <random>,         // Deterministic seed
  
  // Color system
  colorMode: 'solid',     // 'solid' | 'gradient'
  solidColor: '#000000',
  gradientStartColor: '#000000',
  gradientEndColor: '#ffffff',
  colorGradientAngle: 0,  // Gradient color direction
  gradientOffset: 50,     // Midpoint position (0-100%)
  
  // Artboard (renamed from Canvas)
  artboardWidth: 600,
  artboardHeight: 600,
  artboardBgColor: '#ffffff',
  patternScale: 1,        // Uniform scale multiplier
  patternOffsetX: 0,      // Pattern position
  patternOffsetY: 0,
  
  // Mask/clip path
  clipScale: 1,           // Mask size multiplier
  clipOffsetX: 0,         // Mask position
  clipOffsetY: 0,
}
```

### Workspace State (Session-Only View Settings)

```javascript
workspace = {
  zoom: 1,                        // Workspace zoom level (0.1-5)
  panX: 0,                        // Workspace pan X
  panY: 0,                        // Workspace pan Y
  currentTool: 'select',          // 'select' | 'pan' | 'zoom' | 'artboard'
  showGrid: false,                // Show workspace grid (future)
  showDimensions: true,           // Show artboard dimensions label
  includeBackgroundInExport: false, // Export with artboard background
}
```

### Mask State (Separate from Config)

```javascript
clipPath: string | null          // Cleaned SVG shapes for <clipPath>
clipPathOriginal: string | null  // Original SVG with styling for outline
clipFileName: string             // Uploaded file name
clipViewBox: { width, height }   // Parsed viewBox dimensions (CRITICAL)
showClipOutline: boolean         // Toggle outline visibility
```

---

## New Mental Model: Workspace → Artboard → Pattern

### Workspace (Infinite Canvas)
- **Purpose**: Pan/zoom navigation around the artboard
- **Background**: Dark (#1a1a1a) with subtle grid (2px, 2% opacity)
- **Transform**: Applied to artboard-container with `translate(panX, panY) scale(zoom)`
- **Default tool**: 'select' (for mask manipulation)

### Artboard (Export Boundary)
- **Purpose**: Defines what gets exported
- **Visualization**: 
  - Border with shadow
  - Dimensions label (e.g., "600 × 600px")
  - Pattern extends beyond bounds (dimmed at 0.2 opacity)
- **NOT a clipping container**: Pattern renders outside artboard

### Pattern (Halftone Dots)
- **Generation**: Pure function based on config
- **Rendering**: Full pattern inside artboard + overflow preview outside
- **Clipping**: Only when mask (clipPath) is active

---

## Critical Patterns

### 1. Deterministic Pattern Generation

**NEVER use Math.random()** - breaks reproducibility.

```javascript
// ✅ Correct - seeded RNG
import { createSeededRNG } from './core/seededRandom.js'

const rng = createSeededRNG(config.seed * 10000)
for (let i = 0; i < 100; i++) {
  if (rng() * 100 < config.randomRemoval) continue
}

// ❌ WRONG - non-deterministic
if (Math.random() * 100 < config.randomRemoval) continue
```

### 2. Pure Core Functions

Core functions take inputs, return outputs, no side effects:

```javascript
// ✅ Pure function - testable, composable
export function generatePattern(config) {
  const shapes = []
  const rng = createSeededRNG(config.seed * 10000)
  // ... calculate shapes ...
  return shapes // Array of { x, y, size, radius }
}

// ❌ Not pure - mutates DOM, reads from window
function generatePattern() {
  const svg = document.getElementById('svg')
  svg.innerHTML = '...'
}
```

### 3. Immutable State Updates

Always use functional updates to avoid stale closure bugs:

```javascript
// ✅ Correct
setConfig(prev => ({ ...prev, gridSize: 20 }))
setWorkspace(prev => ({ ...prev, zoom: 1.5 }))

// ❌ Wrong - stale closure risk
setConfig({ ...config, gridSize: 20 })
```

### 4. Workspace vs Pattern State

**CRITICAL**: Workspace state (zoom/pan) is separate from pattern config.

```javascript
// Workspace pan - moves the view
setWorkspace(prev => ({ ...prev, panX, panY }))

// Pattern offset - shifts the pattern within artboard
setConfig(prev => ({ ...prev, patternOffsetX, patternOffsetY }))
```

### 5. Tool System

Tools are session-only state in `workspace.currentTool`:

- **select**: Manipulate mask (move/resize)
- **pan**: Pan workspace view (NOT pattern offset)
- **zoom**: Zoom workspace (mousewheel)
- **artboard**: Resize artboard (future)

### 6. Mask Bounds Calculation

**CRITICAL:** Use parsed viewBox dimensions, NEVER hardcode 100×100.

```javascript
// ✅ Correct - uses actual SVG dimensions
const bounds = getMaskBounds(
  config.clipOffsetX,
  config.clipOffsetY,
  config.clipScale,
  clipViewBox // { width, height } from parsed SVG
)

// bounds.width = clipViewBox.width * config.clipScale
// bounds.height = clipViewBox.height * config.clipScale

// ❌ WRONG - breaks with non-square SVGs
const bounds = {
  width: 100 * config.clipScale,
  height: 100 * config.clipScale
}
```

### 7. Mask Resize Anchor Point

Corner resize must scale around **opposite corner** (anchor point):

```javascript
// Dragging bottom-right corner
const anchorX = bounds.x              // Top-left X stays fixed
const anchorY = bounds.y              // Top-left Y stays fixed

const scaleFactor = newDist / oldDist
const newScale = initialConfig.clipScale * scaleFactor

// Adjust offsets to keep anchor stationary
const scaleDiff = newScale / initialConfig.clipScale
const newOffsetX = anchorX - (anchorX - initialConfig.clipOffsetX) * scaleDiff
const newOffsetY = anchorY - (anchorY - initialConfig.clipOffsetY) * scaleDiff

setConfig(prev => ({
  ...prev,
  clipScale: newScale,
  clipOffsetX: newOffsetX,
  clipOffsetY: newOffsetY,
}))
```

### 8. Pan Mode Updates

Pattern offset updates during drag **must not** trigger slider updates:

```javascript
// ✅ Correct - uses delta, updates state directly
const dx = pos.x - dragStart.x
const dy = pos.y - dragStart.y

setConfig(prev => ({
  ...prev,
  patternOffsetX: prev.patternOffsetX + dx,
  patternOffsetY: prev.patternOffsetY + dy,
}))

// Update dragStart for next frame
dragStart = pos

// ❌ WRONG - causes infinite loop via useEffect
updateConfig('patternOffsetX', newValue) // Don't do this during drag
```

### 8.1. Race Condition: Refs in setState Callbacks

**CRITICAL:** Never access refs directly inside setState callbacks - always capture the value first.

```javascript
// ❌ WRONG - race condition with mouseUp clearing the ref
const handleMouseMove = (e) => {
  if (!initialConfigRef.current) return
  
  setConfig(prev => ({
    ...prev,
    clipOffsetX: initialConfigRef.current.clipOffsetX + dx  // ← Can crash!
  }))
}

// ✅ CORRECT - capture ref value before setState
const handleMouseMove = (e) => {
  if (!initialConfigRef.current) return
  
  // Capture the value before using in setState
  const initialConfig = initialConfigRef.current
  
  setConfig(prev => ({
    ...prev,
    clipOffsetX: initialConfig.clipOffsetX + dx  // ← Safe
  }))
}
```

**Why this happens:**
1. `handleMouseMove` checks ref (valid)
2. `setConfig` callback queued
3. `handleMouseUp` fires and clears ref
4. Queued callback executes → tries to read null ref → **CRASH**

**The fix:** Capture ref values into local variables before using them in async callbacks.

### 9. Pattern Offset Application

Offsets applied during SVG generation, NOT in pattern calculation:

```javascript
// Pattern generated in grid space (no offset)
const shapes = generatePattern(config)

// Offset applied when rendering SVG
shapes.map(s => `
  <rect 
    x="${s.x + config.patternOffsetX}" 
    y="${s.y + config.patternOffsetY}" 
    ...
  />
`)
```

### 10. Keyboard Shortcuts

```javascript
// V = select tool
// H = pan tool  
// Z = zoom tool
// R = artboard tool
// Cmd/Ctrl + 0 = fit to screen
// Cmd/Ctrl + 1 = actual size (100%)
```

Shortcuts are non-blocking (don't trigger when typing in inputs).

---

## Interaction System

### Controller Pattern

Controllers are factories that return event handlers:

```javascript
// Controller factory
export function createPanHandlers(config, setConfig) {
  let dragStart = null
  
  return {
    handleMouseDown: (pos) => { dragStart = pos },
    handleMouseMove: (pos) => {
      if (!dragStart) return
      const dx = pos.x - dragStart.x
      const dy = pos.y - dragStart.y
      setConfig(prev => ({
        ...prev,
        patternOffsetX: prev.patternOffsetX + dx,
        patternOffsetY: prev.patternOffsetY + dy,
      }))
      dragStart = pos
    },
    handleMouseUp: () => { dragStart = null },
  }
}

// Component usage
const controller = useRef(null)
useEffect(() => {
  controller.current = createPanHandlers(config, setConfig)
}, [config, setConfig])

const handleMouseMove = (e) => {
  if (isDragging && controller.current) {
    const pos = getMousePosition(svgRef.current, e.clientX, e.clientY)
    controller.current.handleMouseMove(pos)
  }
}
```

### Mouse Coordinate Mapping

Use CTM to convert client coords to SVG space:

```javascript
export function getMousePosition(svg, clientX, clientY) {
  if (!svg) return { x: 0, y: 0 }
  const CTM = svg.getScreenCTM()
  if (!CTM) return { x: 0, y: 0 }
  
  return {
    x: (clientX - CTM.e) / CTM.a,
    y: (clientY - CTM.f) / CTM.d,
  }
}
```

---

## SVG Generation

### Artboard Background (Optional in Export)

```javascript
const includeBackground = workspace.includeBackgroundInExport

downloadSVG(
  svgContent,
  config.artboardWidth,
  config.artboardHeight,
  config.artboardBgColor,
  includeBackground  // Default: false
)
```

### Gradient Color Mode

```javascript
if (config.colorMode === 'gradient') {
  const gradientDef = generateGradientDef(config)
  defsContent = `<defs>\n  ${gradientDef}\n</defs>`
  fillValue = 'url(#patternGradient)'
}
```

### Mask ClipPath

```javascript
if (clipPath) {
  const transformAttr = `transform="translate(${config.clipOffsetX}, ${config.clipOffsetY}) scale(${config.clipScale})"`
  
  const clipPathWithTransform = clipPath.replace(
    /<(path|circle|rect|ellipse|polygon|polyline)/g,
    `<$1 ${transformAttr}`
  )
  
  const clipPathDef = `
    <clipPath id="userClipPath" clipPathUnits="userSpaceOnUse">
      ${clipPathWithTransform}
    </clipPath>
  `
  
  // Add to defs
  defsContent = defsContent.replace('</defs>', clipPathDef + '\n</defs>')
}
```

### Pattern Group

```javascript
const shapesStr = shapes.map(s => 
  `<rect 
    x="${s.x + patternOffsetX}" 
    y="${s.y + patternOffsetY}" 
    width="${s.size}" 
    height="${s.size}" 
    rx="${s.radius}" 
    ry="${s.radius}" 
    fill="${fillValue}"
  />`
).join('\n    ')

const patternGroup = clipPath
  ? `<g clip-path="url(#userClipPath)">\n    ${shapesStr}\n    </g>`
  : shapesStr
```

### Pattern Overflow (Visual Only)

Artboard.jsx renders a dimmed copy of the pattern outside the artboard bounds for visual reference (opacity: 0.2, pointer-events: none).

---

## Performance Optimization

### Memoization

Use `useMemo` with **exact dependencies** for expensive operations:

```javascript
// ✅ Correct - exact deps
const shapes = useMemo(() => {
  return generatePattern(config)
}, [
  config.gridSize,
  config.maxSize,
  config.minSize,
  config.cornerRadius,
  config.randomRemoval,
  config.gradientAngle,
  config.checkerboardThreshold,
  config.seed,
  config.patternScale,
  config.artboardWidth,
  config.artboardHeight,
])

// ❌ Wrong - too broad, causes unnecessary recalculations
const shapes = useMemo(() => generatePattern(config), [config])
```

---

## UI Patterns

### Tab System

Five tabs controlled by `activeSection` state:

- `pattern-core` - Pattern tab (Grid controls)
- `dot-shape` - Dots tab (Size controls)
- `color-style` - Color tab (Solid/gradient)
- `canvas-setup` - **Artboard** tab (Size, offset) - renamed from Canvas
- `clip-mask` - Mask tab (SVG upload, transform)

**Auto-switch to Mask tab** when SVG uploaded successfully.

### Tool Palette (New)

Vertical toolbar in Workspace:
- ⌖ Select (V) - Default tool
- 🖐️ Pan (H)
- 🔍 Zoom (Z)
- ⬚ Artboard (R)

Position: `absolute left-20 top-50% translateY(-50%)`

### InfoHint Component

Tooltip system with hover behavior:

```jsx
<InfoHint text="Controls the spacing between dot centers." />
```

---

## Common Pitfalls

### ❌ Don't Use Math.random()

Breaks deterministic patterns. Use `createSeededRNG()` instead.

### ❌ Don't Hardcode Mask Dimensions

Always use `clipViewBox.width/height * clipScale`.

### ❌ Don't Update Sliders During Pan

Causes infinite loops. Use delta calculations with `dragStart`.

### ❌ Don't Over-Memoize

Only memoize expensive operations with exact deps.

### ❌ Don't Mutate Config Directly

Always use `setConfig(prev => ({ ...prev, key: value }))`.

### ❌ Don't Access Refs Inside setState Callbacks

Race condition! Always capture ref values before using in setState:

```javascript
// ❌ WRONG
setConfig(prev => ({
  ...prev,
  clipOffsetX: initialConfigRef.current.clipOffsetX  // Can be null!
}))

// ✅ CORRECT
const initialConfig = initialConfigRef.current
setConfig(prev => ({
  ...prev,
  clipOffsetX: initialConfig.clipOffsetX  // Safe
}))
```

### ❌ Don't Confuse Workspace Pan with Pattern Offset

- **Workspace pan**: Moves the view (session-only)
- **Pattern offset**: Moves the pattern on artboard (persisted in config)

---

## Development Workflows

### Adding a New Control

1. Add default value to `configSchema.js` (config or workspace)
2. Add range to `CONFIG_RANGES` if applicable
3. Add control JSX to appropriate `Controls/*.jsx` component
4. Pattern regenerates automatically via `App.jsx` useEffect

### Debugging Pattern Generation

```javascript
// In generatePattern.js
console.log('Generated shapes:', shapes.length)
console.log('Sample shape:', shapes[0])

// In browser console
window.config = config // Expose for inspection
```

### Testing Determinism

```javascript
// Set specific seed
updateConfig('seed', 0.12345)

// Generate pattern
const shapes1 = generatePattern(config)

// Refresh page, set same seed
updateConfig('seed', 0.12345)

// Generate again
const shapes2 = generatePattern(config)

// Compare
console.assert(shapes1.length === shapes2.length, 'Shape count mismatch')
console.assert(shapes1[0].x === shapes2[0].x, 'Position mismatch')
```

---

## File Conventions

### Colors

All color values as hex strings: `#RRGGBB`

### SVG Export

Includes XML declaration:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<svg width="..." height="..." xmlns="http://www.w3.org/2000/svg">
  <!-- Optional: background rect if includeBackgroundInExport is true -->
  <rect width="100%" height="100%" fill="..."/>
  ...
</svg>
```

### Viewport Units

Artboard uses absolute pixels (100-2000px range).

---

## Known Quirks (Intentional)

These behaviors are **preserved from original**:

1. Pattern offset sliders don't update during pan drag (prevents loops)
2. Seed randomized on mount, stable during session
3. Checkerboard uses `(row + col) % 2` formula
4. Gradient sizing uses trigonometry (not linear interpolation)
5. Mask bounds use actual viewBox dimensions from SVG
6. Pattern renders beyond artboard bounds (dimmed preview)

---

## External Dependencies

**Production:**

- `react` ^18.3.1
- `react-dom` ^18.3.1

**Development:**

- `@vitejs/plugin-react` ^4.3.4
- `vite` ^6.0.11

**CDN (index.html):**

- Tailwind CSS (full build, no purge)
- Google Fonts: Outfit (weights 300-700)

---

## Scripts

```bash
npm run dev      # Start dev server (http://localhost:5173)
npm run build    # Production build to /dist
npm run preview  # Preview production build
```

---

## Architecture Benefits

1. **Modularity**: Clear separation of concerns (core, interaction, components)
2. **Testability**: Pure functions easy to test in isolation
3. **Maintainability**: Small files, clear responsibilities
4. **Performance**: Memoization prevents unnecessary recalculations
5. **Extensibility**: Easy to add features without breaking existing code
6. **Professional UX**: Workspace/Artboard model matches industry standards (Figma, Adobe)

---

## Recent Refactor: Workspace/Artboard System

### Changes Made

1. **Terminology**:
   - `canvas*` → `artboard*` in config
   - Canvas tab → Artboard tab in UI

2. **New Components**:
   - `Workspace.jsx`: Infinite canvas container with pan/zoom
   - `Artboard.jsx`: Export boundary with dimensions + pattern overflow
   - `ToolPalette.jsx`: Vertical tool selector

3. **Workspace State** (session-only):
   - `zoom`, `panX`, `panY`: View navigation
   - `currentTool`: 'select' | 'pan' | 'zoom' | 'artboard'
   - `showDimensions`: Toggle artboard size label
   - `includeBackgroundInExport`: Export option (default: false)

4. **Interaction Changes**:
   - Default tool: 'select' (was 'pan')
   - Keyboard shortcuts: V/H/Z/R for tools, Cmd+0/1 for zoom
   - Pattern extends beyond artboard (dimmed at 0.2 opacity)

5. **Export Changes**:
   - Background inclusion now optional (default: OFF)
   - Export only captures artboard bounds
   - Pattern data exists beyond export area

---

## Future Extension Points

### Easy Additions

- localStorage persistence (save/load presets)
- More keyboard shortcuts
- Export to PNG/WebP via canvas
- Color presets
- Artboard resize tool implementation
- Workspace grid toggle

### Medium Additions

- TypeScript migration (incremental)
- Unit tests with Vitest
- Tailwind build (optimize bundle)
- Accessibility improvements
- Artboard presets (Instagram, Twitter, etc.)

### Complex Additions

- Undo/redo system
- Multi-layer patterns
- Animation export
- WebGL rendering for large canvases
- Collaborative editing

---

**Key Principle:** Keep it simple. Add complexity only when value is clear and immediate.
