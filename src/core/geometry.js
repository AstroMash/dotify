import { CONFIG_RANGES, clampValue, clampZoom } from '../state/configSchema.js'

// Space left around the artboard when it is fitted to the workspace, in pixels
const FIT_PADDING = 40

// How much of the artboard a new mask fills
const MASK_FILL = 0.8

/** Trim a number to a few decimals, which keeps downloaded files small and readable. */
export function round(value, places = 3) {
  return Number(value.toFixed(places))
}

/** The view that shows a whole artboard, never larger than actual size. */
export function fitArtboard(artboardWidth, artboardHeight, workspaceWidth, workspaceHeight) {
  return {
    zoom: clampZoom(
      Math.min(
        (workspaceWidth - FIT_PADDING * 2) / artboardWidth,
        (workspaceHeight - FIT_PADDING * 2) / artboardHeight,
        1
      )
    ),
    panX: 0,
    panY: 0,
  }
}

/** Artboard size for a width, keeping a ratio. Both sides stay within their limits. */
export function sizeWithRatio(width, ratio) {
  const { min, max } = CONFIG_RANGES.artboardWidth
  const safeWidth = Math.min(max, max * ratio, Math.max(min, min * ratio, width))

  return {
    artboardWidth: Math.round(safeWidth),
    artboardHeight: Math.round(safeWidth / ratio),
  }
}

/**
 * Artboard size after pulling one of its handles by dx, dy.
 * A handle is named after the sides it moves: l, r, t, b, or two of them for a corner.
 */
export function resizeArtboard(handle, start, dx, dy, lockedRatio) {
  const pullX = handle.includes('r') ? dx : handle.includes('l') ? -dx : 0
  const pullY = handle.includes('b') ? dy : handle.includes('t') ? -dy : 0
  const width = start.artboardWidth + pullX
  const height = start.artboardHeight + pullY

  if (!lockedRatio) {
    return {
      artboardWidth: Math.round(clampValue('artboardWidth', width)),
      artboardHeight: Math.round(clampValue('artboardHeight', height)),
    }
  }

  if (handle.length === 2) {
    return sizeWithRatio((width + height * lockedRatio) / 2, lockedRatio)
  }
  return sizeWithRatio(pullY ? height * lockedRatio : width, lockedRatio)
}

/** Center a mask on the artboard. */
export function fitMask(viewBox, { artboardWidth, artboardHeight }) {
  const clipScale =
    Math.min(artboardWidth / viewBox.width, artboardHeight / viewBox.height) * MASK_FILL

  return {
    clipScale,
    clipOffsetX: (artboardWidth - viewBox.width * clipScale) / 2,
    clipOffsetY: (artboardHeight - viewBox.height * clipScale) / 2,
  }
}

/** The box around a mask, in artboard pixels. */
export function getMaskBounds(viewBox, { clipScale, clipOffsetX, clipOffsetY }) {
  return {
    x: clipOffsetX,
    y: clipOffsetY,
    width: viewBox.width * clipScale,
    height: viewBox.height * clipScale,
  }
}

/** Resize a mask by one of its corners. The opposite corner stays where it is. */
export function resizeMask(corner, bounds, clipScale, dx, dy) {
  const fromLeft = corner.includes('l')
  const fromTop = corner.includes('t')

  // Follow the pointer along the line between the two corners
  const diagonalX = fromLeft ? -bounds.width : bounds.width
  const diagonalY = fromTop ? -bounds.height : bounds.height
  const pull =
    1 + (dx * diagonalX + dy * diagonalY) / (diagonalX * diagonalX + diagonalY * diagonalY)
  const growth = Math.max(pull, 0.01 / clipScale)

  return {
    clipScale: clipScale * growth,
    clipOffsetX: fromLeft ? bounds.x + bounds.width * (1 - growth) : bounds.x,
    clipOffsetY: fromTop ? bounds.y + bounds.height * (1 - growth) : bounds.y,
  }
}
