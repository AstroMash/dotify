import { getHandleAtPoint, isPointInBounds } from '../core/geometry.js'

/**
 * Mask mode interaction controller.
 * Handles mask movement and resize with anchor point scaling.
 */
export function createMaskHandlers(config, setConfig, maskBounds) {
  let initialConfig = null
  let dragStart = null
  let dragMode = null

  const determineDragMode = (pos) => {
    if (!maskBounds) return null

    // Check corner handles for resize
    const handleMode = getHandleAtPoint(pos.x, pos.y, maskBounds, 10)
    if (handleMode) {
      return handleMode
    }

    // Check if inside bounds for move
    if (isPointInBounds(pos.x, pos.y, maskBounds)) {
      return 'move'
    }

    return null
  }

  const handleMouseDown = (pos) => {
    dragMode = determineDragMode(pos)
    if (!dragMode) return

    dragStart = pos
    initialConfig = {
      clipOffsetX: config.clipOffsetX,
      clipOffsetY: config.clipOffsetY,
      clipScale: config.clipScale,
    }
  }

  const handleMouseMove = (pos) => {
    if (!dragMode || !initialConfig || !dragStart) return null

    const dx = pos.x - dragStart.x
    const dy = pos.y - dragStart.y

    if (dragMode === 'move') {
      // Move mask
      setConfig(prev => ({
        ...prev,
        clipOffsetX: initialConfig.clipOffsetX + dx,
        clipOffsetY: initialConfig.clipOffsetY + dy,
      }))
    } else if (dragMode.startsWith('resize-')) {
      // Resize mask around anchor point (opposite corner)
      const bounds = maskBounds

      // Determine anchor (opposite corner)
      let anchorX, anchorY
      if (dragMode === 'resize-tl') {
        anchorX = bounds.x + bounds.width
        anchorY = bounds.y + bounds.height
      } else if (dragMode === 'resize-tr') {
        anchorX = bounds.x
        anchorY = bounds.y + bounds.height
      } else if (dragMode === 'resize-bl') {
        anchorX = bounds.x + bounds.width
        anchorY = bounds.y
      } else {
        // resize-br
        anchorX = bounds.x
        anchorY = bounds.y
      }

      // Calculate distances
      const oldDist = Math.sqrt(
        Math.pow(dragStart.x - anchorX, 2) + Math.pow(dragStart.y - anchorY, 2)
      )
      const newDist = Math.sqrt(
        Math.pow(pos.x - anchorX, 2) + Math.pow(pos.y - anchorY, 2)
      )

      if (oldDist > 0) {
        const scaleFactor = newDist / oldDist
        const newScale = Math.max(0.01, initialConfig.clipScale * scaleFactor)

        // Adjust offset to keep anchor point fixed
        const scaleDiff = newScale / initialConfig.clipScale
        const newOffsetX = anchorX - (anchorX - initialConfig.clipOffsetX) * scaleDiff
        const newOffsetY = anchorY - (anchorY - initialConfig.clipOffsetY) * scaleDiff

        setConfig(prev => ({
          ...prev,
          clipScale: newScale,
          clipOffsetX: newOffsetX,
          clipOffsetY: newOffsetY,
        }))
      }
    }
  }

  const handleMouseUp = () => {
    dragMode = null
    dragStart = null
    initialConfig = null
  }

  return {
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
    getDragMode: () => dragMode,
  }
}
