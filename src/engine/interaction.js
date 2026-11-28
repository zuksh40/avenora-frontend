/* Pan, pinch, wheel zoom, hover and click on the canvas. */
export function bindPointer(canvas, handlers) {
  const pointers = new Map()
  let dragged = 0
  let pinch = null
  const controller = new AbortController()
  const on = (type, listener, options) => canvas.addEventListener(type, listener, { ...options, signal: controller.signal })

  const distance = () => {
    const [a, b] = [...pointers.values()]
    return Math.hypot(a.x - b.x, a.y - b.y)
  }

  on('pointerdown', (e) => {
    canvas.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
    dragged = 0
    if (pointers.size === 2) pinch = { distance: distance(), k: handlers.getZoom() }
  })

  on('pointermove', (e) => {
    const p = pointers.get(e.pointerId)
    if (!p) {
      // the hand shows only over something a click would open
      canvas.toggleAttribute('data-pointer', Boolean(handlers.hover(e.clientX, e.clientY)))
      return
    }
    const dx = e.clientX - p.x
    const dy = e.clientY - p.y
    p.x = e.clientX
    p.y = e.clientY
    if (pointers.size === 1) {
      dragged += Math.abs(dx) + Math.abs(dy)
      if (dragged > 3) {
        canvas.dataset.dragging = 'true' // only once it really moves, so a click keeps its cursor
        handlers.pan(dx, dy)
      }
    } else if (pointers.size === 2 && pinch) {
      const [a, b] = [...pointers.values()]
      const factor = (pinch.k * distance()) / pinch.distance / handlers.getZoom()
      handlers.zoom((a.x + b.x) / 2, (a.y + b.y) / 2, factor)
    }
  })

  const release = (e) => {
    if (e.type === 'pointerup' && pointers.has(e.pointerId) && pointers.size === 1 && dragged <= 4) {
      handlers.click(e.clientX, e.clientY)
    }
    pointers.delete(e.pointerId)
    if (pointers.size < 2) pinch = null
    if (!pointers.size) delete canvas.dataset.dragging
  }
  on('pointerup', release)
  on('pointercancel', release)
  on('pointerleave', () => {
    canvas.removeAttribute('data-pointer')
    handlers.leave()
  })
  on('wheel', (e) => {
    e.preventDefault()
    handlers.zoom(e.clientX, e.clientY, Math.exp(-e.deltaY * 0.0015))
  }, { passive: false })
  on('dblclick', () => handlers.fit())

  return () => controller.abort()
}
