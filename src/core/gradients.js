/**
 * Calculate dot size based on position along a gradient angle.
 * Dots fade from maxSize to minSize along the gradient direction.
 */
export function calculateDotSize(x, y, gradientAngle, maxSize, minSize, canvasWidth, canvasHeight, patternScale) {
  const angleRad = (gradientAngle * Math.PI) / 180
  const cos = Math.cos(angleRad)
  const sin = Math.sin(angleRad)
  
  const diagonalLength = Math.sqrt(
    canvasWidth * canvasWidth + canvasHeight * canvasHeight
  )
  
  // Project point onto gradient line
  const gradientPos = (x * cos + y * sin) / diagonalLength
  const normalizedPos = Math.max(0, Math.min(1, gradientPos + 0.5))
  
  // Interpolate size from max to min
  const size = (minSize + (maxSize - minSize) * (1 - normalizedPos)) * patternScale
  
  return { size, normalizedPos }
}

/**
 * Parse hex color to RGB components
 */
export function parseColor(hex) {
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  return { r, g, b }
}

/**
 * Interpolate between two colors
 */
export function interpolateColor(color1, color2, factor) {
  const c1 = parseColor(color1)
  const c2 = parseColor(color2)
  const r = Math.round(c1.r + (c2.r - c1.r) * factor)
  const g = Math.round(c1.g + (c2.g - c1.g) * factor)
  const b = Math.round(c1.b + (c2.b - c1.b) * factor)
  return `rgb(${r},${g},${b})`
}

/**
 * Generate SVG gradient definition for color gradients
 */
export function generateGradientDef(config) {
  const { colorGradientAngle, gradientStartColor, gradientEndColor, gradientOffset, artboardWidth, artboardHeight } = config
  
  const angleRad = (colorGradientAngle * Math.PI) / 180
  const diagonalLength = Math.sqrt(artboardWidth * artboardWidth + artboardHeight * artboardHeight)
  const halfDiagonal = diagonalLength / 2
  
  const centerX = artboardWidth / 2
  const centerY = artboardHeight / 2
  
  const x1 = centerX - halfDiagonal * Math.cos(angleRad)
  const y1 = centerY - halfDiagonal * Math.sin(angleRad)
  const x2 = centerX + halfDiagonal * Math.cos(angleRad)
  const y2 = centerY + halfDiagonal * Math.sin(angleRad)
  
  const midColor = interpolateColor(gradientStartColor, gradientEndColor, 0.5)
  
  return `<linearGradient id="patternGradient" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" gradientUnits="userSpaceOnUse">
  <stop offset="0%" style="stop-color:${gradientStartColor};stop-opacity:1" />
  <stop offset="${gradientOffset}%" style="stop-color:${midColor};stop-opacity:1" />
  <stop offset="100%" style="stop-color:${gradientEndColor};stop-opacity:1" />
</linearGradient>`
}
