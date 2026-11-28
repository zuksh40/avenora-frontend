import { STAGES } from '../data/systems.js'
import { useBrain, useBrainState } from '../hooks/useBrain.js'
import Box from './ui/Box.jsx'

const CONTRACT = STAGES.indexOf('Contract')

function Tile({ label, value, tone = '', onClick }) {
  const Tag = onClick ? 'button' : 'div'
  return (
    <Box
      as={Tag}
      {...(onClick && { type: 'button', onClick })}
      className={`pointer-events-auto min-w-0 flex-1 px-3 py-1.5 text-left ${onClick ? 'cursor-pointer hover:border-white/30' : ''}`}
    >
      <b className={`block text-[21px] leading-7 font-semibold tabular-nums ${tone}`}>{value}</b>
      <small className="block text-[11px] leading-tight tracking-[0.06em] text-mute uppercase">{label}</small>
    </Box>
  )
}

/* The four numbers a manager checks first. */
export default function KpiBar() {
  const { actions } = useBrain()
  const leads = useBrainState((s) => s.stages[0])
  const contracts = useBrainState((s) => s.stages[CONTRACT])
  const approvals = useBrainState((s) => s.approvals.length)
  const alerts = useBrainState((s) => s.alerts.length)
  const panelOpen = useBrainState((s) => s.sidePanel !== null)

  return (
    <div className={`pointer-events-none fixed top-3 left-120 z-3 flex justify-center max-[1180px]:hidden ${panelOpen ? 'right-[calc(var(--menu-width)+24px)]' : 'right-32'}`}>
      <div className="flex w-full max-w-170 gap-2">
        <Tile label="Total leads" value={leads.toLocaleString()} />
        <Tile label="Lead → contract" value={`${((contracts / leads) * 100).toFixed(1)}%`} />
        <Tile label="Pending approvals" value={approvals} tone={approvals ? 'text-accent' : ''} onClick={() => actions.openWidget('approvals')} />
        <Tile label="Open alerts" value={alerts} tone={alerts ? 'text-red-400' : ''} onClick={() => actions.openWidget('alerts')} />
      </div>
    </div>
  )
}
