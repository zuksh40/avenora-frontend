import { useBrain } from '../hooks/useBrain.js'

export default function Footer() {
  const { stats } = useBrain()
  const Value = ({ children }) => <b className="font-medium text-body">{children}</b>

  return (
    <footer className="pointer-events-none fixed bottom-3 left-5.5 text-[13px] tracking-[0.04em] text-mute">
      <Value>{stats.agents}</Value> agents · <Value>{stats.memory.toLocaleString()}</Value> memory items ·{' '}
      <Value>{stats.flows}</Value> flows · simulated demo data
    </footer>
  )
}
