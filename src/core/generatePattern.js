import { createSeededRNG } from './seededRandom.js'
import { calculateDotSize } from './gradients.js'
import { shouldRemoveCheckerboard } from './checkerboard.js'

/**
 * Generate pattern shapes based on configuration.
 * Pure function: config in, shape data out.
 * 
 * Returns array of shape objects: { x, y, size, radius }
 */
export function generatePattern(config) {
  const {
    artboardWidth,
    artboardHeight,
    gridSize,
    maxSize,
    minSize,
    cornerRadius,
    randomRemoval,
    gradientAngle,
    checkerboardThreshold,
    seed,
    patternScale,
  } = config

  const shapes = []
  
  // Create seeded RNG for reproducible randomness
  const rng = createSeededRNG(seed * 10000)

  const effectiveGridSize = gridSize * patternScale
  const cols = Math.ceil(artboardWidth / effectiveGridSize)
  const rows = Math.ceil(artboardHeight / effectiveGridSize)

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const x = col * effectiveGridSize + effectiveGridSize / 2
      const y = row * effectiveGridSize + effectiveGridSize / 2

      // Calculate size based on gradient
      const { size, normalizedPos } = calculateDotSize(
        x,
        y,
        gradientAngle,
        maxSize,
        minSize,
        artboardWidth,
        artboardHeight,
        patternScale
      )

      // Check checkerboard removal
      if (shouldRemoveCheckerboard(row, col, normalizedPos, checkerboardThreshold)) {
        continue
      }

      // Check random removal
      if (rng() * 100 < randomRemoval) {
        continue
      }

      // Calculate corner radius
      const actualRadius = (size / 2) * (cornerRadius / 100)

      shapes.push({
        x: x - size / 2,
        y: y - size / 2,
        size,
        radius: actualRadius,
      })
    }
  }

  return shapes
}
