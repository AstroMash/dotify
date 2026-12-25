import { useState, useEffect, useRef, useCallback } from 'react'
import { useConfig } from './state/useConfig.js'
import { DEFAULT_WORKSPACE } from './state/configSchema.js'
import { generatePattern } from './core/generatePattern.js'
import { generateGradientDef } from './core/gradients.js'
import { parseSVGMask } from './core/mask.js'
import { downloadSVG } from './core/svgExport.js'
import { getMousePosition, getMaskBounds, getCursorForHandle, getHandleAtPoint, isPointInBounds } from './core/geometry.js'
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts.js'
import { calculateFitToScreen } from './interaction/toolController.js'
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

  // Workspace state (separate from config - not persisted)
  const [workspace, setWorkspace] = useState(DEFAULT_WORKSPACE)

  // Helper to update workspace properties
  const updateWorkspace = useCallback((key, value) => {
    setWorkspace(prev => ({ ...prev, [key]: value }))
  }, [])

  // Mask state
  const [clipPath, setClipPath] = useState(null)
  const [clipPathOriginal, setClipPathOriginal] = useState(null)
  const [clipFileName, setClipFileName] = useState('')
  const [clipViewBox, setClipViewBox] = useState({ width: 100, height: 100 })
  const [showClipOutline, setShowClipOutline] = useState(false)

  // UI state
  const [activeSection, setActiveSection] = useState('pattern-core')
  const [isDragging, setIsDragging] = useState(false)
  const [dragMode, setDragMode] = useState(null)

  // SVG content state - generated in useEffect
  const [svgContent, setSvgContent] = useState('')
  const [maskBounds, setMaskBounds] = useState(null)

  const svgRef = useRef(null)
  const dragStartRef = useRef(null)
  const initialConfigRef = useRef(null)
  const maskBoundsRef = useRef(null)

  // Generate pattern and SVG content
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

  // Keyboard shortcuts
  useKeyboardShortcuts({
    onToolChange: (tool) => updateWorkspace('currentTool', tool),
    onFitToScreen: () => {
      // Calculate zoom to fit artboard in viewport (600px workspace height)
      const viewportWidth = 800 // Approximate workspace width
      const viewportHeight = 600 // Fixed workspace height
      const fit = calculateFitToScreen(
        config.artboardWidth,
        config.artboardHeight,
        viewportWidth,
        viewportHeight
      )
      setWorkspace(prev => ({ ...prev, ...fit }))
    },
    onActualSize: () => {
      setWorkspace(prev => ({
        ...prev,
        zoom: 1,
        panX: 0,
        panY: 0,
      }))
    },
  })

  // Tool change handler
  const handleToolChange = useCallback((tool) => {
    updateWorkspace('currentTool', tool)
  }, [updateWorkspace])

  // Workspace wheel handler (zoom)
  const handleWorkspaceWheel = useCallback((e) => {
    e.preventDefault()
    const delta = e.deltaY > 0 ? 0.9 : 1.1
    setWorkspace(prev => ({
      ...prev,
      zoom: Math.max(0.1, Math.min(5, prev.zoom * delta))
    }))
  }, [])

  // Mouse event handlers
  const handleMouseDown = useCallback((e) => {
    e.preventDefault()
    
    // Workspace-level tools use client coordinates
    if (workspace.currentTool === 'pan' || workspace.currentTool === 'zoom') {
      dragStartRef.current = { x: e.clientX, y: e.clientY }
      initialConfigRef.current = {
        zoom: workspace.zoom,
        panX: workspace.panX,
        panY: workspace.panY,
      }
      setIsDragging(true)
      setDragMode(workspace.currentTool) // 'pan' or 'zoom'
      return
    }

    // Artboard-level tools use SVG coordinates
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
      artboardWidth: currentConfig.artboardWidth,
      artboardHeight: currentConfig.artboardHeight,
    }
    
    setIsDragging(true)

    // Artboard tool - check for edge/corner handles
    if (workspace.currentTool === 'artboard') {
      const handleSize = 20 // Click detection size
      const { artboardWidth, artboardHeight } = currentConfig
      
      // Check corners first (priority)
      if (Math.abs(pos.x) < handleSize && Math.abs(pos.y) < handleSize) {
        setDragMode('artboard-corner-tl')
        return
      }
      if (Math.abs(pos.x - artboardWidth) < handleSize && Math.abs(pos.y) < handleSize) {
        setDragMode('artboard-corner-tr')
        return
      }
      if (Math.abs(pos.x) < handleSize && Math.abs(pos.y - artboardHeight) < handleSize) {
        setDragMode('artboard-corner-bl')
        return
      }
      if (Math.abs(pos.x - artboardWidth) < handleSize && Math.abs(pos.y - artboardHeight) < handleSize) {
        setDragMode('artboard-corner-br')
        return
      }
      
      // Check edges
      if (Math.abs(pos.x - artboardWidth) < handleSize && pos.y > handleSize && pos.y < artboardHeight - handleSize) {
        setDragMode('artboard-edge-right')
        return
      }
      if (Math.abs(pos.y - artboardHeight) < handleSize && pos.x > handleSize && pos.x < artboardWidth - handleSize) {
        setDragMode('artboard-edge-bottom')
        return
      }
      if (Math.abs(pos.x) < handleSize && pos.y > handleSize && pos.y < artboardHeight - handleSize) {
        setDragMode('artboard-edge-left')
        return
      }
      if (Math.abs(pos.y) < handleSize && pos.x > handleSize && pos.x < artboardWidth - handleSize) {
        setDragMode('artboard-edge-top')
        return
      }
    }

    if (workspace.currentTool === 'select' && maskBoundsRef.current) {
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
  }, [workspace.currentTool, workspace.zoom, workspace.panX, workspace.panY])

  const handleMouseMove = useCallback((e) => {
    if (!isDragging || !dragStartRef.current || !initialConfigRef.current) return
    
    e.preventDefault()

    // Workspace-level tools (pan/zoom) use client coordinates
    if (dragMode === 'pan') {
      const dx = e.clientX - dragStartRef.current.x
      const dy = e.clientY - dragStartRef.current.y
      
      setWorkspace(prev => ({
        ...prev,
        panX: initialConfigRef.current.panX + dx,
        panY: initialConfigRef.current.panY + dy,
      }))
      return
    }

    if (dragMode === 'zoom') {
      const dy = e.clientY - dragStartRef.current.y
      const zoomDelta = dy * -0.01 // Negative so dragging up zooms in
      const newZoom = Math.max(0.1, Math.min(5, initialConfigRef.current.zoom + zoomDelta))
      
      setWorkspace(prev => ({
        ...prev,
        zoom: newZoom,
      }))
      return
    }

    // Artboard resize
    if (dragMode && dragMode.startsWith('artboard-')) {
      const pos = getMousePosition(svgRef.current, e.clientX, e.clientY)
      const dx = pos.x - dragStartRef.current.x
      const dy = pos.y - dragStartRef.current.y
      const initialConfig = initialConfigRef.current
      
      const aspectRatio = initialConfig.artboardWidth / initialConfig.artboardHeight
      const locked = workspace.lockAspectRatio
      
      let newWidth = initialConfig.artboardWidth
      let newHeight = initialConfig.artboardHeight
      
      // Handle corners
      if (dragMode === 'artboard-corner-br') {
        if (locked) {
          // Use the larger change to maintain aspect ratio
          const avgDelta = (dx + dy) / 2
          newWidth = Math.max(100, Math.min(2000, initialConfig.artboardWidth + avgDelta))
          newHeight = Math.max(100, Math.min(2000, newWidth / aspectRatio))
        } else {
          newWidth = Math.max(100, Math.min(2000, initialConfig.artboardWidth + dx))
          newHeight = Math.max(100, Math.min(2000, initialConfig.artboardHeight + dy))
        }
      } else if (dragMode === 'artboard-corner-bl') {
        if (locked) {
          const avgDelta = (-dx + dy) / 2
          newWidth = Math.max(100, Math.min(2000, initialConfig.artboardWidth + avgDelta))
          newHeight = Math.max(100, Math.min(2000, newWidth / aspectRatio))
        } else {
          newWidth = Math.max(100, Math.min(2000, initialConfig.artboardWidth - dx))
          newHeight = Math.max(100, Math.min(2000, initialConfig.artboardHeight + dy))
        }
      } else if (dragMode === 'artboard-corner-tr') {
        if (locked) {
          const avgDelta = (dx - dy) / 2
          newWidth = Math.max(100, Math.min(2000, initialConfig.artboardWidth + avgDelta))
          newHeight = Math.max(100, Math.min(2000, newWidth / aspectRatio))
        } else {
          newWidth = Math.max(100, Math.min(2000, initialConfig.artboardWidth + dx))
          newHeight = Math.max(100, Math.min(2000, initialConfig.artboardHeight - dy))
        }
      } else if (dragMode === 'artboard-corner-tl') {
        if (locked) {
          const avgDelta = (-dx - dy) / 2
          newWidth = Math.max(100, Math.min(2000, initialConfig.artboardWidth + avgDelta))
          newHeight = Math.max(100, Math.min(2000, newWidth / aspectRatio))
        } else {
          newWidth = Math.max(100, Math.min(2000, initialConfig.artboardWidth - dx))
          newHeight = Math.max(100, Math.min(2000, initialConfig.artboardHeight - dy))
        }
      }
      // Handle edges
      else if (dragMode === 'artboard-edge-right') {
        newWidth = Math.max(100, Math.min(2000, initialConfig.artboardWidth + dx))
        if (locked) {
          newHeight = Math.max(100, Math.min(2000, newWidth / aspectRatio))
        }
      } else if (dragMode === 'artboard-edge-left') {
        newWidth = Math.max(100, Math.min(2000, initialConfig.artboardWidth - dx))
        if (locked) {
          newHeight = Math.max(100, Math.min(2000, newWidth / aspectRatio))
        }
      } else if (dragMode === 'artboard-edge-bottom') {
        newHeight = Math.max(100, Math.min(2000, initialConfig.artboardHeight + dy))
        if (locked) {
          newWidth = Math.max(100, Math.min(2000, newHeight * aspectRatio))
        }
      } else if (dragMode === 'artboard-edge-top') {
        newHeight = Math.max(100, Math.min(2000, initialConfig.artboardHeight - dy))
        if (locked) {
          newWidth = Math.max(100, Math.min(2000, newHeight * aspectRatio))
        }
      }
      
      setConfig(prev => ({
        ...prev,
        artboardWidth: Math.round(newWidth),
        artboardHeight: Math.round(newHeight),
      }))
      return
    }

    // Artboard-level tools use SVG coordinates
    const pos = getMousePosition(svgRef.current, e.clientX, e.clientY)
    const dx = pos.x - dragStartRef.current.x
    const dy = pos.y - dragStartRef.current.y
    
    // Capture ref values to avoid race conditions with mouseUp
    const initialConfig = initialConfigRef.current

    if (dragMode === 'move') {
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
  }, [isDragging, dragMode, setConfig, setWorkspace])

  const handleMouseUp = useCallback(() => {
    setIsDragging(false)
    setDragMode(null)
    dragStartRef.current = null
    initialConfigRef.current = null
  }, [])

  // Get cursor style
  const getCursor = useCallback(() => {
    if (isDragging) {
      if (dragMode === 'pan') return 'grabbing'
      if (dragMode === 'zoom') return 'ns-resize'
      if (dragMode && dragMode.startsWith('artboard-corner')) {
        if (dragMode.includes('tl') || dragMode.includes('br')) return 'nwse-resize'
        return 'nesw-resize'
      }
      if (dragMode && dragMode.startsWith('artboard-edge')) {
        if (dragMode.includes('left') || dragMode.includes('right')) return 'ew-resize'
        return 'ns-resize'
      }
      return 'grabbing'
    }
    
    if (workspace.currentTool === 'pan') return 'grab'
    if (workspace.currentTool === 'zoom') return 'ns-resize'
    if (workspace.currentTool === 'artboard') return 'crosshair'
    if (workspace.currentTool === 'select' && dragMode) {
      return getCursorForHandle(dragMode)
    }
    
    return 'default'
  }, [isDragging, workspace.currentTool, dragMode])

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
        updateWorkspace('currentTool', 'select')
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
    updateWorkspace('currentTool', 'pan')
  }

  // Export SVG
  const handleDownload = () => {
    downloadSVG(
      svgContent, 
      config.artboardWidth, 
      config.artboardHeight, 
      config.artboardBgColor,
      workspace.includeBackgroundInExport
    )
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
              workspace={workspace}
              onWorkspaceWheel={handleWorkspaceWheel}
              onToolChange={handleToolChange}
              hasClipPath={!!clipPath}
              isDragging={isDragging}
              dragMode={dragMode}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              getCursor={getCursor}
              maskBounds={maskBounds}
              showMaskBounds={workspace.currentTool === 'select' && clipPath}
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
            workspace={workspace}
            updateWorkspace={updateWorkspace}
          />
        </div>
      </div>
    </div>
  )
}

export default App
