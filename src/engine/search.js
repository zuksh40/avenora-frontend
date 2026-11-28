/* Search over everything on the graph, plus the ranked list shown under the search box. */
const RESULT_LIMIT = 30
const KIND_LABEL = { fn: 'Key function', in: 'Input', out: 'Output', rec: 'Record' }

const ownText = (n) => `${n.name} ${n.group.name} ${n.folder?.name ?? ''}`.toLowerCase()

export const findMatches = (nodes, q) => new Set(nodes.filter((n) => n.type !== 'center' && ownText(n).includes(q)))

/* Agents and systems first, records last. */
function weight(n) {
  if (n.type === 'hub') return 0
  if (n.type === 'folder') return 2
  if (n.type === 'file') return n.kind === 'rec' ? 3 : 1
  return 1
}

function context(n) {
  if (n.type === 'hub') return n.group.kind === 'agent' ? 'Agent' : 'System'
  if (n.type === 'folder') return `${n.group.name} · Section`
  if (n.type === 'file') return `${n.group.name} · ${KIND_LABEL[n.kind]}`
  return n.group.name
}

export function rankResults(matches, q) {
  // a hit on the item's own name beats a hit on its agent or section name
  const score = (n) => (n.name.toLowerCase().includes(q) ? 0 : 10) + weight(n)
  return [...matches]
    .sort((a, b) => score(a) - score(b))
    .slice(0, RESULT_LIMIT)
    .map((n) => ({
      uid: n.uid,
      name: n.name,
      context: context(n),
      color: n.group.color,
      agentId: n.group.kind === 'agent' ? n.group.id : null,
    }))
}
