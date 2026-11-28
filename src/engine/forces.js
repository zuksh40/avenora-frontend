import { forceCollide, forceLink, forceManyBody, forceSimulation, forceX, forceY } from 'd3-force'

const CHARGE = { center: -90, hub: -50, folder: -24, file: -2.2, source: -14, tool: -14 }

/* d3 physics used by the "Force" layout. It is ticked manually from the render loop. */
export function createForces({ nodes, links, center }, settings) {
  const linkStrength = (l) => (l.kind === 'file' ? settings.link : l.str)

  const sim = forceSimulation(nodes)
    .stop()
    .alphaDecay(0.022)
    .velocityDecay(0.38)
    .force('link', forceLink(links).distance((l) => l.dist).strength(linkStrength))
    .force('charge', forceManyBody().strength((n) => CHARGE[n.type] ?? -6).theta(0.95).distanceMax(260))
    .force('x', forceX((n) => n.group?.ax ?? 0).strength(0.07))
    .force('y', forceY((n) => n.group?.ay ?? 0).strength(0.07))

  const setCollide = () => {
    const scale = settings.size / 0.12
    sim.force('collide', forceCollide((n) => n.r * scale + 0.6).strength(0.6).iterations(1))
  }
  setCollide()
  center.fx = 0
  center.fy = 0

  return {
    sim,
    setCollide,
    updateLinks: () => sim.force('link').strength(linkStrength),
    tick() {
      let steps = sim.alpha() > 0.35 ? 2 : 1
      if (sim.alpha() > sim.alphaMin()) while (steps--) sim.tick()
    },
  }
}
