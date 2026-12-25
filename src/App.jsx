import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { fitArtboard, fitMask } from './core/geometry.js'
import { parseSVGMask } from './core/mask.js'
import { renderPattern } from './core/renderPattern.js'
import { buildSVG, downloadSVG } from './core/svgExport.js'
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts.js'
import { useWorkspaceDrag } from './hooks/useWorkspaceDrag.js'
import { DEFAULT_WORKSPACE, clampZoom } from './state/configSchema.js'
import { useConfig } from './state/useConfig.js'
import Canvas from './components/Canvas.jsx'
import Sidebar from './components/Sidebar.jsx'

function App() {
  const { config, setConfig, updateConfig, randomize, resetConfig } = useConfig()
  const [workspace, setWorkspace] = useState(DEFAULT_WORKSPACE)
  const [activeSection, setActiveSection] = useState('pattern-core')

  // The uploaded mask: { name, shapes, viewBox }
  const [mask, setMask] = useState(null)
  const [maskError, setMaskError] = useState('')
  const [showOutline, setShowOutline] = useState(false)

  const workspaceRef = useRef(null)
  const pattern = useMemo(() => renderPattern(config, mask?.shapes), [config, mask])
  const drag = useWorkspaceDrag({ config, setConfig, workspace, setWorkspace, mask })

  const updateWorkspace = useCallback((changes) => {
    setWorkspace((prev) => ({ ...prev, ...changes }))
  }, [])

  const { artboardWidth, artboardHeight } = config
  const fitToScreen = useCallback(
    (width = artboardWidth, height = artboardHeight) => {
      const { clientWidth, clientHeight } = workspaceRef.current
      updateWorkspace(fitArtboard(width, height, clientWidth, clientHeight))
    },
    [artboardWidth, artboardHeight, updateWorkspace]
  )

  // Show the whole artboard when the app opens
  const fitOnce = useRef(fitToScreen)
  useLayoutEffect(() => fitOnce.current(), [])

  const setArtboardSize = (width, height) => {
    setConfig((prev) => ({ ...prev, artboardWidth: width, artboardHeight: height }))
    setWorkspace((prev) => ({ ...prev, lockedRatio: prev.lockedRatio && width / height }))
    fitToScreen(width, height)
  }

  const handleToolChange = useCallback(
    (currentTool) => updateWorkspace({ currentTool }),
    [updateWorkspace]
  )

  const handleWheel = useCallback((e) => {
    e.preventDefault()
    const step = e.deltaY > 0 ? 0.9 : 1.1
    setWorkspace((prev) => ({ ...prev, zoom: clampZoom(prev.zoom * step) }))
  }, [])

  useKeyboardShortcuts({
    onToolChange: handleToolChange,
    onFitToScreen: () => fitToScreen(),
    onActualSize: () => updateWorkspace({ zoom: 1, panX: 0, panY: 0 }),
  })

  const loadMask = useCallback(
    async (file) => {
      if (!file) return
      setActiveSection('clip-mask')

      try {
        const { shapes, viewBox } = parseSVGMask(await file.text())
        setMask({ name: file.name, shapes, viewBox })
        setMaskError('')
        setShowOutline(true)
        setConfig((prev) => ({ ...prev, ...fitMask(viewBox, prev) }))
        updateWorkspace({ currentTool: 'select' })
      } catch (error) {
        setMaskError(error.message)
      }
    },
    [setConfig, updateWorkspace]
  )

  const removeMask = () => {
    setMask(null)
    setShowOutline(false)
    updateWorkspace({ currentTool: 'pan' })
  }

  // An SVG can be dropped anywhere. Without this, the browser would leave the page to open it.
  useEffect(() => {
    const allowDrop = (e) => e.preventDefault()
    const handleDrop = (e) => {
      e.preventDefault()
      loadMask(e.dataTransfer.files[0])
    }

    window.addEventListener('dragover', allowDrop)
    window.addEventListener('drop', handleDrop)
    return () => {
      window.removeEventListener('dragover', allowDrop)
      window.removeEventListener('drop', handleDrop)
    }
  }, [loadMask])

  const handleDownload = () => {
    const markup = renderPattern(config, mask?.shapes, { separateDots: true })
    downloadSVG(buildSVG(markup, config, workspace.includeBackgroundInExport))
  }

  return (
    <div className="min-h-screen p-4 lg:p-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 text-center lg:text-left">
          <h1 className="mb-2 flex items-center justify-center lg:justify-start">
            <img src="/dotify.svg" alt="Dotify" className="h-12 w-auto drop-shadow-lg" />
          </h1>
          <p className="text-white/70 text-lg">Halftone Pattern Studio</p>
        </header>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_400px] lg:items-start">
          <div className="order-2 lg:order-1">
            <Canvas
              workspaceRef={workspaceRef}
              config={config}
              workspace={workspace}
              pattern={pattern}
              mask={mask}
              showOutline={showOutline}
              drag={drag}
              onWheel={handleWheel}
              onToolChange={handleToolChange}
            />
          </div>

          <Sidebar
            activeSection={activeSection}
            setActiveSection={setActiveSection}
            resetConfig={resetConfig}
            onDownload={handleDownload}
            config={config}
            updateConfig={updateConfig}
            randomize={randomize}
            workspace={workspace}
            updateWorkspace={updateWorkspace}
            setArtboardSize={setArtboardSize}
            mask={mask}
            maskError={maskError}
            onMaskUpload={loadMask}
            onMaskRemove={removeMask}
            onMaskFit={() => setConfig((prev) => ({ ...prev, ...fitMask(mask.viewBox, prev) }))}
            showOutline={showOutline}
            setShowOutline={setShowOutline}
          />
        </div>
      </div>
    </div>
  )
}

export default App
