// Default configuration values and valid ranges
export const DEFAULT_CONFIG = {
  // Pattern generation
  gridSize: 20,
  maxSize: 18,
  minSize: 2,
  cornerRadius: 0,
  randomRemoval: 15,
  gradientAngle: 0,
  checkerboardThreshold: 50,
  seed: 0.5, // Will be randomized on mount
  
  // Color system
  colorMode: 'solid', // 'solid' | 'gradient'
  solidColor: '#000000',
  gradientStartColor: '#000000',
  gradientEndColor: '#ffffff',
  colorGradientAngle: 0,
  gradientOffset: 50,
  
  // Artboard (renamed from Canvas)
  artboardWidth: 600,
  artboardHeight: 600,
  artboardBgColor: '#ffffff',
  patternScale: 1,
  patternOffsetX: 0,
  patternOffsetY: 0,
  
  // Mask/clip path
  clipScale: 1,
  clipOffsetX: 0,
  clipOffsetY: 0,
}

// Workspace state (separate from config, not persisted)
export const DEFAULT_WORKSPACE = {
  zoom: 1,
  panX: 0,
  panY: 0,
  currentTool: 'select', // 'select' | 'pan' | 'zoom' | 'artboard'
  showGrid: false,
  showDimensions: true,
  includeBackgroundInExport: false,
  lockAspectRatio: false,
}

// Valid ranges for clamping
export const CONFIG_RANGES = {
  gridSize: { min: 10, max: 50 },
  maxSize: { min: 5, max: 40 },
  minSize: { min: 0, max: 20 },
  cornerRadius: { min: 0, max: 100 },
  randomRemoval: { min: 0, max: 50 },
  gradientAngle: { min: 0, max: 360 },
  checkerboardThreshold: { min: 0, max: 100 },
  artboardWidth: { min: 100, max: 2000 },
  artboardHeight: { min: 100, max: 2000 },
  patternScale: { min: 0.1, max: 3 },
  patternOffsetX: { min: -500, max: 500 },
  patternOffsetY: { min: -500, max: 500 },
  clipScale: { min: 0.1, max: 50 },
  clipOffsetX: { min: -2000, max: 2000 },
  clipOffsetY: { min: -2000, max: 2000 },
  colorGradientAngle: { min: 0, max: 360 },
  gradientOffset: { min: 0, max: 100 },
}

// Clamp a value to its valid range
export function clampValue(key, value) {
  const range = CONFIG_RANGES[key]
  if (!range) return value
  return Math.max(range.min, Math.min(range.max, value))
}
