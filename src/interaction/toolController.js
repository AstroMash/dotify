/**
 * Tool Controller - Factory for tool-specific handlers
 * Handles: select, pan, zoom, artboard tools
 */

/**
 * Create handlers for Select tool (mask manipulation)
 */
export function createSelectHandlers(workspace, setWorkspace) {
  // Select tool is handled in App.jsx mouse handlers for mask manipulation
  return {
    handleMouseDown: (pos) => {},
    handleMouseMove: (pos) => {},
    handleMouseUp: () => {},
  }
}

/**
 * Create handlers for Pan tool (workspace panning)
 */
export function createWorkspacePanHandlers(workspace, setWorkspace) {
  let dragStart = null

  return {
    handleMouseDown: (clientPos) => {
      dragStart = { x: clientPos.x, y: clientPos.y }
    },
    handleMouseMove: (clientPos) => {
      if (!dragStart) return

      const dx = clientPos.x - dragStart.x
      const dy = clientPos.y - dragStart.y

      setWorkspace((prev) => ({
        ...prev,
        panX: prev.panX + dx,
        panY: prev.panY + dy,
      }))

      dragStart = { x: clientPos.x, y: clientPos.y }
    },
    handleMouseUp: () => {
      dragStart = null
    },
  }
}

/**
 * Create handlers for Zoom tool (click/drag to zoom)
 */
export function createZoomHandlers(workspace, setWorkspace) {
  let dragStart = null
  let initialZoom = 1

  return {
    handleMouseDown: (pos) => {
      dragStart = { x: pos.x, y: pos.y }
      initialZoom = workspace.zoom
    },
    handleMouseMove: (pos) => {
      if (!dragStart) return

      // Vertical drag to zoom
      const dy = pos.y - dragStart.y
      const zoomDelta = dy * -0.01 // Negative so dragging up zooms in
      const newZoom = Math.max(0.1, Math.min(5, initialZoom + zoomDelta))

      setWorkspace((prev) => ({
        ...prev,
        zoom: newZoom,
      }))
    },
    handleMouseUp: () => {
      dragStart = null
    },
  }
}

/**
 * Create handlers for Artboard tool (resize artboard)
 */
export function createArtboardHandlers(config, setConfig, workspace) {
  let dragStart = null
  let initialConfig = null
  let dragMode = null // 'corner-br', 'edge-right', 'edge-bottom', etc.

  // Calculate handle positions for artboard resize
  const getHandleAtPoint = (x, y, artboard, handleSize = 20) => {
    const { x: ax, y: ay, width, height } = artboard

    // Check corners first (priority)
    const corners = {
      'corner-br': { x: ax + width, y: ay + height },
      'corner-bl': { x: ax, y: ay + height },
      'corner-tr': { x: ax + width, y: ay },
      'corner-tl': { x: ax, y: ay },
    }

    for (const [mode, corner] of Object.entries(corners)) {
      const dist = Math.sqrt(
        Math.pow(x - corner.x, 2) + Math.pow(y - corner.y, 2)
      )
      if (dist < handleSize) return mode
    }

    // Check edges
    if (Math.abs(x - (ax + width)) < handleSize && y > ay && y < ay + height) {
      return 'edge-right'
    }
    if (Math.abs(y - (ay + height)) < handleSize && x > ax && x < ax + width) {
      return 'edge-bottom'
    }
    if (Math.abs(x - ax) < handleSize && y > ay && y < ay + height) {
      return 'edge-left'
    }
    if (Math.abs(y - ay) < handleSize && x > ax && x < ax + width) {
      return 'edge-top'
    }

    return null
  }

  return {
    handleMouseDown: (pos, artboardBounds) => {
      const mode = getHandleAtPoint(pos.x, pos.y, artboardBounds)
      if (!mode) return

      dragStart = { x: pos.x, y: pos.y }
      dragMode = mode
      initialConfig = {
        artboardWidth: config.artboardWidth,
        artboardHeight: config.artboardHeight,
      }
    },
    handleMouseMove: (pos) => {
      if (!dragStart || !dragMode || !initialConfig) return

      const dx = pos.x - dragStart.x
      const dy = pos.y - dragStart.y

      let newWidth = initialConfig.artboardWidth
      let newHeight = initialConfig.artboardHeight

      // Handle different drag modes
      if (dragMode.includes('right')) {
        newWidth = Math.max(100, initialConfig.artboardWidth + dx)
      }
      if (dragMode.includes('left')) {
        newWidth = Math.max(100, initialConfig.artboardWidth - dx)
      }
      if (dragMode.includes('bottom')) {
        newHeight = Math.max(100, initialConfig.artboardHeight + dy)
      }
      if (dragMode.includes('top')) {
        newHeight = Math.max(100, initialConfig.artboardHeight - dy)
      }

      // Clamp to valid ranges
      newWidth = Math.min(2000, newWidth)
      newHeight = Math.min(2000, newHeight)

      setConfig((prev) => ({
        ...prev,
        artboardWidth: Math.round(newWidth),
        artboardHeight: Math.round(newHeight),
      }))
    },
    handleMouseUp: () => {
      dragStart = null
      dragMode = null
      initialConfig = null
    },
    getHandleAtPoint, // Export for cursor detection
  }
}

/**
 * Calculate zoom to fit artboard in viewport
 */
export function calculateFitToScreen(artboardWidth, artboardHeight, viewportWidth, viewportHeight) {
  const padding = 80 // Padding around artboard
  const availableWidth = viewportWidth - padding * 2
  const availableHeight = viewportHeight - padding * 2

  const scaleX = availableWidth / artboardWidth
  const scaleY = availableHeight / artboardHeight
  const zoom = Math.min(scaleX, scaleY, 1) // Don't zoom in beyond 100%

  return {
    zoom: Math.max(0.1, zoom),
    panX: 0,
    panY: 0,
  }
}
