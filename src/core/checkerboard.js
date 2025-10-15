/**
 * Determine if a cell should be removed in checkerboard mode.
 * Uses alternating pattern (row + col) % 2 when above threshold.
 */
export function shouldRemoveCheckerboard(row, col, normalizedPos, checkerboardThreshold) {
  const inCheckerboardZone = normalizedPos * 100 > checkerboardThreshold
  
  if (!inCheckerboardZone) {
    return false
  }
  
  // Alternating pattern: keep cells where (row + col) is even
  const shouldKeep = (row + col) % 2 === 0
  return !shouldKeep
}
