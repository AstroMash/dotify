import { useRef, useState } from 'react'
import { createPortal } from 'react-dom'

const TOOLTIP_WIDTH = 220
const EDGE_GAP = 10

/** A question mark that explains a control when it is hovered, focused or tapped. */
function InfoHint({ text }) {
  const [position, setPosition] = useState(null)
  const buttonRef = useRef(null)

  const show = () => {
    const button = buttonRef.current.getBoundingClientRect()
    const centered = button.left + button.width / 2 - TOOLTIP_WIDTH / 2
    const farthest = window.innerWidth - TOOLTIP_WIDTH - EDGE_GAP

    setPosition({
      top: button.bottom + 8,
      left: Math.max(EDGE_GAP, Math.min(farthest, centered)),
    })
  }

  const hide = () => setPosition(null)

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className="info-hint-button"
        aria-label={text}
        onMouseEnter={show}
        onMouseLeave={hide}
        onFocus={show}
        onBlur={hide}
      >
        ?
      </button>
      {/* Rendered on the body so the sidebar can't cut it off */}
      {position &&
        createPortal(
          <div className="info-hint-tooltip" style={{ ...position, width: TOOLTIP_WIDTH }}>
            {text}
          </div>,
          document.body
        )}
    </>
  )
}

export default InfoHint
