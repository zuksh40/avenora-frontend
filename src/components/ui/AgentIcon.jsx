import { agentIcon } from '../../config/icons.js'

export default function AgentIcon({ id, size = 18, className = '', style }) {
  const Icon = agentIcon(id)
  return <Icon size={size} aria-hidden="true" className={`flex-none ${className}`} style={style} />
}
