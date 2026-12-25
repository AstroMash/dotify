import { useEffect } from 'react'

/**
 * Keyboard shortcuts hook
 * V = select, H = pan, Z = zoom, R = artboard
 * Space + drag = temporary pan (like Photoshop)
 * Cmd/Ctrl + 0 = fit to screen
 * Cmd/Ctrl + 1 = actual size (100%)
 */
export function useKeyboardShortcuts({
  onToolChange,
  onFitToScreen,
  onActualSize,
}) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Don't trigger if typing in an input
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
        return
      }

      // Tool shortcuts - single letter keys
      if (e.key === 'v' || e.key === 'V') {
        e.preventDefault()
        onToolChange('select')
      }
      if (e.key === 'h' || e.key === 'H') {
        e.preventDefault()
        onToolChange('pan')
      }
      if (e.key === 'z' || e.key === 'Z') {
        e.preventDefault()
        onToolChange('zoom')
      }
      if (e.key === 'r' || e.key === 'R') {
        e.preventDefault()
        onToolChange('artboard')
      }

      // Zoom shortcuts with Cmd/Ctrl
      if ((e.metaKey || e.ctrlKey) && e.key === '0') {
        e.preventDefault()
        onFitToScreen()
      }
      if ((e.metaKey || e.ctrlKey) && e.key === '1') {
        e.preventDefault()
        onActualSize()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onToolChange, onFitToScreen, onActualSize])
}
