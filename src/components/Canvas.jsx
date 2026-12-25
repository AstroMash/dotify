import Workspace from './Workspace.jsx'
import Artboard from './Artboard.jsx'
import ToolPalette from './ToolPalette.jsx'

const TOOL_CURSORS = { select: 'default', pan: 'grab', zoom: 'ns-resize', artboard: 'default' }

/** The preview panel: the tools, and the artboard inside its workspace. */
function Canvas({
  workspaceRef,
  config,
  workspace,
  pattern,
  mask,
  showOutline,
  drag,
  onWheel,
  onToolChange,
}) {
  const { currentTool, zoom } = workspace

  return (
    <div className="rounded-3xl border border-white/10 bg-white/10 backdrop-blur-lg shadow-2xl p-6 relative overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <h2 className="text-xl font-semibold text-white">Live Preview</h2>
        <div className="text-xs text-white/50">Zoom: {(zoom * 100).toFixed(0)}%</div>
      </div>

      <div className="relative h-[440px] sm:h-[600px] rounded-xl border border-white/20 overflow-hidden shadow-inner">
        <ToolPalette currentTool={currentTool} onToolChange={onToolChange} />
        <Workspace
          workspaceRef={workspaceRef}
          workspace={workspace}
          cursor={drag.cursor ?? TOOL_CURSORS[currentTool]}
          canDrag={currentTool !== 'select' || mask !== null}
          handlers={drag.handlers}
          onWheel={onWheel}
        >
          <Artboard
            config={config}
            workspace={workspace}
            pattern={pattern}
            mask={mask}
            showOutline={showOutline}
          />
        </Workspace>
      </div>
    </div>
  )
}

export default Canvas
