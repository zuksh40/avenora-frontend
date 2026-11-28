/* The engine: owns the graph, camera, simulation and render loop.
   React only talks to it through `actions` and reads `store`. */
import INBOX from '../config/inbox-widgets.json'
import { FLOWS, FLOW_TYPES } from '../data/flows.js'
import { DECISIONS } from '../data/scenarios.js'
import { createForces } from './forces.js'
import { clamp, hitTest, isVisible } from './geometry.js'
import { buildGraph } from './graph.js'
import { bindPointer } from './interaction.js'
import { applyLayout, layoutCircle, measureExtent } from './layouts.js'
import { createRandom } from './random.js'
import { findMatches, rankResults } from './search.js'
import { render } from './renderer.js'
import { bakeSettings, loadSettings } from './settings.js'
import { createSimulation } from './simulation.js'
import { applyWidths, clampHeight, clampWidth, leftWidth, loadSizes, panelsFor, saveSizes } from './sizes.js'
import { createStore } from './store.js'

const FEED_LIMIT = 30 // how many show depends on the height of the event stream panel
// room taken by a panel = its width plus these margins
const DRAWER_GAP = 32
const PANEL_GAP = 24
const WIDE_SCREEN = 1500
const MAX_FOCUS_ZOOM = 3.5
const NARROW_SCREEN = 760
const KPI_SCREEN = 1180 // from this width the key numbers sit above the graph

const KIND_LABEL = { fn: 'Key function', in: 'Input', out: 'Output', rec: 'Record' }
const TYPE_LABEL = { source: 'Lead source', tool: 'External system', store: 'Data store', human: 'Human workspace', stage: 'Lifecycle stage' }

function describe(n) {
  if (n.type === 'hub') {
    const role = n.group.kind === 'agent' ? `${n.group.spec.role} · ` : ''
    return `${role}${n.group.count.toLocaleString()} items · click for details`
  }
  if (n.type === 'center') return n.sub
  if (n.type === 'folder') return `${n.group.spec.full} · ${n.name} · ${n.count} items`
  if (n.type === 'file') return `${n.group.spec.full} · ${KIND_LABEL[n.kind]}`
  return TYPE_LABEL[n.type] + (n.type === 'stage' ? ` ${n.idx + 1} of 9` : '')
}

