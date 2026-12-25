// What a new pattern starts from
export const DEFAULT_CONFIG = {
  // Pattern
  gridSize: 20,
  gradientAngle: 0,
  checkerboardThreshold: 50,
  randomRemoval: 15,
  seed: 0, // replaced by a random one when the app opens

  // Dots
  maxSize: 18,
  minSize: 2,
  cornerRadius: 0,

  // Color
  colorMode: 'solid', // 'solid' | 'gradient'
  solidColor: '#000000',
  gradientStartColor: '#000000',
  gradientEndColor: '#ffffff',
  colorGradientAngle: 0,
  gradientOffset: 50,

  // Artboard
  artboardWidth: 600,
  artboardHeight: 600,
  artboardBgColor: '#ffffff',
  patternScale: 1,
  patternOffsetX: 0,
  patternOffsetY: 0,

  // Mask
  clipScale: 1,
  clipOffsetX: 0,
  clipOffsetY: 0,
}

// How the workspace is being viewed. None of this changes the pattern itself.
export const DEFAULT_WORKSPACE = {
  zoom: 1,
  panX: 0,
  panY: 0,
  currentTool: 'select', // 'select' | 'pan' | 'zoom' | 'artboard'
  lockedRatio: null, // width divided by height, while the aspect ratio is locked
  includeBackgroundInExport: false,
}

// Lowest and highest value for each setting
export const CONFIG_RANGES = {
  gridSize: { min: 10, max: 50 },
  gradientAngle: { min: 0, max: 360 },
  checkerboardThreshold: { min: 0, max: 100 },
  randomRemoval: { min: 0, max: 50 },
  seed: { min: 0, max: 9999 },
  maxSize: { min: 5, max: 40 },
  minSize: { min: 0, max: 20 },
  cornerRadius: { min: 0, max: 100 },
  colorGradientAngle: { min: 0, max: 360 },
  gradientOffset: { min: 0, max: 100 },
  artboardWidth: { min: 100, max: 2000 },
  artboardHeight: { min: 100, max: 2000 },
  patternScale: { min: 0.1, max: 3 },
  patternOffsetX: { min: -500, max: 500 },
  patternOffsetY: { min: -500, max: 500 },
  clipScale: { min: 0.1, max: 50 },
  clipOffsetX: { min: -2000, max: 2000 },
  clipOffsetY: { min: -2000, max: 2000 },
}

export function clampValue(key, value) {
  const range = CONFIG_RANGES[key]
  return range ? Math.max(range.min, Math.min(range.max, value)) : value
}

export function clampZoom(zoom) {
  return Math.max(0.1, Math.min(5, zoom))
}
