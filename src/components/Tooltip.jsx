import { useLayoutEffect, useRef } from 'react'
import { useBrainState } from '../hooks/useBrain.js'

/* The small label that follows the pointer. Agents get AgentHoverCard instead. */
export default function Tooltip() {
  const tooltip = useBrainState((s) => s.tooltip)
  const ref = useRef(null)

  // keep it inside the window once its size is known
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    el.style.left = `${Math.max(8, Math.min(window.innerWidth - el.offsetWidth - 8, tooltip.x + 18))}px`
    el.style.top = `${Math.max(8, Math.min(window.innerHeight - el.offsetHeight - 8, tooltip.y + 18))}px`
  })

  if (!tooltip) return null
  return (
    <div ref={ref} role="tooltip" className="pointer-events-none fixed z-8 max-w-67.5 rounded-[10px] border border-line bg-field/95 px-2.5 py-1.75 text-[14.5px] shadow-xl shadow-black/50 backdrop-blur-md">
      <div className="font-semibold">{tooltip.name}</div>
      <div className="mt-0.5 text-[13px] text-mute">{tooltip.detail}</div>
    </div>
  )
}
