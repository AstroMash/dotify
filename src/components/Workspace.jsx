import { forwardRef } from 'react'

/**
 * Workspace - Infinite canvas container with pan/zoom
 * Background: dark with subtle grid pattern
 */
const Workspace = forwardRef(function Workspace(
  { children, workspace, onWheel, className = '' },
  ref
) {
  const { zoom, panX, panY } = workspace

  return (
    <div
      ref={ref}
      className={`workspace relative overflow-hidden ${className}`}
      onWheel={onWheel}
      style={{
        background: '#1a1a1a',
        backgroundImage: `
          linear-gradient(rgba(255,255,255,.02) 1px, transparent 1px),
          linear-gradient(90deg, rgba(255,255,255,.02) 1px, transparent 1px)
        `,
        backgroundSize: '20px 20px',
        backgroundPosition: `${panX}px ${panY}px`,
      }}
    >
      {children}
    </div>
  )
})

export default Workspace
