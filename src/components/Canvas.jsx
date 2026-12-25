import { forwardRef } from 'react'
import Workspace from './Workspace.jsx'
import Artboard from './Artboard.jsx'
import ToolPalette from './ToolPalette.jsx'

/**
 * Canvas - Main workspace container
 * Contains Workspace (infinite canvas) > Artboard (export boundary) > Pattern
 */
const Canvas = forwardRef(function Canvas(
  {
    config,
    svgContent,
    workspace,
    onWorkspaceWheel,
    onToolChange,
    hasClipPath,
    isDragging,
    dragMode,
    onMouseDown,
    onMouseMove,
    onMouseUp,
    getCursor,
    maskBounds,
    showMaskBounds,
  },
  ref
) {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/10 backdrop-blur-lg shadow-2xl p-6 relative overflow-hidden">
      <div className="relative z-10">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <h2 className="text-xl font-semibold text-white">Live Preview</h2>
          <div className="text-xs text-white/50">
            Zoom: {(workspace.zoom * 100).toFixed(0)}%
          </div>
        </div>

        {/* Workspace container with fixed height */}
        <div
          className="relative rounded-xl border border-white/20 overflow-hidden shadow-inner"
          style={{ height: '600px' }}
        >
          {/* Tool Palette */}
          <ToolPalette
            currentTool={workspace.currentTool}
            onToolChange={onToolChange}
          />

          {/* Workspace with infinite canvas */}
          <Workspace
            workspace={workspace}
            onWheel={onWorkspaceWheel}
            className="w-full h-full"
          >
            <Artboard
              ref={ref}
              config={config}
              workspace={workspace}
              svgContent={svgContent}
              onMouseDown={onMouseDown}
              onMouseMove={onMouseMove}
              onMouseUp={onMouseUp}
              getCursor={getCursor}
              maskBounds={maskBounds}
              showMaskBounds={showMaskBounds}
              showArtboardHandles={workspace.currentTool === 'artboard'}
              isDragging={isDragging}
            />
          </Workspace>
        </div>
      </div>
    </div>
  )
})

export default Canvas
