import { useRef } from 'react'
import { FLOW_TYPES } from '../data/flows.js'
import { useBrain, useBrainState } from '../hooks/useBrain.js'
import { useShortcuts } from '../hooks/useShortcuts.js'
import Box from './ui/Box.jsx'
import SearchBox from './SearchBox.jsx'
import Button from './ui/Button.jsx'
import SegmentedControl from './ui/SegmentedControl.jsx'
import Slider from './ui/Slider.jsx'
import ResizablePanel from './ui/ResizablePanel.jsx'

const LAYOUTS = [['brain', 'Brain'], ['hub', 'Hub'], ['force', 'Force'], ['circle', 'Circle'], ['hex', 'Hex'], ['rings', 'Rings']]
const VIEWS = [['dept', 'Agents'], ['folders', 'Sections']]

const Label = ({ children }) => (
  <div className="mt-3 mb-1.5 text-[12px] font-medium tracking-[0.12em] text-mute uppercase">{children}</div>
)

function FlowToggles() {
  const { actions } = useBrain()
  const flowOn = useBrainState((s) => s.flowOn)

  return Object.entries(FLOW_TYPES).map(([type, flow]) => (
    <button
      key={type}
      type="button"
      aria-pressed={flowOn[type]}
      onClick={() => actions.toggleFlow(type)}
      className="my-1.25 flex w-full cursor-pointer items-center gap-2 text-left text-[14px] text-[#c4c8dc] select-none not-aria-pressed:opacity-35"
    >
      <i className={`block w-6.5 border-t-2 ${flow.dash ? 'border-dashed' : ''}`} style={{ borderColor: flow.color }} />
      {flow.name}
    </button>
  ))
}

export default function ControlPanel() {
  const { actions } = useBrain()
  const searchRef = useRef(null)
  const open = useBrainState((s) => s.sidePanel === 'menu')
  const layout = useBrainState((s) => s.layout)
  const running = useBrainState((s) => s.running)
  const settings = useBrainState((s) => s.settings)
  const tall = useBrainState((s) => s.panels.menu.height !== null)
  useShortcuts(searchRef)

  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => actions.setSidePanel(open ? null : 'menu')}
        className="fixed top-4 right-4 z-5 cursor-pointer rounded-[3px] border-[1.5px] border-accent bg-field px-3 py-1.75 text-[14px] font-semibold tracking-[0.14em] hover:bg-[#15161f] max-md:top-17"
      >
        ≡ MENU
      </button>

      {/* hidden rather than removed, so the search box can still be focused by its shortcut */}
      <ResizablePanel
        id="menu"
        corner="bottom-left"
        label="Resize Menu"
        // a height the user chose may go further down than the automatic one
        className={`fixed top-15 right-4 z-7 max-md:top-28 max-md:left-3 max-md:max-h-[calc(100dvh-128px)] ${tall ? 'max-h-[calc(100dvh-72px)]' : 'max-h-[calc(100dvh-170px)]'} ${open ? '' : 'hidden!'}`}
      >
        <Box as="aside" className="min-h-0 flex-1 overflow-auto p-4 pb-6 text-[14.5px]">
        <SearchBox inputRef={searchRef} />

        <Label>Layout</Label>
        <SegmentedControl label="Layout" options={LAYOUTS} value={layout} onChange={actions.setLayout} />

        <Label>View</Label>
        <SegmentedControl label="View" options={VIEWS} value={settings.view} onChange={(v) => actions.setSetting('view', v)} />

        <Label>Live simulation</Label>
        <div className="flex gap-1.5">
          <Button className="flex-1" onClick={actions.toggleRunning}>{running ? 'Pause' : 'Resume'}</Button>
          <Button className="flex-1" onClick={actions.triggerAlert}>Trigger alert</Button>
        </div>
        <Slider label="Event speed" display={`${settings.speed.toFixed(2)}×`} min="0.25" max="4" step="0.25" value={settings.speed} onChange={(v) => actions.setSetting('speed', v)} />

        <Label>Flows</Label>
        <FlowToggles />

        <Label>Ring spin (Rings layout)</Label>
        <input
          type="range" min="0" max="1" step="0.01" aria-label="Ring spin"
          value={settings.spin}
          onChange={(e) => actions.setSetting('spin', Number(e.target.value))}
          className="h-3.5 w-full accent-accent"
        />
        <label className="mt-2.5 flex cursor-pointer items-center gap-1.75 text-[14px] text-soft">
          <input type="checkbox" className="accent-accent" checked={settings.names} onChange={(e) => actions.setSetting('names', e.target.checked)} />
          Item names
        </label>

        <Slider label="Link springs" display={settings.link.toFixed(2)} min="0.02" max="1" step="0.01" value={settings.link} onChange={(v) => actions.setSetting('link', v)} />
        <Slider label="Circle / Hex size" display={settings.size.toFixed(2)} min="0.04" max="0.3" step="0.01" value={settings.size} onChange={(v) => actions.setSetting('size', v)} />

        <div className="mt-3 flex gap-1.5">
          <Button className="flex-1" onClick={() => actions.setAllCollapsed(false)}>Expand all</Button>
          <Button className="flex-1" onClick={() => actions.setAllCollapsed(true)}>Collapse all</Button>
        </div>
        <Button className="mt-1.5 w-full" onClick={actions.resetSizes}>Reset panel sizes</Button>
        <Button className="mt-1.5 w-full border-accent! text-accent" onClick={actions.bake}>Bake settings</Button>
        </Box>
      </ResizablePanel>
    </>
  )
}
