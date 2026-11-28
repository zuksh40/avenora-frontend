import { hsl } from 'd3-color'
import { AGENTS } from '../data/agents.js'
import { GROUP_ORDER, SYSTEMS } from '../data/systems.js'

const SECTIONS = [
  { title: 'Key Functions', kind: 'fn', field: 'fns' },
  { title: 'Inputs', kind: 'in', field: 'ins' },
  { title: 'Outputs', kind: 'out', field: 'outs' },
  { title: 'Records', kind: 'rec', field: null },
]

const NODE_TYPES = ['file', 'source', 'tool', 'store', 'human', 'stage', 'folder', 'hub', 'center']
const AUX_RADIUS = { human: 5.5, stage: 6.5 }

function tint(color, i) {
  const c = hsl(color)
  c.h += (i - 1.5) * 14
  c.l = Math.min(0.8, Math.max(0.5, c.l + (i % 2 ? 0.05 : -0.05)))
  return c.formatHex()
}

const blank = () => ({ x: 0, y: 0, bx: 0, by: 0 })

export function buildGraph(random) {
  const nodes = []
  const links = []
  const groups = []
  const byId = {}

  const center = { ...blank(), type: 'center', name: 'MANAGING DIRECTOR', sub: 'Human · Strategic · Final authority', r: 14, gid: 'center' }
  nodes.push(center)

  function addGroup(spec, kind, color, name) {
    const hub = { ...blank(), type: 'hub', name, r: kind === 'agent' ? 11 : 7 }
    const group = { id: spec.id, name, color, kind, hub, spec, members: [], collapsed: false, count: 0, events: 0 }
    hub.group = group
    nodes.push(hub)
    byId[group.id] = group
    groups.push(group)
    links.push({ source: hub, target: center, kind: 'hub', dist: 230, str: 0.05 })
    return group
  }

  function addAgent(agent) {
    const group = addGroup(agent, 'agent', agent.color, `${agent.n} · ${agent.name}`)
    group.folders = []
    SECTIONS.forEach((section, si) => {
      const items = section.field ? agent[section.field] : Array.from({ length: agent.records }, () => agent.rec(random))
      const count = items.length + 1
      const fcol = tint(agent.color, si)
      const folder = { ...blank(), type: 'folder', gid: agent.id, group, name: section.title, count, r: 5 + Math.sqrt(count) * 0.6, dcol: agent.color, fcol }
      nodes.push(folder)
      group.members.push(folder)
      group.folders.push(folder)
      links.push({ source: folder, target: group.hub, kind: 'folderhub', dist: 34 + si * 8 + random.next() * 10, str: 0.24 })

      items.forEach((name) => {
        const r = section.kind === 'rec' ? 1.2 + Math.pow(random.next(), 3) * 1.9 : 3.3
        const node = { ...blank(), type: 'file', kind: section.kind, gid: agent.id, group, folder, name, r, dcol: agent.color, fcol }
        nodes.push(node)
        group.members.push(node)
        links.push({ source: node, target: folder, kind: 'file', dist: (section.kind === 'rec' ? 8 : 15) + r * 3 + random.next() * 6, str: 0.38 })
      })
    })
    group.count = group.members.length
    group.events = random.int(900, 2600)
  }

  function addSystem(system) {
    const group = addGroup(system, 'aux', system.color, system.name)
    system.items.forEach(([name, glyph], idx) => {
      const node = { ...blank(), type: system.type, gid: system.id, group, name, glyph, idx, r: AUX_RADIUS[system.type] ?? 9, dcol: system.color, fcol: system.color }
      nodes.push(node)
      group.members.push(node)
      links.push({ source: node, target: group.hub, kind: 'file', dist: 14 + random.next() * 18, str: 0.38 })
    })
    group.count = group.members.length
  }

  GROUP_ORDER.forEach((id) => {
    const agent = AGENTS.find((a) => a.id === id)
    if (agent) addAgent(agent)
    else addSystem(SYSTEMS.find((s) => s.id === id))
  })

  nodes.forEach((n, i) => {
    n.uid = i
  })

  return {
    nodes,
    links,
    groups,
    byId,
    center,
    byType: Object.fromEntries(NODE_TYPES.map((t) => [t, nodes.filter((n) => n.type === t)])),
    fileLinks: links.filter((l) => l.kind === 'file' || l.kind === 'folderhub'),
    agentGroups: AGENTS.map((a) => byId[a.id]),
    memoryCount: nodes.filter((n) => n.type === 'file' || n.type === 'folder').length,
  }
}
