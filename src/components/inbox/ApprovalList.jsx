import { useState } from 'react'
import { useBrain, useBrainState } from '../../hooks/useBrain.js'
import AgentIcon from '../ui/AgentIcon.jsx'
import Button from '../ui/Button.jsx'
import { shortName } from '../drawer/shortName.js'
import Empty from './Empty.jsx'
import { spotlightProps } from './spotlightProps.js'

function ApprovalCard({ item }) {
  const { actions, graph } = useBrain()
  const [expanded, setExpanded] = useState(false)
  const group = graph.byId[item.agentId]

  return (
    <li {...spotlightProps(actions, item.agentId)} className="rounded-lg border border-line bg-card p-2.5">
      <div className="flex items-start gap-2">
        <AgentIcon id={item.agentId} className="mt-0.5" style={{ color: group.color }} />
        <div className="min-w-0 flex-1">
          <p className="leading-snug font-medium">{item.title}</p>
          <small className="text-[12px] text-mute">{shortName(group)} · {item.time}</small>
        </div>
      </div>

      {expanded && (
        <div className="mt-2 border-t border-line pt-2 text-[13px] leading-normal text-body">
          <p><b className="text-mute">Why: </b>{item.why}</p>
          <p className="mt-1"><b className="text-mute">Impact: </b>{item.impact}</p>
          <button type="button" onClick={() => actions.enterFocus(item.agentId)} className="mt-1.5 cursor-pointer text-accent hover:underline">
            Open {group.spec.full} →
          </button>
        </div>
      )}

      <div className="mt-2.5 flex gap-1.5">
        <Button className="flex-1 border-live/50! text-live hover:bg-live/10" onClick={() => actions.resolveApproval(item.id, true)}>Approve</Button>
        <Button className="flex-1 border-red-400/50! text-red-400 hover:bg-red-400/10" onClick={() => actions.resolveApproval(item.id, false)}>Reject</Button>
        <Button className="flex-1" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>{expanded ? 'Hide' : 'Details'}</Button>
      </div>
    </li>
  )
}

export default function ApprovalList({ emptyText }) {
  const approvals = useBrainState((s) => s.approvals)
  if (!approvals.length) return <Empty>{emptyText}</Empty>

  return (
    <ul className="flex flex-col gap-2">
      {approvals.map((item) => <ApprovalCard key={item.id} item={item} />)}
    </ul>
  )
}
