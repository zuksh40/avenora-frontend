import { useBrain, useBrainState } from '../../hooks/useBrain.js'
import AgentIcon from '../ui/AgentIcon.jsx'
import { shortName } from '../drawer/shortName.js'
import Empty from './Empty.jsx'

const SEVERITY = {
  high: { rank: 0, label: 'HIGH', className: 'bg-red-500 text-white' },
  medium: { rank: 1, label: 'MEDIUM', className: 'bg-amber-500 text-[#0b0c12]' },
  low: { rank: 2, label: 'LOW', className: 'bg-yellow-200 text-[#0b0c12]' },
}

export default function AlertList() {
  const { actions, graph } = useBrain()
  const alerts = useBrainState((s) => s.alerts)
  if (!alerts.length) return <Empty>No open Guardian alerts.</Empty>

  const sorted = [...alerts].sort((a, b) => SEVERITY[a.severity].rank - SEVERITY[b.severity].rank)

  return (
    <ul className="flex flex-col gap-2">
      {sorted.map((alert) => {
        const group = graph.byId[alert.agentId]
        const severity = SEVERITY[alert.severity]
        return (
          <li key={alert.id} className="overflow-hidden rounded-lg border border-line bg-card">
            <button type="button" onClick={() => actions.enterFocus(alert.agentId)} className="block w-full cursor-pointer p-2.5 text-left hover:bg-hover">
              <span className="flex items-center gap-2">
                <span className={`rounded px-1.5 text-[11px] leading-5 font-semibold tracking-[0.08em] ${severity.className}`}>{severity.label}</span>
                {alert.times > 1 && <span className="text-[12px] text-mute">×{alert.times}</span>}
                <time className="ml-auto text-[12px] text-dim tabular-nums">{alert.time}</time>
              </span>
              <span className="mt-1.5 block leading-snug">{alert.text}</span>
              <span className="mt-1.5 flex items-center gap-1.5 text-[12px]" style={{ color: group.color }}>
                <AgentIcon id={alert.agentId} size={14} />
                {shortName(group)} · open agent →
              </span>
            </button>
            <button type="button" onClick={() => actions.dismissAlert(alert.id)} className="w-full cursor-pointer border-t border-line py-1.5 text-[13px] text-soft hover:bg-hover hover:text-white">
              Mark as handled
            </button>
          </li>
        )
      })}
    </ul>
  )
}
