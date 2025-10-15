import { useState, useEffect, useRef, useCallback } from 'react'
import { useConfig } from './state/useConfig.js'
import { generatePattern } from './core/generatePattern.js'
import { generateGradientDef } from './core/gradients.js'
import { parseSVGMask } from './core/mask.js'
import { downloadSVG } from './core/svgExport.js'
import { getMousePosition, getMaskBounds, getCursorForHandle, getHandleAtPoint, isPointInBounds } from './core/geometry.js'
import Sidebar from './components/Sidebar.jsx'
import Canvas from './components/Canvas.jsx'

function App() {
  // Config state
  const { config, setConfig, updateConfig, randomize, resetConfig } = useConfig()

  // Store config in ref to avoid stale closures in mouse handlers
  const configRef = useRef(config)
  useEffect(() => {
    configRef.current = config
  }, [config])

  // Mask state
  const [clipPath, setClipPath] = useState(null)
  const [clipPathOriginal, setClipPathOriginal] = useState(null)
  const [clipFileName, setClipFileName] = useState('')
  const [clipViewBox, setClipViewBox] = useState({ width: 100, height: 100 })
  const [showClipOutline, setShowClipOutline] = useState(false)

  // UI state
  const [activeSection, setActiveSection] = useState('pattern-core')
  const [interactionMode, setInteractionMode] = useState('pan')
  const [isDragging, setIsDragging] = useState(false)
  const [dragMode, setDragMode] = useState(null)

  // SVG content state - generated in useEffect like original
  const [svgContent, setSvgContent] = useState('')
  const [maskBounds, setMaskBounds] = useState(null)

  const svgRef = useRef(null)
  const dragStartRef = useRef(null)
  const initialConfigRef = useRef(null)
  const maskBoundsRef = useRef(null)

  // Generate pattern and SVG content (like original - single useEffect watching config)
  useEffect(() => {
    const shapes = generatePattern(config)

    const { patternOffsetX, patternOffsetY, colorMode, solidColor } = config

    // Determine fill value and defs
    let fillValue = solidColor
    let defsContent = ''

    if (colorMode === 'gradient') {
      const gradientDef = generateGradientDef(config)
      fillValue = 'url(#patternGradient)'
      defsContent = `<defs>\n  ${gradientDef}\n</defs>`
    }

    // Add clipPath if exists
    if (clipPath) {
      const { clipScale, clipOffsetX, clipOffsetY } = config
      const transformAttr = `transform="translate(${clipOffsetX}, ${clipOffsetY}) scale(${clipScale})"`
      const clipPathWithTransform = clipPath.replace(
        /<(path|circle|rect|ellipse|polygon|polyline)/g,
        `<$1 ${transformAttr}`
      )

      const clipPathDef = `<clipPath id="userClipPath" clipPathUnits="userSpaceOnUse">
      ${clipPathWithTransform}
    </clipPath>`

      if (defsContent) {
        defsContent = defsContent.replace('</defs>', clipPathDef + '\n</defs>')
      } else {
        defsContent = `<defs>${clipPathDef}\n</defs>`
      }
    }

    // Generate shape SVG
    const shapesStr = shapes
      .map(
        (s) =>
          `<rect x="${s.x + patternOffsetX}" y="${s.y + patternOffsetY}" width="${s.size}" height="${s.size}" rx="${s.radius}" ry="${s.radius}" fill="${fillValue}"/>`
      )
      .join('\n    ')

    const patternGroup = clipPath
      ? `<g clip-path="url(#userClipPath)">\n    ${shapesStr}\n    </g>`
      : shapesStr

    // Add outline if enabled
    let clipOutline = ''
    if (clipPathOriginal && showClipOutline) {
      const { clipScale, clipOffsetX, clipOffsetY } = config
      const transformAttr = `transform="translate(${clipOffsetX}, ${clipOffsetY}) scale(${clipScale})"`
      const outlineWithTransform = clipPathOriginal.replace(
        /<(path|circle|rect|ellipse|polygon|polyline|g)/g,
        `<$1 ${transformAttr} stroke="red" stroke-width="${2 / clipScale}" fill="none" opacity="0.7"`
      )
      clipOutline = `\n    ${outlineWithTransform}`
    }

    setSvgContent(defsContent + '\n    ' + patternGroup + clipOutline)

    // Update mask bounds
    if (clipPath) {
      const bounds = getMaskBounds(config.clipOffsetX, config.clipOffsetY, config.clipScale, clipViewBox)
      maskBoundsRef.current = bounds
      setMaskBounds(bounds)
    } else {
      maskBoundsRef.current = null
      setMaskBounds(null)
    }
  }, [config, clipPath, clipPathOriginal, showClipOutline, clipViewBox])

  // Mouse event handlers (using refs to avoid stale closures)
  const handleMouseDown = useCallback((e) => {
    e.preventDefault()
    const pos = getMousePosition(svgRef.current, e.clientX, e.clientY)
    const currentConfig = configRef.current
    
    if (!currentConfig) return
    
    dragStartRef.current = pos
    initialConfigRef.current = {
      patternOffsetX: currentConfig.patternOffsetX,
      patternOffsetY: currentConfig.patternOffsetY,
      clipOffsetX: currentConfig.clipOffsetX,
      clipOffsetY: currentConfig.clipOffsetY,
      clipScale: currentConfig.clipScale,
    }
    
    setIsDragging(true)

    if (interactionMode === 'pan') {
      setDragMode('pan')
    } else if (interactionMode === 'mask' && maskBoundsRef.current) {
      // Check for handle
      const handleMode = getHandleAtPoint(pos.x, pos.y, maskBoundsRef.current, 10)
      if (handleMode) {
        setDragMode(handleMode)
        return
      }
      
      // Check if inside bounds for move
      if (isPointInBounds(pos.x, pos.y, maskBoundsRef.current)) {
        setDragMode('move')
      }
    }
  }, [interactionMode])

  const handleMouseMove = useCallback((e) => {
    if (!isDragging || !dragStartRef.current || !initialConfigRef.current) return
    
    e.preventDefault()
    const pos = getMousePosition(svgRef.current, e.clientX, e.clientY)
    const dx = pos.x - dragStartRef.current.x
    const dy = pos.y - dragStartRef.current.y
    
    // Capture ref values to avoid race conditions with mouseUp
    const initialConfig = initialConfigRef.current

    if (dragMode === 'pan') {
      // Pan mode - update pattern offset
      setConfig(prev => ({
        ...prev,
        patternOffsetX: initialConfig.patternOffsetX + dx,
        patternOffsetY: initialConfig.patternOffsetY + dy,
      }))
    } else if (dragMode === 'move') {
      // Move mask
      setConfig(prev => ({
        ...prev,
        clipOffsetX: initialConfig.clipOffsetX + dx,
        clipOffsetY: initialConfig.clipOffsetY + dy,
      }))
    } else if (dragMode && dragMode.startsWith('resize-')) {
      // Resize mask around anchor point
      const bounds = maskBoundsRef.current
      if (!bounds) return

      // Determine anchor (opposite corner)
      let anchorX, anchorY
      if (dragMode === 'resize-tl') {
        anchorX = bounds.x + bounds.width
        anchorY = bounds.y + bounds.height
      } else if (dragMode === 'resize-tr') {
        anchorX = bounds.x
        anchorY = bounds.y + bounds.height
      } else if (dragMode === 'resize-bl') {
        anchorX = bounds.x + bounds.width
        anchorY = bounds.y
      } else {
        // resize-br
        anchorX = bounds.x
        anchorY = bounds.y
      }

      // Calculate distances
      const oldDist = Math.sqrt(
        Math.pow(dragStartRef.current.x - anchorX, 2) + Math.pow(dragStartRef.current.y - anchorY, 2)
      )
      const newDist = Math.sqrt(
        Math.pow(pos.x - anchorX, 2) + Math.pow(pos.y - anchorY, 2)
      )

      if (oldDist > 0) {
        const scaleFactor = newDist / oldDist
        const newScale = Math.max(0.01, initialConfig.clipScale * scaleFactor)

        // Adjust offset to keep anchor point fixed
        const scaleDiff = newScale / initialConfig.clipScale
        const newOffsetX = anchorX - (anchorX - initialConfig.clipOffsetX) * scaleDiff
        const newOffsetY = anchorY - (anchorY - initialConfig.clipOffsetY) * scaleDiff

        setConfig(prev => ({
          ...prev,
          clipScale: newScale,
          clipOffsetX: newOffsetX,
          clipOffsetY: newOffsetY,
        }))
      }
    }
  }, [isDragging, dragMode, setConfig])

  const handleMouseUp = useCallback(() => {
    setIsDragging(false)
    setDragMode(null)
    dragStartRef.current = null
    initialConfigRef.current = null
  }, [])

  // Get cursor style
  const getCursor = useCallback(() => {
    if (isDragging) return 'grabbing'
    if (interactionMode === 'pan') return 'grab'
    if (interactionMode === 'mask' && dragMode) {
      return getCursorForHandle(dragMode)
    }
    return 'default'
  }, [isDragging, interactionMode, dragMode])

  // SVG upload handler
  const handleSVGUpload = (event) => {
    const file = event.target.files[0]
    if (!file) return

    setClipFileName(file.name)
    const reader = new FileReader()

    reader.onload = (e) => {
      try {
        const result = parseSVGMask(e.target.result)
        setClipPath(result.clipPath)
        setClipPathOriginal(result.clipPathOriginal)
        setClipViewBox(result.clipViewBox)
        setConfig(prev => ({
          ...prev,
          clipScale: 1,
          clipOffsetX: 0,
          clipOffsetY: 0,
        }))

        setShowClipOutline(true)
        setActiveSection('clip-mask')
        setInteractionMode('mask')
      } catch (error) {
        alert('Error parsing SVG: ' + error.message)
      }
    }

    reader.readAsText(file)
  }

  // Clear clip path
  const handleClearClip = () => {
    setClipPath(null)
    setClipPathOriginal(null)
    setClipFileName('')
    setShowClipOutline(false)
    setClipViewBox({ width: 100, height: 100 })
    setConfig(prev => ({
      ...prev,
      clipScale: 1,
      clipOffsetX: 0,
      clipOffsetY: 0,
    }))
    setInteractionMode('pan')
  }

  // Export SVG
  const handleDownload = () => {
    downloadSVG(svgContent, config.canvasWidth, config.canvasHeight, config.canvasBgColor)
  }

  return (
    <div className="min-h-screen p-4 lg:p-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 text-center lg:text-left">
          <h1 className="mb-2 flex items-center justify-center lg:justify-start">
            <img
              src="/dotify.svg"
              alt="Dotify logo"
              className="h-12 w-auto drop-shadow-lg"
              loading="lazy"
            />
            <span className="sr-only">Dotify</span>
          </h1>
          <p className="text-white/70 text-lg">Halftone Pattern Studio</p>
        </header>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_400px] lg:items-start">
          {/* Preview Section */}
          <div className="order-2 lg:order-1">
            <Canvas
              ref={svgRef}
              config={config}
              svgContent={svgContent}
              interactionMode={interactionMode}
              onModeChange={setInteractionMode}
              hasClipPath={!!clipPath}
              isDragging={isDragging}
              dragMode={dragMode}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              getCursor={getCursor}
              maskBounds={maskBounds}
              showMaskBounds={interactionMode === 'mask' && clipPath}
            />
          </div>

          {/* Sidebar */}
          <Sidebar
            config={config}
            updateConfig={updateConfig}
            randomize={randomize}
            resetConfig={resetConfig}
            activeSection={activeSection}
            setActiveSection={setActiveSection}
            clipPath={clipPath}
            clipFileName={clipFileName}
            showClipOutline={showClipOutline}
            onSVGUpload={handleSVGUpload}
            onClearClip={handleClearClip}
            onToggleOutline={setShowClipOutline}
            onDownload={handleDownload}
          />
        </div>
      </div>
    </div>
  )
}

export default App
