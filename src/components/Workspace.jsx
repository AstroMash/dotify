import { useEffect } from 'react'

/** The dark area around the artboard. Everything the tools do starts here. */
function Workspace({ workspaceRef, workspace, cursor, canDrag, handlers, onWheel, children }) {
  // React listens for the wheel in a way that can't stop the page from scrolling
  useEffect(() => {
    const element = workspaceRef.current
    element.addEventListener('wheel', onWheel, { passive: false })
    return () => element.removeEventListener('wheel', onWheel)
  }, [workspaceRef, onWheel])

  return (
    <div
      ref={workspaceRef}
      className="workspace"
      style={{
        cursor,
        touchAction: canDrag ? 'none' : 'auto',
        backgroundPosition: `${workspace.panX}px ${workspace.panY}px`,
      }}
      {...handlers}
    >
      {children}
    </div>
  )
}

export default Workspace
