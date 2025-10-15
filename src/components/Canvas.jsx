import { forwardRef } from 'react'
import Toolbar from './Toolbar.jsx'

const Canvas = forwardRef(function Canvas(
  {
    config,
    svgContent,
    interactionMode,
    onModeChange,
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
  const handleSize = 8

  return (
    <div className="rounded-3xl border border-white/10 bg-white/10 backdrop-blur-lg shadow-2xl p-6 relative overflow-hidden">
      <div className="relative z-10">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <h2 className="text-xl font-semibold text-white">Live Preview</h2>
        </div>

        <div className="relative overflow-auto rounded-xl border border-white/20 bg-black/40 p-4 shadow-inner">
          <Toolbar
            interactionMode={interactionMode}
            onModeChange={onModeChange}
            hasClipPath={hasClipPath}
          />

          {/* Overflow indicators */}
          {config.canvasWidth > 800 && (
            <div className="absolute top-1/2 right-2 -translate-y-1/2 text-white/50 text-2xl pointer-events-none animate-pulse">
              →
            </div>
          )}
          {config.canvasHeight > 800 && (
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 text-white/50 text-2xl pointer-events-none animate-pulse">
              ↓
            </div>
          )}

          <div
            className="inline-block"
            style={{ backgroundColor: config.canvasBgColor }}
          >
            <svg
              ref={ref}
              width={config.canvasWidth}
              height={config.canvasHeight}
              xmlns="http://www.w3.org/2000/svg"
              style={{
                display: 'block',
                cursor: isDragging ? 'grabbing' : getCursor(),
              }}
              onMouseDown={onMouseDown}
              onMouseMove={onMouseMove}
              onMouseUp={onMouseUp}
              onMouseLeave={onMouseUp}
            >
              <rect width="100%" height="100%" fill={config.canvasBgColor} />
              <g dangerouslySetInnerHTML={{ __html: svgContent }} />

              {/* Mask bounding box visualization */}
              {showMaskBounds && maskBounds && (
                <g>
                  {/* Bounding box */}
                  <rect
                    x={maskBounds.x}
                    y={maskBounds.y}
                    width={maskBounds.width}
                    height={maskBounds.height}
                    fill="none"
                    stroke="#3b82f6"
                    strokeWidth="2"
                    strokeDasharray="5,5"
                    pointerEvents="none"
                  />

                  {/* Corner handles */}
                  {[
                    { x: maskBounds.x, y: maskBounds.y, cursor: 'nwse-resize' },
                    {
                      x: maskBounds.x + maskBounds.width,
                      y: maskBounds.y,
                      cursor: 'nesw-resize',
                    },
                    {
                      x: maskBounds.x,
                      y: maskBounds.y + maskBounds.height,
                      cursor: 'nesw-resize',
                    },
                    {
                      x: maskBounds.x + maskBounds.width,
                      y: maskBounds.y + maskBounds.height,
                      cursor: 'nwse-resize',
                    },
                  ].map((handle, i) => (
                    <rect
                      key={i}
                      x={handle.x - handleSize / 2}
                      y={handle.y - handleSize / 2}
                      width={handleSize}
                      height={handleSize}
                      fill="#3b82f6"
                      stroke="white"
                      strokeWidth="1"
                      style={{ cursor: handle.cursor }}
                    />
                  ))}
                </g>
              )}
            </svg>
          </div>
        </div>
      </div>
    </div>
  )
})

export default Canvas
