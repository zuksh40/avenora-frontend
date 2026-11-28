import { useBrain, useBrainState } from '../hooks/useBrain.js'
import { shortName } from './drawer/shortName.js'
import AgentIcon from './ui/AgentIcon.jsx'

const Arrow = ({ label, path, onClick }) => (
  <button
    type="button"
    aria-label={label}
    onClick={onClick}
    className="grid size-11 flex-none cursor-pointer place-items-center rounded-full text-ink hover:bg-white/10"
  >
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <path d={path} />
    </svg>
  </button>
)

/* ‹ Sales › — moves between agents while one is open. */
export default function AgentSwitcher() {
  const { actions, graph } = useBrain()
  const focusId = useBrainState((s) => s.focusId)
  const panelOpen = useBrainState((s) => s.sidePanel !== null)
  if (!focusId) return null

  const group = graph.byId[focusId]
  const position = graph.agentGroups.indexOf(group) + 1

  /* Centred in the free space between the drawer and the menu. */
  return (
    <nav
      aria-label="Switch agent"
      className={`pointer-events-none fixed bottom-7 left-[calc(var(--drawer-width)+32px)] z-6 flex justify-center max-md:right-0 max-md:left-0 ${panelOpen ? 'right-[calc(var(--menu-width)+24px)]' : 'right-0'}`}
    >
      <div className="pointer-events-auto flex w-96 max-w-[calc(100vw-24px)] items-center gap-2 rounded-full border border-white/35 bg-panel p-1.5 backdrop-blur-md">
        <Arrow label="Previous agent" path="M15 5l-7 7 7 7" onClick={() => actions.stepAgent(-1)} />
        <div className="min-w-0 flex-1 text-center" aria-live="polite">
          <b className="flex items-center justify-center gap-2 text-[17px] font-semibold tracking-[0.06em]" style={{ color: group.color }}>
            {position > 0 && <AgentIcon id={group.id} />}
            <span className="truncate">{shortName(group)}</span>
          </b>
          <small className="block text-[12px] tracking-[0.12em] text-mute">
            {position > 0 ? `${position} / ${graph.agentGroups.length}` : 'SYSTEM'}
          </small>
        </div>
        <Arrow label="Next agent" path="M9 5l7 7-7 7" onClick={() => actions.stepAgent(1)} />
      </div>
    </nav>
  )
}
