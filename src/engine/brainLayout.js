/* The default view: every agent's memory woven into one dense "brain",
   with the agents themselves sitting on a ring around it. */
import { createRandom } from './random.js'

export const BRAIN = { ringRadius: 300, coreRadius: 232 }

/* Degrees, clockwise from 3 o'clock. The conductor is the core, so it isn't on the ring. */
const RING_ANGLES = { headai: -90, marketing: -45, sales: 0, inventory: 45, ops: 90, finance: 135, cx: 180, guardian: -135 }

/* Support systems sit in two columns beside the ring. */
const SATELLITES = {
  sources: [-530, -190],
  lifecycle: [-530, 10],
  data: [-530, 180],
  tools: [530, -150],
  humans: [530, 130],
}

const radians = (degrees) => (degrees * Math.PI) / 180

/* A slightly wavy outline so the cloud looks organic instead of a perfect disc. */
const edgeRadius = (angle) => BRAIN.coreRadius * (1 + 0.05 * Math.sin(3 * angle + 1) + 0.035 * Math.sin(7 * angle))

function polar(node, angle, radius) {
  node.bx = Math.cos(angle) * radius
  node.by = Math.sin(angle) * radius
}

/* Each node is wired to its two nearest neighbours, plus some long random strands. */
function buildMesh(nodes, random) {
  const edges = []
  nodes.forEach((a, i) => {
    let first = null
    let second = null
    let firstDistance = Infinity
    let secondDistance = Infinity
    nodes.forEach((b, j) => {
      if (i === j) return
      const d = (a.bx - b.bx) ** 2 + (a.by - b.by) ** 2
      if (d < firstDistance) {
        second = first
        secondDistance = firstDistance
        first = b
        firstDistance = d
      } else if (d < secondDistance) {
        second = b
        secondDistance = d
      }
    })
    if (first) edges.push([a, first])
    if (second) edges.push([a, second])
  })
  for (let i = 0; i < 520; i++) edges.push([random.pick(nodes), random.pick(nodes)])
  return edges
}

export function layoutBrain(graph) {
  const { byId, agentGroups, center } = graph
  const random = createRandom(7) // fixed seed: the brain has the same shape every time
  const interior = []
  const spokes = []

  agentGroups.forEach((group) => {
    const isCore = group.id === 'conductor'
    const angle = isCore ? 0 : radians(RING_ANGLES[group.id])

    if (isCore) {
      group.hub.bx = 0
      group.hub.by = 0
    } else {
      polar(group.hub, angle, BRAIN.ringRadius)
    }

    group.members.forEach((m) => {
      if (m.type === 'folder') return
      // the core fills the middle; other agents fan out in overlapping wedges
      const a = isCore ? random.next() * Math.PI * 2 : angle + (random.next() + random.next() - 1) * 0.62
      const reach = isCore ? 24 + Math.sqrt(random.next()) * 105 : 45 + Math.pow(random.next(), 0.65) * (edgeRadius(a) - 45)
      polar(m, a, reach)
      interior.push(m)
    })

    group.folders.forEach((folder, i) => {
      const a = isCore ? radians(i * 90 + 25) : angle + radians((i - 1.5) * 11)
      const reach = isCore ? 62 : [150, 108, 182, 126][i]
      polar(folder, a, reach)
      interior.push(folder)
      if (i === 0 || i === 3) spokes.push({ group, node: folder })
    })
  })

  Object.entries(SATELLITES).forEach(([id, [x, y]]) => {
    const group = byId[id]
    group.hub.bx = x
    group.hub.by = y
    group.members.forEach((m, j) => {
      const radius = 17 * Math.sqrt(j + 1.2)
      const theta = (j + 2) * 2.39996
      m.bx = x + radius * Math.cos(theta)
      m.by = y + radius * Math.sin(theta)
    })
  })

  center.bx = 0
  center.by = -(BRAIN.ringRadius + 88)
  graph.brain = { edges: buildMesh(interior, random), spokes }
}
