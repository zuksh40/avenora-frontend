import { useLayoutEffect, useRef } from 'react'
import { useBrainState } from '../hooks/useBrain.js'
import AgentCard from './AgentCard.jsx'

export default function Tooltip() {
  const tooltip = useBrainState((s) => s.tooltip)
  const ref = useRef(null)

  // keep it inside the window once its size is known (the card can grow while open)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    el.style.left = `${Math.max(8, Math.min(window.innerWidth - el.offsetWidth - 8, tooltip.x + 18))}px`
    el.style.top = `${Math.max(8, Math.min(window.innerHeight - el.offsetHeight - 8, tooltip.y + 18))}px`
  })

  if (!tooltip) return null
  return (
    <div ref={ref} role="tooltip" className="pointer-events-none fixed z-8 rounded-[10px] border border-line bg-field/95 text-[14.5px] shadow-xl shadow-black/50 backdrop-blur-md">
      {tooltip.agentId ? (
        <AgentCard id={tooltip.agentId} />
      ) : (
        <div className="max-w-67.5 px-2.5 py-1.75">
          <div className="font-semibold">{tooltip.name}</div>
          <div className="mt-0.5 text-[13px] text-mute">{tooltip.detail}</div>
        </div>
      )}
    </div>
  )
}
