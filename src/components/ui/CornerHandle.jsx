import { useRef } from 'react'
import CONFIG from '../../config/panel-sizes.json'

/* Where the grip sits, and which way is "bigger" from there. */
const CORNERS = {
  'bottom-right': { x: 1, y: 1, place: 'right-0 bottom-0 cursor-nwse-resize', turn: '' },
  'bottom-left': { x: -1, y: 1, place: 'left-0 bottom-0 cursor-nesw-resize', turn: 'rotate-90' },
  'top-right': { x: 1, y: -1, place: 'right-0 top-0 cursor-nesw-resize', turn: '-rotate-90' },
}

const ARROWS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }

/* The grip you drag to resize a panel in both directions. Double click resets it.
   getSize returns { width, height } in screen pixels; onResize receives what changed. */
export default function CornerHandle({ corner, label, getSize, onResize, onReset }) {
  const drag = useRef(null)
  const { x, y, place, turn } = CORNERS[corner]

  // only a direction that actually moved is reported, so a sideways drag keeps the height automatic
  const resize = (start, dx, dy) => {
    const next = {}
    if (dx) next.width = start.width + dx * x
    if (dy) next.height = start.height + dy * y
    onResize(next)
  }

  const stop = () => {
    drag.current = null
  }

  const onKeyDown = (e) => {
    const arrow = ARROWS[e.key]
    if (!arrow) return
    e.preventDefault()
    e.stopPropagation() // the arrows also switch agents
    resize(getSize(), arrow[0] * CONFIG.keyboardStep, arrow[1] * CONFIG.keyboardStep)
  }

  return (
    <button
      type="button"
      aria-label={label}
      title={`${label} · double click to reset`}
      onPointerDown={(e) => {
        if (e.button !== 0) return
        e.preventDefault()
        e.currentTarget.setPointerCapture(e.pointerId)
        drag.current = { x: e.clientX, y: e.clientY, size: getSize() }
      }}
      onPointerMove={(e) => {
        const from = drag.current
        if (from) resize(from.size, e.clientX - from.x, e.clientY - from.y)
      }}
      onPointerUp={stop}
      onLostPointerCapture={stop}
      onDoubleClick={onReset}
      onKeyDown={onKeyDown}
      className={`pointer-events-auto absolute z-3 grid size-5 touch-none place-items-center text-white/50 outline-none select-none hover:text-accent focus-visible:text-accent active:text-accent max-md:hidden ${place}`}
    >
      <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true" className={turn}>
        <path d="M11 2L2 11M11 7L7 11" />
      </svg>
    </button>
  )
}
