import { useRef, useState } from 'react'
import { getMaskBounds, resizeArtboard, resizeMask } from '../core/geometry.js'
import { clampZoom } from '../state/configSchema.js'

/**
 * Dragging in the workspace, with a mouse or a finger.
 *
 * What a drag does depends on the tool and on what is under the pointer. The mask box and
 * the resize handles carry a data-handle attribute that says which one was grabbed. The
 * workspace captures the pointer, so a drag carries on when it leaves the artboard.
 */
export function useWorkspaceDrag({ config, setConfig, workspace, setWorkspace, mask }) {
  const drag = useRef(null)
  const [cursor, setCursor] = useState(null)

  const start = (e) => {
    const { currentTool } = workspace
    const { handle } = e.target.dataset
    const movesView = currentTool === 'pan' || currentTool === 'zoom'

    if (e.button !== 0 || drag.current || !(movesView || handle)) return

    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = {
      tool: currentTool,
      handle,
      x: e.clientX,
      y: e.clientY,
      config,
      workspace,
      maskBounds: mask && getMaskBounds(mask.viewBox, config),
    }
    setCursor(currentTool === 'pan' ? 'grabbing' : getComputedStyle(e.target).cursor)
  }

  const move = (e) => {
    if (!drag.current) return

    const { tool, handle, x, y, config: from, workspace: view, maskBounds } = drag.current
    const screenX = e.clientX - x
    const screenY = e.clientY - y

    if (tool === 'pan') {
      setWorkspace((prev) => ({ ...prev, panX: view.panX + screenX, panY: view.panY + screenY }))
      return
    }

    if (tool === 'zoom') {
      // Up zooms in, down zooms out
      setWorkspace((prev) => ({ ...prev, zoom: clampZoom(view.zoom - screenY * 0.01) }))
      return
    }

    // Everything else changes the pattern, which is measured in artboard pixels
    const dx = screenX / view.zoom
    const dy = screenY / view.zoom

    if (tool === 'artboard') {
      const size = resizeArtboard(handle, from, dx, dy, view.lockedRatio)
      const grownX = size.artboardWidth - from.artboardWidth
      const grownY = size.artboardHeight - from.artboardHeight
      const fromLeft = handle.includes('l')
      const fromTop = handle.includes('t')

      // The artboard is drawn around its center, so shift the view to keep the other side still
      const shiftX = fromLeft ? -0.5 : handle.includes('r') ? 0.5 : 0
      const shiftY = fromTop ? -0.5 : handle.includes('b') ? 0.5 : 0
      setWorkspace((prev) => ({
        ...prev,
        panX: view.panX + grownX * shiftX * view.zoom,
        panY: view.panY + grownY * shiftY * view.zoom,
      }))

      // The mask is placed from the top left corner, so move it back when that corner moves
      setConfig((prev) => ({
        ...prev,
        ...size,
        clipOffsetX: from.clipOffsetX + (fromLeft ? grownX : 0),
        clipOffsetY: from.clipOffsetY + (fromTop ? grownY : 0),
      }))
      return
    }

    setConfig((prev) => ({
      ...prev,
      ...(handle === 'move'
        ? { clipOffsetX: from.clipOffsetX + dx, clipOffsetY: from.clipOffsetY + dy }
        : resizeMask(handle, maskBounds, from.clipScale, dx, dy)),
    }))
  }

  const end = () => {
    drag.current = null
    setCursor(null)
  }

  return {
    cursor,
    handlers: { onPointerDown: start, onPointerMove: move, onPointerUp: end, onPointerCancel: end },
  }
}
