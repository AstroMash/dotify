/**
 * Convert mouse client coordinates to SVG coordinate space using CTM.
 */
export function getMousePosition(svg, clientX, clientY) {
  if (!svg) return { x: 0, y: 0 }
  
  const CTM = svg.getScreenCTM()
  if (!CTM) return { x: 0, y: 0 }
  
  return {
    x: (clientX - CTM.e) / CTM.a,
    y: (clientY - CTM.f) / CTM.d,
  }
}

/**
 * Calculate mask bounding box in SVG coordinates.
 * CRITICAL: Use clipViewBox dimensions, never hardcode to 100x100.
 */
export function getMaskBounds(clipOffsetX, clipOffsetY, clipScale, clipViewBox) {
  return {
    x: clipOffsetX,
    y: clipOffsetY,
    width: clipViewBox.width * clipScale,
    height: clipViewBox.height * clipScale,
  }
}

/**
 * Determine cursor style for drag mode.
 */
export function getCursorForHandle(mode) {
  switch (mode) {
    case 'resize-tl':
      return 'nwse-resize'
    case 'resize-tr':
      return 'nesw-resize'
    case 'resize-bl':
      return 'nesw-resize'
    case 'resize-br':
      return 'nwse-resize'
    case 'move':
      return 'move'
    case 'pan':
      return 'grab'
    default:
      return 'default'
  }
}

/**
 * Check if a point is within bounds.
 */
export function isPointInBounds(x, y, bounds) {
  return (
    x >= bounds.x &&
    x <= bounds.x + bounds.width &&
    y >= bounds.y &&
    y <= bounds.y + bounds.height
  )
}

/**
 * Check if point is near a corner handle.
 */
export function getHandleAtPoint(x, y, bounds, handleSize = 10) {
  const corners = [
    { x: bounds.x, y: bounds.y, mode: 'resize-tl' },
    { x: bounds.x + bounds.width, y: bounds.y, mode: 'resize-tr' },
    { x: bounds.x, y: bounds.y + bounds.height, mode: 'resize-bl' },
    { x: bounds.x + bounds.width, y: bounds.y + bounds.height, mode: 'resize-br' },
  ]

  for (const corner of corners) {
    if (Math.abs(x - corner.x) < handleSize && Math.abs(y - corner.y) < handleSize) {
      return corner.mode
    }
  }

  return null
}
