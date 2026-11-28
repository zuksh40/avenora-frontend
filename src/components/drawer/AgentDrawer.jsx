import { useBrain, useBrainState } from '../../hooks/useBrain.js'
import Box from '../ui/Box.jsx'
import AgentDetails from './AgentDetails.jsx'
import { shortName } from './shortName.js'
import SystemDetails from './SystemDetails.jsx'

export default function AgentDrawer() {
  const { actions, graph } = useBrain()
  const focusId = useBrainState((s) => s.focusId)
  if (!focusId) return null

  const group = graph.byId[focusId]
  const isAgent = group.kind === 'agent'
  const Details = isAgent ? AgentDetails : SystemDetails

  return (
    // keyed by group so scroll position and the file filter reset when jumping between nodes
    <Box key={focusId} as="aside" className="fixed top-21 bottom-11 max-md:bottom-24 left-4 z-5 w-105 overflow-y-auto pb-3.5 text-[14.5px] [scrollbar-color:#262a3a_transparent] [scrollbar-width:thin] max-md:right-3 max-md:left-3 max-md:w-auto">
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
  )
}
