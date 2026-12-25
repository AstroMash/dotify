import Tabs from './Tabs.jsx'
import GridControls from './Controls/GridControls.jsx'
import SizeControls from './Controls/SizeControls.jsx'
import ColorControls from './Controls/ColorControls.jsx'
import ArtboardControls from './Controls/ArtboardControls.jsx'
import MaskControls from './Controls/MaskControls.jsx'

// Each tab, and the settings its Reset button puts back
const SECTIONS = [
  {
    id: 'pattern-core',
    label: 'Pattern',
    Controls: GridControls,
    settings: ['gridSize', 'gradientAngle', 'checkerboardThreshold', 'randomRemoval', 'seed'],
  },
  {
    id: 'dot-shape',
    label: 'Dots',
    Controls: SizeControls,
    settings: ['maxSize', 'minSize', 'cornerRadius'],
  },
  {
    id: 'color-style',
    label: 'Color',
    Controls: ColorControls,
    settings: [
      'colorMode',
      'solidColor',
      'gradientStartColor',
      'gradientEndColor',
      'colorGradientAngle',
      'gradientOffset',
    ],
  },
  {
    id: 'canvas-setup',
    label: 'Artboard',
    Controls: ArtboardControls,
    settings: ['artboardBgColor', 'patternScale', 'patternOffsetX', 'patternOffsetY'],
  },
  { id: 'clip-mask', label: 'Mask', Controls: MaskControls, settings: [] },
]

/** The controls. Every tab gets the same props and uses the ones it needs. */
function Sidebar({ activeSection, setActiveSection, resetConfig, onDownload, ...controlProps }) {
  const { Controls, settings } = SECTIONS.find((section) => section.id === activeSection)

  return (
    <div className="order-1 lg:order-2 lg:sticky lg:top-4">
      <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-purple-700/70 via-indigo-800/60 to-blue-900/70 backdrop-blur-lg shadow-2xl sidebar-shimmer">
        <div className="relative z-10 p-6">
          <div className="mb-4 rounded-2xl bg-black/20 p-2">
            <Tabs
              sections={SECTIONS}
              activeSection={activeSection}
              onSectionChange={setActiveSection}
            />
          </div>

          <div className="rounded-2xl bg-black/20 p-4 mb-4">
            {/* A new key restarts the fade when the tab changes */}
            <div key={activeSection} className="tab-content">
              <Controls {...controlProps} onReset={() => resetConfig(settings)} />
            </div>
          </div>

          <div className="border-t border-white/20 pt-4">
            <button
              type="button"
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
