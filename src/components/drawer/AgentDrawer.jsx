import { useBrain, useBrainState } from '../../hooks/useBrain.js'
import Box from '../ui/Box.jsx'
import ResizablePanel from '../ui/ResizablePanel.jsx'
import AgentDetails from './AgentDetails.jsx'
import { shortName } from './shortName.js'
import SystemDetails from './SystemDetails.jsx'

export default function AgentDrawer() {
  const { actions, graph } = useBrain()
  const focusId = useBrainState((s) => s.focusId)
  const tall = useBrainState((s) => s.panels.drawer.height !== null)
  if (!focusId) return null

  const group = graph.byId[focusId]
  const isAgent = group.kind === 'agent'
  const Details = isAgent ? AgentDetails : SystemDetails

  return (
    // full height until the user picks one
    <ResizablePanel
      id="drawer"
      corner="bottom-right"
      label="Resize Details"
      className={`fixed top-21 left-4 z-5 max-h-[calc(100dvh-128px)] max-md:right-3 max-md:bottom-24 max-md:left-3 ${tall ? '' : 'bottom-11'}`}
    >
    {/* keyed by group so scroll position and the file filter reset when jumping between nodes */}
    <Box key={focusId} as="aside" className="min-h-0 flex-1 overflow-y-auto pb-5 text-[14.5px] [scrollbar-color:#262a3a_transparent] [scrollbar-width:thin]">
      <div className="sticky top-0 z-2 flex items-center gap-2.5 border-b border-line bg-card/95 px-3.5 py-2.5 text-[12.5px] tracking-[0.12em] text-mute uppercase">
        <button
          type="button"
          onClick={actions.exitFocus}
          className="cursor-pointer rounded-[5px] border border-line bg-field px-2.25 py-1 font-semibold tracking-[0.1em] text-ink hover:border-accent hover:text-accent"
        >
          ← BACK
        </button>
        <span>{isAgent ? 'Agent' : 'System'} · {shortName(group)}</span>
      </div>
      <div className="px-4 pt-3">
        <Details group={group} />
      </div>
    </Box>
    </ResizablePanel>
  )
}
