import { useLayoutEffect, useRef } from 'react'
import { useBrain, useBrainState } from '../hooks/useBrain.js'
import AgentCard from './AgentCard.jsx'

const GAP = 12
const EDGE = 8

/* Sits beside the hovered agent's icon and stays put, so the pointer can move into it. */
export default function AgentHoverCard() {
  const { actions } = useBrain()
  const card = useBrainState((s) => s.card)
  const ref = useRef(null)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const place = () => {
      const right = card.x + card.r + GAP
      const left = card.x - card.r - GAP - el.offsetWidth
      const x = right + el.offsetWidth + EDGE <= window.innerWidth ? right : left
      el.style.left = `${Math.max(EDGE, x)}px`
      el.style.top = `${Math.max(EDGE, Math.min(window.innerHeight - el.offsetHeight - EDGE, card.y - 60))}px`
    }
    place()
    // the card grows when a request is opened or a new one arrives
    const observer = new ResizeObserver(place)
    observer.observe(el)
    return () => observer.disconnect()
  }, [card])

  if (!card) return null
  return (
    <div
      ref={ref}
      role="dialog"
      aria-label="Agent summary"
      // not onPointerEnter: React fires that before the canvas gets pointerleave, which would restart the close timer
      onPointerOver={actions.keepCard}
      onPointerLeave={actions.releaseCard}
      className="fixed z-8 max-h-[calc(100dvh-16px)] overflow-y-auto rounded-[10px] border border-line bg-field/97 text-[14px] shadow-xl shadow-black/50 backdrop-blur-md [scrollbar-color:#262a3a_transparent] [scrollbar-width:thin]"
    >
      {/* keyed so opened rows don't carry over to the next agent */}
      <AgentCard key={card.agentId} id={card.agentId} />
    </div>
  )
}