export function createBrain() {
  const random = createRandom(20261128)
  const graph = buildGraph(random)
  const settings = loadSettings()
  const flowOn = Object.fromEntries(Object.keys(FLOW_TYPES).map((k) => [k, true]))

  const view = { x: 0, y: 0, k: 1 }
  const scene = { layout: settings.layout, focusGroup: null, focusSet: new Set(), hovered: null, pinned: null }
  const screen = { width: window.innerWidth, height: window.innerHeight, dpr: 1 }
  const rotation = { memory: 0, data: 0, lifecycle: 0, humans: 0, ext: 0 }
  let previousLayout = scene.layout
  let extent
  let matches = null
  let autoFit = true
  let flyTarget = null
  let feedId = 0
  let itemId = 0
  let alertCounts = {}
  let running = true
  let sizes = loadSizes() // only what the user changed
  const currentPanels = () => panelsFor(sizes, screen.width, screen.width <= NARROW_SCREEN)
  const startPanels = currentPanels()
  applyWidths(startPanels)

  const store = createStore({
    panels: startPanels,
    settings: { ...settings },
    layout: scene.layout,
    focusId: null,
    sidePanel: window.innerWidth > NARROW_SCREEN ? 'menu' : null, // 'menu' | null
    // smaller screens start with the widgets folded so they don't hide the graph
    widgetsOpen: Object.fromEntries(INBOX.widgets.map((w) => [w.id, w.open && window.innerWidth >= INBOX.dock.minScreen])),
    approvals: [],
    alerts: [],
    lastActivity: {},
    results: [],
    flowOn: { ...flowOn },
    running,
    query: '',
    matchCount: null,
    feed: [],
    stages: [],
    flashingStages: {},
    eventCounts: {},
    tooltip: null,
    toast: null,
  })

  const eventCounts = () => Object.fromEntries(graph.agentGroups.map((g) => [g.id, g.events]))

  const timers = new Map()
  const debounce = (key, ms, run) => {
    clearTimeout(timers.get(key))
    timers.set(key, setTimeout(run, ms))
  }

  const now = () => new Date().toLocaleTimeString('en-GB', { hour12: false })

  function pushFeed(text, color, agentIds = []) {
    const time = now()
    const item = { id: ++feedId, text, color, time }
    const lastActivity = { ...store.get().lastActivity }
    agentIds.forEach((id) => {
      lastActivity[id] = { text, time }
    })
    store.set({ feed: [...store.get().feed, item].slice(-FEED_LIMIT), lastActivity })
  }

  /* ── inbox: Guardian alerts and decisions waiting for a person ── */
  function setAlerts(alerts) {
    alertCounts = {}
    alerts.forEach((a) => {
      alertCounts[a.agentId] = (alertCounts[a.agentId] ?? 0) + 1
    })
    store.set({ alerts })
  }

  // a repeat of an open alert bumps its counter instead of adding a row
  function addAlert(alert) {
    const open = store.get().alerts
    const existing = open.find((a) => a.text === alert.text)
    const entry = existing ? { ...existing, times: existing.times + 1, time: now() } : { ...alert, id: ++itemId, times: 1, time: now() }
    setAlerts([entry, ...open.filter((a) => a !== existing)])
  }

  function addApproval(decision) {
    const waiting = store.get().approvals
    if (waiting.some((a) => a.title === decision.title)) return false
    store.set({ approvals: [...waiting, { ...decision, id: ++itemId, time: now() }] })
    return true
  }

  function onStage(index, stages) {
    store.set({ stages, flashingStages: { ...store.get().flashingStages, [index]: true } })
    debounce(`stage-${index}`, 700, () => store.set({ flashingStages: { ...store.get().flashingStages, [index]: false } }))
  }

  const simulation = createSimulation({
    graph,
    random,
    isFlowOn: (type) => flowOn[type],
    getLayout: () => scene.layout,
    onFeed: pushFeed,
    onStage,
    onTick: () => store.set({ eventCounts: eventCounts() }),
    onAlert: addAlert,
    onDecision: addApproval,
  })

  // The circle layout seeds the anchor points the force layout pulls towards.
  layoutCircle(graph, 'circle')
  graph.groups.forEach((g) => {
    g.ax = g.cx
    g.ay = g.cy
  })
  const forces = createForces(graph, settings)

  function relayout() {
    scene.focusSet = applyLayout(graph, scene.layout, scene.focusGroup)
    const filter = scene.layout === 'focus' ? (n) => isVisible(scene, n) : () => true
    extent = measureExtent(graph.nodes, scene.layout, filter)
    autoFit = true
    flyTarget = null
  }

  const panelWidth = () => (store.get().sidePanel && screen.width > NARROW_SCREEN ? store.get().panels.menu.width + PANEL_GAP : 0)
  const drawerSpace = () => store.get().panels.drawer.width + DRAWER_GAP

  function refreshPanels() {
    const panels = currentPanels()
    applyWidths(panels)
    store.set({ panels })
  }

  function updateSizes(next) {
    sizes = next
    saveSizes(sizes)
    refreshPanels()
  }

  /* `size` holds a new width, height or both, in screen pixels */
  function resizePanel(id, { width, height }) {
    const next = { ...sizes[id] }
    if (width !== undefined) next.width = clampWidth(id, width, screen.width)
    if (height !== undefined) next.height = clampHeight(height)
    updateSizes({ ...sizes, [id]: next })
  }

  function resetPanel(id) {
    const { [id]: _removed, ...rest } = sizes
    updateSizes(rest)
  }

  const resetSizes = () => updateSizes({})

  function fitTarget() {
    const inFocus = scene.layout === 'focus'
    const dockSpace = screen.width >= INBOX.dock.minScreen ? leftWidth(store.get().panels) + PANEL_GAP : 0
    const left = inFocus ? drawerSpace() : dockSpace
    const right = inFocus || scene.layout === 'brain' ? panelWidth() : 0
    const top = screen.width >= KPI_SCREEN ? 88 : 60
    const bottom = scene.layout === 'force' ? 20 : 144
    const w = screen.width - left - right
    const h = screen.height - top - bottom
    const k = Math.max(0.05, Math.min(w / (2 * extent.x), h / (2 * extent.y)))
    return { k, x: left + w / 2 - extent.cx * k, y: top + h / 2 - extent.cy * k }
  }

  relayout()
  graph.nodes.forEach((n) => Object.assign(n, { x: n.bx, y: n.by, vx: 0, vy: 0 }))
  Object.assign(view, fitTarget())
  if (scene.layout === 'force') forces.sim.alpha(1)

  store.set({ stages: [...simulation.stageCounts], eventCounts: eventCounts() })
  pushFeed('System online — 9 agents registered', '#34d399')
  // two requests are waiting from the start so the inbox can be tried right away
  DECISIONS.slice(0, 2).forEach(simulation.requestDecision)

  /* ── layout & focus ── */
  function clearFocus() {
    scene.focusGroup = null
    scene.pinned = null
    store.set({ focusId: null })
  }

  function setLayout(layout) {
    if (scene.layout === 'focus') clearFocus()
    scene.layout = settings.layout = layout
    relayout()
    if (layout === 'force') {
      graph.center.x = 0
      graph.center.y = 0
      graph.nodes.forEach((n) => {
        n.vx = 0
        n.vy = 0
      })
      forces.sim.alpha(0.9)
    }
    store.set({ layout, settings: { ...settings } })
  }

  function exitFocus() {
    if (scene.layout !== 'focus') return
    clearFocus()
    setLayout(previousLayout)
  }

  function enterFocus(id) {
    const group = graph.byId[id]
    if (!group) return
    if (scene.layout !== 'focus') {
      previousLayout = scene.layout
      // on smaller screens the drawer and the menu together would squeeze the graph
      if (window.innerWidth < WIDE_SCREEN) store.set({ sidePanel: null })
    }
    hideTooltip()
    scene.layout = 'focus'
    scene.focusGroup = group
    scene.pinned = null
    store.set({ layout: 'focus', focusId: id })
    relayout()
  }

  /* Previous / next agent, in their numbered order. */
  function stepAgent(direction) {
    if (scene.layout !== 'focus') return
    const list = graph.agentGroups
    const index = list.indexOf(scene.focusGroup)
    const next = index < 0 ? (direction > 0 ? 0 : list.length - 1) : (index + direction + list.length) % list.length
    enterFocus(list[next].id)
  }

  function flyTo(uid) {
    const node = graph.nodes[uid]
    scene.pinned = node
    autoFit = false
    const k = clamp(view.k, 1.8, 2.4)
    const free = screen.width - drawerSpace() - panelWidth()
    // aim at the target position: nodes may still be animating towards it
    flyTarget = { k, x: drawerSpace() + free / 2 - node.bx * k, y: screen.height / 2 - node.by * k }
  }

  /* Opens a search result: its agent first, then zooms to the exact item. */
  function openResult(uid) {
    const node = graph.nodes[uid]
    const { sidePanel } = store.get()
    if (scene.focusGroup !== node.group) enterFocus(node.group.id)
    store.set({ sidePanel }) // keep the results list open to try the next one
    if (node.type !== 'hub') flyTo(uid)
  }

  /* ── settings & controls ── */
  function setSetting(key, value) {
    settings[key] = value
    if (key === 'link') {
      forces.updateLinks()
      if (scene.layout === 'force') forces.sim.alpha(0.5)
    }
    if (key === 'size') {
      forces.setCollide()
      if (scene.layout === 'force') forces.sim.alpha(0.3)
    }
    store.set({ settings: { ...settings } })
  }

  function search(query) {
    const q = query.trim().toLowerCase()
    matches = q ? findMatches(graph.nodes, q) : null
    store.set({ query, matchCount: matches ? matches.size : null, results: matches ? rankResults(matches, q) : [] })
  }

  function toast(message) {
    store.set({ toast: message })
    debounce('toast', 1900, () => store.set({ toast: null }))
  }

  const actions = {
    setLayout,
    enterFocus,
    exitFocus,
    stepAgent,
    flyTo,
    setSetting,
    search,
    triggerAlert: () => simulation.triggerAlert(),
    toggleRunning() {
      running = !running
      store.set({ running })
    },
    toggleFlow(type) {
      flowOn[type] = !flowOn[type]
      store.set({ flowOn: { ...flowOn } })
    },
    setAllCollapsed(collapsed) {
      graph.groups.forEach((g) => {
        g.collapsed = collapsed
      })
    },
    openResult,
    resizePanel,
    resetPanel,
    resetSizes,
    setSidePanel(sidePanel) {
      store.set({ sidePanel })
    },
    toggleWidget(id) {
      const { widgetsOpen } = store.get()
      store.set({ widgetsOpen: { ...widgetsOpen, [id]: !widgetsOpen[id] } })
    },
    openWidget(id) {
      exitFocus() // the dock is hidden while an agent is open
      store.set({ widgetsOpen: { ...store.get().widgetsOpen, [id]: true } })
      if (screen.width <= NARROW_SCREEN) store.set({ sidePanel: null })
    },
    resolveApproval(id, approved) {
      const item = store.get().approvals.find((a) => a.id === id)
      if (!item) return
      store.set({ approvals: store.get().approvals.filter((a) => a !== item) })
      simulation.answerDecision(item, approved)
    },
    dismissAlert(id) {
      setAlerts(store.get().alerts.filter((a) => a.id !== id))
    },
    async bake() {
      toast(await bakeSettings(settings))
    },
  }

  /* ── frame loop ── */
  function updatePositions(dt) {
    const isRings = scene.layout === 'rings'
    if (isRings) {
      const spin = settings.spin * dt
      rotation.memory += spin * 0.2
      rotation.data -= spin * 0.5
      rotation.lifecycle += spin * 0.32
      rotation.humans -= spin * 0.26
      rotation.ext += spin * 0.16
    } else {
      for (const key in rotation) rotation[key] = 0
    }
    if (scene.layout === 'force') {
      forces.tick()
      return
    }
    const ease = 1 - Math.exp(-dt * 4.2)
    for (const n of graph.nodes) {
      let tx = n.bx
      let ty = n.by
      if (isRings && n.group) {
        const { kind, id } = n.group
        const angle = rotation[kind === 'agent' ? 'memory' : id === 'sources' || id === 'tools' ? 'ext' : id]
        const cos = Math.cos(angle)
        const sin = Math.sin(angle)
        tx = n.bx * cos - n.by * sin
        ty = n.bx * sin + n.by * cos
      }
      n.x += (tx - n.x) * ease
      n.y += (ty - n.y) * ease
    }
  }

  function approach(target, ease) {
    view.k += (target.k - view.k) * ease
    view.x += (target.x - view.x) * ease
    view.y += (target.y - view.y) * ease
  }

  function updateCamera(dt) {
    if (flyTarget) {
      approach(flyTarget, 1 - Math.exp(-dt * 7))
      if (Math.abs(flyTarget.k - view.k) < 0.01 && Math.abs(flyTarget.x - view.x) < 1 && Math.abs(flyTarget.y - view.y) < 1) flyTarget = null
    }
    if (autoFit) approach(fitTarget(), 1 - Math.exp(-dt * 5))
  }

  /* ── pointer ── */
  const pick = (x, y) => hitTest(graph, scene, view, settings.size / 0.12, x, y)

  function hideTooltip() {
    scene.hovered = null
    if (store.get().tooltip) store.set({ tooltip: null })
  }

  const pointer = {
    getZoom: () => view.k,
    hover(x, y) {
      const node = pick(x, y)
      if (!node) return hideTooltip()
      scene.hovered = node
      const agentId = node.type === 'hub' && node.group.kind === 'agent' ? node.group.id : null
      store.set({ tooltip: { x, y, agentId, name: node.name, detail: describe(node) } })
    },
    leave: hideTooltip,
    pan(dx, dy) {
      view.x += dx
      view.y += dy
      autoFit = false
      flyTarget = null
    },
    zoom(x, y, factor) {
      const k = clamp(view.k * factor, 0.2, scene.layout === 'focus' ? MAX_FOCUS_ZOOM : 14)
      const ratio = k / view.k
      view.x = x - (x - view.x) * ratio
      view.y = y - (y - view.y) * ratio
      view.k = k
      autoFit = false
      flyTarget = null
    },
    fit() {
      autoFit = true
    },
    click(x, y) {
      const node = pick(x, y)
      if (!node) return
      if (scene.layout === 'focus' && node.group === scene.focusGroup && node.type !== 'hub') scene.pinned = node
      else if (node.group) enterFocus(node.group.id)
    },
  }

  /* ── mount ── */
  function attach(canvas) {
    const ctx = canvas.getContext('2d')
    let frameId
    let last = performance.now()

    const resize = () => {
      screen.dpr = Math.min(2, window.devicePixelRatio || 1)
      screen.width = window.innerWidth
      screen.height = window.innerHeight
      canvas.width = Math.floor(screen.width * screen.dpr)
      canvas.height = Math.floor(screen.height * screen.dpr)
      refreshPanels()
      autoFit = true
    }
    resize()
    window.addEventListener('resize', resize)
    const unbind = bindPointer(canvas, pointer)

    const loop = (now) => {
      const dt = clamp((now - last) / 1000, 0, 0.05)
      last = now
      updatePositions(dt)
      updateCamera(dt)
      if (running) simulation.update(dt * settings.speed)
      render({
        ctx, graph, scene, view, settings, flowOn, matches, dt, alertCounts,
        width: screen.width, height: screen.height, dpr: screen.dpr,
        sizeScale: settings.size / 0.12,
        particles: simulation.particles,
        flash: simulation.flash,
      })
      frameId = requestAnimationFrame(loop)
    }
    frameId = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(frameId)
      window.removeEventListener('resize', resize)
      unbind()
    }
  }

  return {
    store,
    actions,
    attach,
    graph,
    stats: { agents: graph.agentGroups.length, memory: graph.memoryCount, flows: FLOWS.length },
  }
}
