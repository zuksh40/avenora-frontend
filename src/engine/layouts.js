import { FLOWS } from '../data/flows.js'
import { layoutBrain } from './brainLayout.js'

const TAU = Math.PI * 2
const GOLDEN_ANGLE = 2.39996
export const HEX_SIZE = 4.2
const SUN_SPACING = 4.7

function hexSpiral(n) {
  const dirs = [[1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]]
  const points = [[0, 0]]
  let k = 1
  while (points.length < n) {
    let q = -k
    let r = k
    for (let i = 0; i < 6 && points.length < n; i++) {
      for (let j = 0; j < k && points.length < n; j++) {
        points.push([q, r])
        q += dirs[i][0]
        r += dirs[i][1]
      }
    }
    k++
  }
  return points
}

const groupRadius = (shape, n) =>
  shape === 'hex' ? HEX_SIZE * Math.sqrt((n * 2.598) / Math.PI) * 1.06 + 10 : SUN_SPACING * Math.sqrt(n) + 10

function sunflower(members, cx, cy, spacing, start) {
  members.forEach((m, j) => {
    const radius = spacing * Math.sqrt(j + start)
    const theta = (j + 2) * GOLDEN_ANGLE
    m.bx = cx + radius * Math.cos(theta)
    m.by = cy + radius * Math.sin(theta)
  })
}

/* Groups placed around one big circle, members packed as a sunflower or hex tile. */
export function layoutCircle(graph, shape) {
  const { groups } = graph
  const radii = groups.map((g) => groupRadius(shape, g.members.length))
  const gap = 40
  const total = radii.reduce((sum, r) => sum + 2 * r + gap, 0)
  const ringRadius = Math.max(270, total / TAU)
  let cumulative = 0

  groups.forEach((g, i) => {
    const angle = -Math.PI / 2 + (cumulative + radii[i] + gap / 2) / ringRadius
    cumulative += 2 * radii[i] + gap
    g.cx = Math.cos(angle) * ringRadius
    g.cy = Math.sin(angle) * ringRadius
    g.hub.bx = g.cx
    g.hub.by = g.cy

    if (shape === 'hex') {
      const points = hexSpiral(g.members.length + 2)
      g.members.forEach((m, j) => {
        const [q, r] = points[j + 2]
        m.bx = g.cx + HEX_SIZE * (Math.sqrt(3) * q + (Math.sqrt(3) / 2) * r)
        m.by = g.cy + HEX_SIZE * 1.5 * r
      })
    } else {
      sunflower(g.members, g.cx, g.cy, SUN_SPACING, 2.5)
    }
  })
}

/* Conductor in the middle, agents around it, support systems on the outer orbit. */
function layoutHub(graph) {
  const { byId, center } = graph
  const inner = 270
  const outer = 450

  const place = (g, cx, cy, spacing) => {
    g.cx = cx
    g.cy = cy
    g.hub.bx = cx
    g.hub.by = cy
    sunflower(g.members, cx, cy, spacing, spacing > 10 ? 0.6 : 2.5)
  }
  const orbit = (angles, radius, spacing) => {
    Object.entries(angles).forEach(([id, degrees]) => {
      const a = (degrees * Math.PI) / 180
      place(byId[id], Math.cos(a) * radius, Math.sin(a) * radius, spacing)
    })
  }

  place(byId.conductor, 0, 0, 3.7)
  orbit({ headai: -90, marketing: -45, sales: 0, inventory: 45, ops: 90, finance: 135, cx: 180, guardian: -135 }, inner, 3.7)
  orbit({ sources: -152, tools: -28, humans: 30, lifecycle: 150, data: 90 }, outer, 17)
  center.bx = 0
  center.by = -(inner + 108)
}

