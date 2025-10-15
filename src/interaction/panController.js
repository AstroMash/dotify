/**
 * Pan mode interaction controller.
 * Handles dragging to update pattern offset.
 */
export function createPanHandlers(config, setConfig) {
  let dragStart = null

  const handleMouseDown = (pos) => {
    dragStart = pos
  }

  const handleMouseMove = (pos) => {
    if (!dragStart) return null

    const dx = pos.x - dragStart.x
    const dy = pos.y - dragStart.y

    // Update pattern offset
    setConfig(prev => ({
      ...prev,
      patternOffsetX: prev.patternOffsetX + dx,
      patternOffsetY: prev.patternOffsetY + dy,
    }))

    // Update drag start for next delta
    dragStart = pos
  }

  const handleMouseUp = () => {
    dragStart = null
  }

  return {
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
  }
}
