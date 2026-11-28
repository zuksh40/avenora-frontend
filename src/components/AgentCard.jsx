import { useState } from 'react'
import CONFIG from '../config/inbox-widgets.json'
import { useBrain, useBrainState } from '../hooks/useBrain.js'
import AgentIcon from './ui/AgentIcon.jsx'
import Button from './ui/Button.jsx'

const PREVIEW = 2 // rows shown per list before "+N more"

const Stat = ({ value, label, tone = '' }) => (
  <div className="flex-1 rounded-md border border-line bg-card px-2 py-1">
    <b className={`block text-[17px] font-semibold tabular-nums ${tone}`}>{value}</b>
    <small className="text-[11px] tracking-[0.08em] text-mute uppercase">{label}</small>
  </div>
)

/* Approve and Reject only show once the request is opened, so a hover card can't be answered by accident. */
function ApprovalRow({ item, open, onToggle }) {
  const { actions } = useBrain()

  return (
    <li className="rounded-md border border-line bg-card">
      <button type="button" aria-expanded={open} onClick={onToggle} className="block w-full cursor-pointer px-2 py-1.5 text-left text-[13px] leading-snug hover:bg-hover">
        {item.title}
        <small className="block text-[11px] text-mute">
          {item.time} · <span className="text-accent">{open ? 'Hide' : 'Review'}</span>
        </small>
      </button>
      {open && (
        <div className="border-t border-line px-2 py-1.5 text-[12px] leading-normal text-body">
          <p><b className="text-mute">Why: </b>{item.why}</p>
          <p className="mt-1"><b className="text-mute">Impact: </b>{item.impact}</p>
          <div className="mt-2 flex gap-1.5">
            <Button className="flex-1 border-live/50! text-live hover:bg-live/10" onClick={() => actions.resolveApproval(item.id, true)}>Approve</Button>
            <Button className="flex-1 border-red-400/50! text-red-400 hover:bg-red-400/10" onClick={() => actions.resolveApproval(item.id, false)}>Reject</Button>
          </div>
        </div>
      )}
    </li>
  )
}

function AlertRow({ alert }) {
  const { actions } = useBrain()
  const severity = CONFIG.severity[alert.severity]

  return (
    <li className="rounded-md border border-line bg-card px-2 py-1.5">
      <p className="text-[13px] leading-snug">{alert.text}</p>
      <div className="mt-1 flex items-center gap-2 text-[11px]">
        <span className={`rounded px-1.5 leading-4.5 font-semibold tracking-[0.08em] ${severity.className}`}>{severity.label}</span>
        {alert.times > 1 && <span className="text-mute">×{alert.times}</span>}
        <button type="button" onClick={() => actions.dismissAlert(alert.id)} className="ml-auto cursor-pointer text-[12px] text-soft underline-offset-2 hover:text-white hover:underline">
          Mark as handled
        </button>
      </div>
    </li>
  )
}

/* A titled list that shows the first few rows and expands to the rest. */
function Shortlist({ title, tone, items, render }) {
  const [all, setAll] = useState(false)
  if (!items.length) return null

  return (
    <section className="mt-2.5 border-t border-line pt-2">
      <h3 className={`mb-1 text-[11px] font-semibold tracking-[0.12em] uppercase ${tone}`}>{title}</h3>
      <ul className="flex flex-col gap-1.5">{(all ? items : items.slice(0, PREVIEW)).map(render)}</ul>
      {items.length > PREVIEW && (
        <button type="button" onClick={() => setAll(!all)} className="mt-1 cursor-pointer text-[12px] text-accent hover:underline">
          {all ? 'Show less' : `+${items.length - PREVIEW} more`}
        </button>
      )}
    </section>
  )
}

/* What an agent is doing and what it needs from a person, without opening it. */
export default function AgentCard({ id }) {
  const { actions, graph } = useBrain()
  const group = graph.byId[id]
  const events = useBrainState((s) => s.eventCounts[id])
  const running = useBrainState((s) => s.running)
  // filtered after reading: a selector must not build a new array each time
  const allApprovals = useBrainState((s) => s.approvals)
  const allAlerts = useBrainState((s) => s.alerts)
  const last = useBrainState((s) => s.lastActivity[id])
  const isOpen = useBrainState((s) => s.focusId === id)
  const [openId, setOpenId] = useState(null)

  const rank = (alert) => CONFIG.severity[alert.severity].rank
  const approvals = allApprovals.filter((a) => a.agentId === id)
  const alerts = allAlerts.filter((a) => a.agentId === id).sort((a, b) => rank(a) - rank(b))

  const [status, tone] = alerts.length
    ? ['Needs attention', 'text-red-400']
    : approvals.length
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
        <Stat value={approvals.length} label="Approvals" tone={approvals.length ? 'text-accent' : ''} />
        <Stat value={alerts.length} label="Alerts" tone={alerts.length ? 'text-red-400' : ''} />
      </div>

      <Shortlist
        title="Approvals"
        tone="text-accent"
        items={approvals}
        render={(item) => (
          <ApprovalRow key={item.id} item={item} open={openId === item.id} onToggle={() => setOpenId(openId === item.id ? null : item.id)} />
        )}
      />
      <Shortlist title="Alerts" tone="text-red-400" items={alerts} render={(alert) => <AlertRow key={alert.id} alert={alert} />} />

      <div className="mt-2.5 border-t border-line pt-2">
        <small className="text-[11px] tracking-[0.12em] text-mute uppercase">Last activity {last && `· ${last.time}`}</small>
        <p className="mt-0.5 line-clamp-2 text-[13px] text-body">{last ? last.text : 'No activity yet in this session.'}</p>
      </div>
      {!isOpen && <Button className="mt-2.5 w-full" onClick={() => actions.enterFocus(id)}>Open agent →</Button>}
    </div>
  )
}