function layoutRings(graph) {
  const { byId, agentGroups } = graph
  const innerRadius = 128
  const tileSpacing = 6
  const ringSpacing = 6
  const groupGap = 0.05
  const totalMembers = agentGroups.reduce((sum, g) => sum + g.members.length, 0)
  let angle = -Math.PI / 2
  let maxRadius = innerRadius

  agentGroups.forEach((g) => {
    const share = (g.members.length / totalMembers) * TAU
    const start = angle + groupGap / 2
    const width = share - groupGap
    let index = 0
    let ring = 0
    while (index < g.members.length) {
      const radius = innerRadius + ring * ringSpacing
      const capacity = Math.max(1, Math.floor((width * radius) / tileSpacing))
      const take = Math.min(capacity, g.members.length - index)
      const step = width / capacity
      const first = start + (width - take * step) / 2
      for (let j = 0; j < take; j++) {
        const m = g.members[index + j]
        const a = first + (j + 0.5) * step
        m.bx = Math.cos(a) * radius
        m.by = Math.sin(a) * radius
      }
      index += take
      maxRadius = Math.max(maxRadius, radius)
      ring++
    }
    const middle = start + width / 2
    g.hub.bx = Math.cos(middle) * (innerRadius - 11)
    g.hub.by = Math.sin(middle) * (innerRadius - 11)
    angle += share
  })

  // Data layer disc around the Managing Director
  const { data, lifecycle, humans, sources, tools } = byId
  data.members.forEach((m, j) => {
    const radius = 22 + 7 * Math.sqrt(j)
    const theta = j * GOLDEN_ANGLE + 0.4
    m.bx = Math.cos(theta) * radius
    m.by = Math.sin(theta) * radius
  })
  data.hub.bx = 0
  data.hub.by = -(22 + 7 * Math.sqrt(data.members.length) + 16)

  // Outer rings
  const r1 = maxRadius + 46
  const r2 = r1 + 42
  const r3 = r2 + 44
  const placeOnRing = (g, radius, total, offset) => {
    g.members.forEach((m, j) => {
      const a = -Math.PI / 2 + ((offset + j + 0.5) / total) * TAU
      m.bx = Math.cos(a) * radius
      m.by = Math.sin(a) * radius
    })
  }
  placeOnRing(lifecycle, r1, lifecycle.members.length, 0)
  lifecycle.hub.bx = 0
  lifecycle.hub.by = -(r1 + 17)
  placeOnRing(humans, r2, humans.members.length, 0)
  humans.hub.bx = 0
  humans.hub.by = -(r2 + 17)

  const total = sources.members.length + tools.members.length
  placeOnRing(sources, r3, total, 0)
  placeOnRing(tools, r3, total, sources.members.length)
  const placeHub = (g, offset) => {
    const a = -Math.PI / 2 + ((offset + g.members.length / 2) / total) * TAU
    g.hub.bx = Math.cos(a) * (r3 + 19)
    g.hub.by = Math.sin(a) * (r3 + 19)
  }
  placeHub(sources, 0)
  placeHub(tools, sources.members.length)

  graph.ringInfo = {
    memoryRadius: maxRadius + 8,
    rings: [
      { r: r1, color: 'rgba(240,171,252,0.38)' },
      { r: r2, color: 'rgba(251,146,60,0.36)' },
      { r: r3, color: 'rgba(125,160,230,0.38)' },
    ],
  }
}

function neighborsOf(id) {
  const found = new Set()
  FLOWS.forEach(({ a, b }) => {
    if (a === id && b !== id) found.add(b)
    else if (b === id && a !== id) found.add(a)
  })
  return [...found]
}

/* One group opened in detail, with its neighbours on an arc above it. */
function layoutFocus(graph, focusGroup) {
  const { nodes, byId, center } = graph
  nodes.forEach((n) => {
    n.bx = 0
    n.by = 0
  })
  const neighbors = neighborsOf(focusGroup.id)
  focusGroup.hub.bx = 0
  focusGroup.hub.by = -20

  const count = neighbors.length
  const arcRadius = Math.max(250, count * 32)
  neighbors.forEach((id, i) => {
    const a = ((count === 1 ? -90 : -165 + (150 * i) / (count - 1)) * Math.PI) / 180
    const x = Math.cos(a) * arcRadius
    const y = -20 + Math.sin(a) * arcRadius
    const targets = id === 'center' ? [center] : [byId[id].hub, ...byId[id].members]
    targets.forEach((n) => {
      n.bx = x
      n.by = y
    })
  })

  if (focusGroup.folders) {
    const columns = focusGroup.folders.length
    focusGroup.folders.forEach((folder, ci) => {
      const x = (ci - (columns - 1) / 2) * 210
      folder.bx = x
      folder.by = 95
      const items = focusGroup.members.filter((m) => m.type === 'file' && m.folder === folder)
      if (items[0]?.kind === 'rec') {
        const cloudRadius = 4.2 * Math.sqrt(items.length) + 4
        items.forEach((m, j) => {
          const radius = 4.2 * Math.sqrt(j + 1)
          const theta = j * GOLDEN_ANGLE
          m.bx = x + radius * Math.cos(theta)
          m.by = 145 + cloudRadius + radius * Math.sin(theta)
        })
      } else {
        items.forEach((m, j) => {
          m.bx = x - 72
          m.by = 131 + j * 24
        })
      }
    })
  } else {
    const columns = Math.min(6, focusGroup.members.length)
    focusGroup.members.forEach((m, j) => {
      m.bx = ((j % columns) - (columns - 1) / 2) * 84
      m.by = 110 + Math.floor(j / columns) * 70
    })
  }
  return new Set([focusGroup.id, ...neighbors])
}

/* Writes the target positions (bx, by). For 'focus' it returns the set of ids to show. */
export function applyLayout(graph, name, focusGroup) {
  graph.center.bx = 0
  graph.center.by = 0
  if (name === 'circle' || name === 'hex') layoutCircle(graph, name)
  else if (name === 'rings') layoutRings(graph)
  else if (name === 'brain') layoutBrain(graph)
  else if (name === 'hub') layoutHub(graph)
  else if (name === 'focus') return layoutFocus(graph, focusGroup)
  return new Set()
}

/* Bounding box of the target positions, used to fit the view. */
export function measureExtent(nodes, name, filter) {
  if (name === 'force') return { x: 520, y: 520, cx: 0, cy: 0 }
  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity
  for (const n of nodes) {
    if (!filter(n)) continue
    minX = Math.min(minX, n.bx)
    maxX = Math.max(maxX, n.bx)
    minY = Math.min(minY, n.by)
    maxY = Math.max(maxY, n.by)
  }
  const pad = name === 'focus' ? 60 : name === 'brain' ? 48 : 72
  return { x: (maxX - minX) / 2 + pad, y: (maxY - minY) / 2 + pad, cx: (minX + maxX) / 2, cy: (minY + maxY) / 2 }
}
