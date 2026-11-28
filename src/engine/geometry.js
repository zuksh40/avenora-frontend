/* Helpers shared by the renderer, hit-testing and the simulation.
   `scene` is the engine's mutable view state: { layout, focusGroup, focusSet, ... }. */
export const clamp = (v, min, max) => Math.min(max, Math.max(min, v))

export const hubOf = (graph, id) => (id === 'center' ? graph.center : graph.byId[id].hub)

/* In the hub layout, everything that isn't addressed to the conductor routes through it. */
export function legsFor(graph, layout, from, to) {
  const a = hubOf(graph, from)
  const b = hubOf(graph, to)
  const direct = [from, to].some((id) => id === 'conductor' || id === 'center')
  if ((layout === 'hub' || layout === 'brain') && !direct) {
    const via = graph.byId.conductor.hub
    return [[a, via], [via, b]]
  }
  return [[a, b]]
}

/* Control point of the curved edge between two hubs. */
export function controlPoint(a, b) {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const length = Math.sqrt(dx * dx + dy * dy) || 1
  const sign = (a.gid || a.group.id) < (b.gid || b.group.id) ? 1 : -1
  const offset = length * 0.1 * sign
  return {
    x: ((a.x + b.x) / 2) * 0.78 - (dy / length) * offset,
    y: ((a.y + b.y) / 2) * 0.78 + (dx / length) * offset,
  }
}

export const quadAt = (a, c, b, t) => {
  const m = 1 - t
  return { x: m * m * a.x + 2 * m * t * c.x + t * t * b.x, y: m * m * a.y + 2 * m * t * c.y + t * t * b.y }
}

export const isCollapsed = (scene, group) => group.collapsed || (scene.layout === 'focus' && group !== scene.focusGroup)

export function isVisible(scene, node) {
  if (scene.layout === 'focus') {
    if (node.type === 'center') return scene.focusSet.has('center')
    if (node.type === 'hub') return scene.focusSet.has(node.group.id)
    return node.group === scene.focusGroup
  }
  return node.type === 'center' || node.type === 'hub' || !node.group.collapsed
}

export function hubRadius(scene, group) {
  if (isCollapsed(scene, group)) return 14 + Math.sqrt(group.count) * 0.75
  if (scene.layout === 'focus' && group === scene.focusGroup) return 19
  if (scene.layout === 'hub' && group.id === 'conductor') return 17
  if (scene.layout === 'brain' && group.kind === 'agent') return group.id === 'conductor' ? 20 : 30
  return group.kind === 'agent' ? 11 : 7
}

export function hitTest(graph, scene, view, sizeScale, sx, sy) {
  const { k } = view
  const wx = (sx - view.x) / k
  const wy = (sy - view.y) / k
  let best = null
  let bestDistance = Infinity

  for (const n of graph.nodes) {
    if (!isVisible(scene, n)) continue
    let radius
    if (n.type === 'hub') radius = hubRadius(scene, n.group) + 2
    else if (n.type === 'center') radius = n.r
    else if (n.type === 'folder') radius = n.r * sizeScale
    else if (n.type === 'file') radius = Math.max(n.r * sizeScale * 1.4, 3)
    else radius = n.r * 1.4 * clamp(sizeScale, 0.7, 1.6)

    const d = Math.hypot(n.x - wx, n.y - wy)
    if (scene.layout === 'focus' && n.type !== 'hub') radius = Math.min(radius, 22 / k)

    if (d < Math.max(radius, 4 / k) && d - radius < bestDistance) {
      bestDistance = d - radius
      best = n
    }
  }
  return best
}
