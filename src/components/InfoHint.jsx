import { useRef, useState } from 'react'
import { createPortal } from 'react-dom'

function InfoHint({ text }) {
  const [isHovered, setIsHovered] = useState(false)
  const [position, setPosition] = useState({ top: 0, left: 0 })
  const buttonRef = useRef(null)

  const handleMouseEnter = () => {
    if (buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect()
      
      // Position below the button, centered
      let left = rect.left + rect.width / 2 - 110 // 110 = half of 220px tooltip width
      const top = rect.bottom + 8
      
      // Adjust if tooltip goes off right edge
      if (left + 220 > window.innerWidth - 10) {
        left = window.innerWidth - 230
      }
      
      // Adjust if tooltip goes off left edge
      if (left < 10) {
        left = 10
      }
      
      setPosition({ top, left })
      setIsHovered(true)
    }
  }

  return (
    <>
      <span className="info-hint">
        <button
          ref={buttonRef}
          type="button"
          className="info-hint-button"
          aria-label="Show more information"
          onMouseEnter={handleMouseEnter}
          onMouseLeave={() => setIsHovered(false)}
        >
          ?
        </button>
      </span>
      {isHovered && createPortal(
        <div 
          className="info-hint-tooltip"
          style={{ 
            opacity: 1,
            top: `${position.top}px`,
            left: `${position.left}px`,
          }}
        >
          {text}
        </div>,
        document.body
      )}
    </>
  )
}

export default InfoHint
