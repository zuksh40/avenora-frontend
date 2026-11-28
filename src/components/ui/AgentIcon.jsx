import { AGENT_ICONS } from '../../data/icons.js'

export default function AgentIcon({ id, size = 18, className = '', style }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`flex-none ${className}`} style={style}>
      <path d={AGENT_ICONS[id]} />
    </svg>
  )
}
