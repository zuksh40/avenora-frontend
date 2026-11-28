import { useBrain, useBrainState } from '../hooks/useBrain.js'
import AgentIcon from './ui/AgentIcon.jsx'

const Stat = ({ value, label, tone = '' }) => (
  <div className="flex-1 rounded-md border border-line bg-card px-2 py-1">
    <b className={`block text-[17px] font-semibold tabular-nums ${tone}`}>{value}</b>
    <small className="text-[11px] tracking-[0.08em] text-mute uppercase">{label}</small>
  </div>
)

/* Quick look at an agent while hovering it, without opening it. */
export default function AgentCard({ id }) {
  const { graph } = useBrain()
  const group = graph.byId[id]
  const events = useBrainState((s) => s.eventCounts[id])
  const running = useBrainState((s) => s.running)
  const approvals = useBrainState((s) => s.approvals.filter((a) => a.agentId === id).length)
  const alerts = useBrainState((s) => s.alerts.filter((a) => a.agentId === id).length)
  const last = useBrainState((s) => s.lastActivity[id])

  const [status, tone] = alerts
    ? ['Needs attention', 'text-red-400']
    : approvals
      ? ['Waiting for approval', 'text-accent']
      : running
        ? ['Online', 'text-live']
        : ['Paused', 'text-mute']

  return (
    <div className="w-80 p-3">
      <div className="flex items-center gap-2.5">
        <span className="grid size-10 flex-none place-items-center rounded-full border-2" style={{ borderColor: group.color, color: group.color }}>
          <AgentIcon id={id} size={20} />
        </span>
        <div className="min-w-0">
          <b className="block truncate text-[16px] font-semibold">{group.spec.full}</b>
          <span className={`text-[13px] ${tone}`}>● {status}</span>
        </div>
      </div>
      <div className="mt-2.5 flex gap-1.5">
        <Stat value={events.toLocaleString()} label="Events" />
        <Stat value={approvals} label="Approvals" tone={approvals ? 'text-accent' : ''} />
        <Stat value={alerts} label="Alerts" tone={alerts ? 'text-red-400' : ''} />
      </div>
      <div className="mt-2.5 border-t border-line pt-2">
        <small className="text-[11px] tracking-[0.12em] text-mute uppercase">Last activity {last && `· ${last.time}`}</small>
        <p className="mt-0.5 line-clamp-2 text-[13px] text-body">{last ? last.text : 'No activity yet in this session.'}</p>
      </div>
      <p className="mt-2 text-[12px] text-dim">Click to open</p>
    </div>
  )
}
