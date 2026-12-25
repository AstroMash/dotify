import { useEffect } from 'react'

const TOOL_KEYS = { v: 'select', h: 'pan', z: 'zoom', r: 'artboard' }

// Sliders, checkboxes and color pickers keep the focus after a click, but nobody types in them
const TYPING_FIELDS =
  'textarea, select, input:not([type="range"], [type="checkbox"], [type="color"], [type="file"])'

/**
 * V, H, Z and R pick a tool. Ctrl or Cmd with 0 fits the artboard, and with 1 shows it at 100%.
 */
export function useKeyboardShortcuts({ onToolChange, onFitToScreen, onActualSize }) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.target.matches?.(TYPING_FIELDS)) return

      const hasCommand = e.ctrlKey || e.metaKey
      const key = e.key?.toLowerCase()
      let action = null

      if (hasCommand && key === '0') action = onFitToScreen
      if (hasCommand && key === '1') action = onActualSize

      // Without this check, Ctrl+R would switch tools instead of reloading the page
      if (!hasCommand && !e.altKey && TOOL_KEYS[key]) action = () => onToolChange(TOOL_KEYS[key])

      if (action) {
        e.preventDefault()
        action()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onToolChange, onFitToScreen, onActualSize])
}
