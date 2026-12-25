import { useState, useEffect } from 'react'
import Tabs from './Tabs.jsx'
import GridControls from './Controls/GridControls.jsx'
import SizeControls from './Controls/SizeControls.jsx'
import ColorControls from './Controls/ColorControls.jsx'
import ArtboardControls from './Controls/ArtboardControls.jsx'
import MaskControls from './Controls/MaskControls.jsx'

const SECTION_META = [
  { id: 'pattern-core', label: 'Pattern' },
  { id: 'dot-shape', label: 'Dots' },
  { id: 'color-style', label: 'Color' },
  { id: 'canvas-setup', label: 'Artboard' },
  { id: 'clip-mask', label: 'Mask' },
]

const SECTION_RESET_KEYS = {
  'pattern-core': ['gridSize', 'gradientAngle', 'checkerboardThreshold', 'randomRemoval', 'seed'],
  'dot-shape': ['maxSize', 'minSize', 'cornerRadius'],
  'color-style': [
    'colorMode',
    'solidColor',
    'gradientStartColor',
    'gradientEndColor',
    'colorGradientAngle',
    'gradientOffset',
  ],
  'canvas-setup': [
    'artboardWidth',
    'artboardHeight',
    'artboardBgColor',
    'patternScale',
    'patternOffsetX',
    'patternOffsetY',
  ],
  'clip-mask': ['clipScale', 'clipOffsetX', 'clipOffsetY'],
}

function Sidebar({
  config,
  updateConfig,
  randomize,
  resetConfig,
  activeSection,
  setActiveSection,
  clipPath,
  clipFileName,
  showClipOutline,
  onSVGUpload,
  onClearClip,
  onToggleOutline,
  onDownload,
  workspace,
  updateWorkspace,
}) {
  const [animationKey, setAnimationKey] = useState(0)

  // Trigger animation when section changes
  useEffect(() => {
    setAnimationKey(prev => prev + 1)
  }, [activeSection])

  const handleSectionReset = (sectionId) => {
    const keys = SECTION_RESET_KEYS[sectionId]
    if (keys) {
      resetConfig(keys)
    }
    if (sectionId === 'clip-mask') {
      onToggleOutline(false)
    }
  }

  const renderSectionContent = () => {
    switch (activeSection) {
      case 'pattern-core':
        return (
          <GridControls
            config={config}
            updateConfig={updateConfig}
            randomize={randomize}
            onReset={() => handleSectionReset('pattern-core')}
          />
        )
      case 'dot-shape':
        return (
          <SizeControls
            config={config}
            updateConfig={updateConfig}
            onReset={() => handleSectionReset('dot-shape')}
          />
        )
      case 'color-style':
        return (
          <ColorControls
            config={config}
            updateConfig={updateConfig}
            onReset={() => handleSectionReset('color-style')}
          />
        )
      case 'canvas-setup':
        return (
          <ArtboardControls
            config={config}
            updateConfig={updateConfig}
            workspace={workspace}
            updateWorkspace={updateWorkspace}
            onReset={() => handleSectionReset('canvas-setup')}
          />
        )
      case 'clip-mask':
        return (
          <MaskControls
            config={config}
            updateConfig={updateConfig}
            clipPath={clipPath}
            clipFileName={clipFileName}
            showClipOutline={showClipOutline}
            onSVGUpload={onSVGUpload}
            onClearClip={onClearClip}
            onToggleOutline={onToggleOutline}
            onReset={() => handleSectionReset('clip-mask')}
          />
        )
      default:
        return null
    }
  }

  return (
    <div className="order-1 lg:order-2 lg:sticky lg:top-4">
      <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-purple-700/70 via-indigo-800/60 to-blue-900/70 backdrop-blur-lg shadow-2xl sidebar-shimmer">
        <div className="relative z-10 p-6">
          {/* Tabs in darker container */}
          <div className="mb-4 rounded-2xl bg-black/20 p-2">
            <Tabs
              sections={SECTION_META}
              activeSection={activeSection}
              onSectionChange={setActiveSection}
            />
          </div>

          {/* Tab content in darker container with animation */}
          <div className="rounded-2xl bg-black/20 p-4 mb-4">
            <div key={animationKey} className="tab-content active">
              {renderSectionContent()}
            </div>
          </div>

          {/* Bottom buttons with separator */}
          <div className="space-y-3 border-t border-white/20 pt-4">
            <button 
              onClick={onDownload} 
              className="custom-button button-success w-full"
            >
              💾 Download SVG
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Sidebar
