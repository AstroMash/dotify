import { forwardRef } from 'react'

/**
 * Artboard - The export boundary with dimensions label and corner marks
 * Contains the pattern + mask but does NOT clip the pattern
 */
const Artboard = forwardRef(function Artboard(
  {
    config,
    workspace,
    svgContent,
    onMouseDown,
    onMouseMove,
    onMouseUp,
    getCursor,
    maskBounds,
    showMaskBounds,
    showArtboardHandles,
    isDragging,
  },
  ref
) {
  const { artboardWidth, artboardHeight, artboardBgColor } = config
  const { zoom, panX, panY, showDimensions } = workspace
  const handleSize = 8

  return (
    <div
      className="artboard-container"
      style={{
        position: 'absolute',
        left: '50%',
        top: '50%',
        transform: `translate(calc(-50% + ${panX}px), calc(-50% + ${panY}px)) scale(${zoom})`,
        transformOrigin: 'center center',
      }}
    >
      {/* Dimensions label */}
      {showDimensions && (
        <div
          className="artboard-dimensions"
          style={{
            position: 'absolute',
            top: '-24px',
            left: '0',
            fontSize: '11px',
            color: '#888',
            userSelect: 'none',
            whiteSpace: 'nowrap',
          }}
        >
          {artboardWidth} × {artboardHeight}px
        </div>
      )}

      {/* Main artboard SVG */}
      <svg
        ref={ref}
        width={artboardWidth}
        height={artboardHeight}
        xmlns="http://www.w3.org/2000/svg"
        className="artboard"
        style={{
          display: 'block',
          cursor: isDragging ? 'grabbing' : getCursor(),
          boxShadow: '0 2px 12px rgba(0,0,0,0.3)',
          border: '1px solid rgba(255,255,255,0.1)',
        }}
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={onMouseUp}
        onMouseLeave={onMouseUp}
      >
        {/* Background rect */}
        <rect
          width="100%"
          height="100%"
          fill={artboardBgColor}
          className="artboard-bg"
        />

        {/* Pattern content - NO clipping by default */}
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

        {/* Artboard resize handles */}
        {showArtboardHandles && (
          <g>
            {/* Corner handles */}
            {[
              { x: 0, y: 0, cursor: 'nwse-resize' },
              { x: artboardWidth, y: 0, cursor: 'nesw-resize' },
              { x: 0, y: artboardHeight, cursor: 'nesw-resize' },
              { x: artboardWidth, y: artboardHeight, cursor: 'nwse-resize' },
            ].map((handle, i) => (
              <rect
                key={`corner-${i}`}
                x={handle.x - 6}
                y={handle.y - 6}
                width={12}
                height={12}
                fill="#10b981"
                stroke="white"
                strokeWidth="2"
                style={{ cursor: handle.cursor }}
              />
            ))}

            {/* Edge handles */}
            {[
              { x: artboardWidth / 2, y: 0, cursor: 'ns-resize', type: 'top' },
              { x: artboardWidth, y: artboardHeight / 2, cursor: 'ew-resize', type: 'right' },
              { x: artboardWidth / 2, y: artboardHeight, cursor: 'ns-resize', type: 'bottom' },
              { x: 0, y: artboardHeight / 2, cursor: 'ew-resize', type: 'left' },
            ].map((handle, i) => (
              <rect
                key={`edge-${i}`}
                x={handle.x - 6}
                y={handle.y - 6}
                width={12}
                height={12}
                fill="#10b981"
                stroke="white"
                strokeWidth="2"
                style={{ cursor: handle.cursor }}
              />
            ))}
          </g>
        )}
      </svg>

      {/* Pattern overflow (dimmed pattern outside artboard) */}
      <svg
        className="pattern-overflow"
        style={{
          position: 'absolute',
          inset: '-500px',
          opacity: 0.2,
          pointerEvents: 'none',
        }}
        width={artboardWidth + 1000}
        height={artboardHeight + 1000}
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Offset to align with main artboard */}
        <g transform={`translate(500, 500)`}>
          <g dangerouslySetInnerHTML={{ __html: svgContent }} />
        </g>
      </svg>
    </div>
  )
})

export default Artboard
