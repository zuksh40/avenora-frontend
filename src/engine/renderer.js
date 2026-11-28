/* All canvas drawing. Nothing in here changes state except fading the hub "flash" pulses. */
import { FLOWS, FLOW_TYPES } from '../data/flows.js'
import { BRAIN } from './brainLayout.js'
import { drawBrainGrid, drawBrainHub, drawBrainWeb, brainColor } from './brainRenderer.js'
import { HEX_SIZE } from './layouts.js'
import { clamp, controlPoint, hubRadius, isCollapsed, isVisible, legsFor, quadAt } from './geometry.js'

const TAU = Math.PI * 2
const FONT = "'Outfit Variable', sans-serif"

function hexPath(ctx, x, y, radius) {
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 3
    const px = x + Math.cos(a) * radius
    const py = y + Math.sin(a) * radius
    if (i) ctx.lineTo(px, py)
    else ctx.moveTo(px, py)
  }
  ctx.closePath()
}

function diamondPath(ctx, x, y, radius) {
  ctx.moveTo(x, y - radius)
  ctx.lineTo(x + radius, y)
  ctx.lineTo(x, y + radius)
  ctx.lineTo(x - radius, y)
  ctx.closePath()
}

function circle(ctx, x, y, radius) {
  ctx.beginPath()
  ctx.arc(x, y, radius, 0, TAU)
}

function strokeCurve(ctx, a, b) {
  const c = controlPoint(a, b)
  ctx.moveTo(a.x, a.y)
  ctx.quadraticCurveTo(c.x, c.y, b.x, b.y)
}

const dashFor = (type, k) => (FLOW_TYPES[type].dash ? [6 / k, 5 / k] : [])

function drawBackground(f) {
  const { ctx, width, height } = f
  const bg = ctx.createRadialGradient(width / 2, height / 2, 0, width / 2, height / 2, Math.max(width, height) * 0.7)
  bg.addColorStop(0, '#0b0c14')
  bg.addColorStop(1, '#04050a')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, width, height)
}

function drawRingGuides(f) {
  const { ctx, graph, k } = f
  circle(ctx, 0, 0, graph.ringInfo.memoryRadius + 8)
  ctx.fillStyle = 'rgba(130,100,240,0.05)'
  ctx.fill()
  ctx.lineWidth = 1 / k
  graph.ringInfo.rings.forEach((ring) => {
    circle(ctx, 0, 0, ring.r)
    ctx.strokeStyle = ring.color
    ctx.stroke()
  })
}

function drawArrow(ctx, a, c, b, k) {
  const t = 0.58
  const p = quadAt(a, c, b, t)
  const tx = 2 * (1 - t) * (c.x - a.x) + 2 * t * (b.x - c.x)
  const ty = 2 * (1 - t) * (c.y - a.y) + 2 * t * (b.y - c.y)
  const length = Math.hypot(tx, ty) || 1
  const ux = tx / length
  const uy = ty / length
  const s = 5 / k
  ctx.beginPath()
  ctx.moveTo(p.x + ux * s, p.y + uy * s)
  ctx.lineTo(p.x - ux * s - uy * s * 0.7, p.y - uy * s + ux * s * 0.7)
  ctx.lineTo(p.x - ux * s + uy * s * 0.7, p.y - uy * s - ux * s * 0.7)
  ctx.closePath()
  ctx.fill()
  return p
}

function drawFlows(f) {
  const { ctx, graph, scene, k, flowOn, labels } = f
  const { layout, hovered, focusGroup, focusSet } = scene
  const inFocus = layout === 'focus'
  const hoveredId = hovered ? (hovered.group?.id ?? 'center') : null
  const activeId = inFocus ? focusGroup.id : hoveredId

  // faint background edges
  if (!inFocus && layout !== 'brain') {
    Object.entries(FLOW_TYPES).forEach(([type, style]) => {
      if (!flowOn[type]) return
      ctx.beginPath()
      FLOWS.forEach((flow) => {
        if (flow.type !== type || (activeId && (flow.a === activeId || flow.b === activeId))) return
        legsFor(graph, layout, flow.a, flow.b).forEach(([a, b]) => strokeCurve(ctx, a, b))
      })
      ctx.setLineDash(dashFor(type, k))
      ctx.lineWidth = 1.2 / k
      ctx.strokeStyle = style.color
      ctx.globalAlpha = activeId ? 0.07 : layout === 'hub' ? 0.13 : 0.2
      ctx.stroke()
    })
  }

  // highlighted edges of the hovered / focused group
  if (activeId) {
    FLOWS.forEach((flow) => {
      if (!flowOn[flow.type] || (flow.a !== activeId && flow.b !== activeId)) return
      const other = flow.a === activeId ? flow.b : flow.a
      if (inFocus && !focusSet.has(other)) return
      const { color } = FLOW_TYPES[flow.type]
      const legs = legsFor(graph, layout, flow.a, flow.b)
      legs.forEach(([a, b], i) => {
        ctx.beginPath()
        strokeCurve(ctx, a, b)
        ctx.setLineDash(dashFor(flow.type, k))
        ctx.lineWidth = 2 / k
        ctx.strokeStyle = color
        ctx.globalAlpha = 0.85
        ctx.stroke()
        if (i !== legs.length - 1) return
        ctx.setLineDash([])
        ctx.fillStyle = color
        const p = drawArrow(ctx, a, controlPoint(a, b), b, k)
        const showLabel = inFocus ? hovered && (hovered.group?.id ?? 'center') === other : Boolean(hovered) && layout !== 'brain' // too crowded around the core
        if (showLabel && k > 0.4) labels.push({ x: p.x, y: p.y - 8 / k, t: flow.label, c: '#cfd3e6', s: 9, w: 0, file: true, flow: true })
      })
    })
  }
  ctx.setLineDash([])
  ctx.globalAlpha = 1
}

function drawStructureLinks(f) {
  const { ctx, graph, scene, k } = f
  if (scene.layout === 'force') {
    ctx.beginPath()
    for (const l of graph.fileLinks) {
      if (isCollapsed(scene, l.source.group)) continue
      ctx.moveTo(l.source.x, l.source.y)
      ctx.lineTo(l.target.x, l.target.y)
    }
    ctx.lineWidth = 1 / k
    ctx.strokeStyle = 'rgba(140,150,200,0.05)'
    ctx.stroke()
  }
  if (scene.layout !== 'focus') return

  const group = scene.focusGroup
  ctx.setLineDash([3 / k, 4 / k])
  ctx.lineWidth = 1.1 / k
  ctx.strokeStyle = group.color
  ctx.beginPath()
  for (const l of graph.links) {
    if (l.kind !== 'folderhub' || l.target !== group.hub) continue
    ctx.moveTo(l.source.x, l.source.y)
    ctx.lineTo(group.hub.x, group.hub.y)
  }
  ctx.globalAlpha = 0.6
  ctx.stroke()
  ctx.beginPath()
  for (const l of graph.fileLinks) {
    if (l.source.group !== group || l.kind !== 'file' || l.source.kind === 'rec') continue
    ctx.moveTo(l.source.x, l.source.y)
    ctx.lineTo(l.target.x, l.target.y)
  }
  ctx.globalAlpha = 0.3
  ctx.stroke()
  ctx.setLineDash([])
  ctx.globalAlpha = 1
}

function drawFiles(f) {
  const { ctx, graph, scene, k, labels, sizeScale, settings, matches, inView } = f
  const hexMode = scene.layout === 'hex'
  const inFocus = scene.layout === 'focus'
  const showNames = settings.names && k > 2.4
  let budget = 140

  for (const n of graph.byType.file) {
    if (isCollapsed(scene, n.group)) continue
    const dim = Boolean(matches) && !matches.has(n)
    const hit = Boolean(matches) && !dim
    const color = scene.layout === 'brain' ? brainColor(f, n) : settings.view === 'dept' ? n.dcol : n.fcol
    ctx.globalAlpha = dim ? 0.07 : n.kind === 'rec' ? 0.85 : 1
    ctx.fillStyle = color
    let r = n.r * sizeScale * (hit ? 1.6 : 1) * (inFocus && n.kind !== 'rec' ? 1.5 : 1)
    if (inFocus) r = Math.min(r, (n.kind === 'rec' ? 7 : 10) / k)

    ctx.beginPath()
    if (hexMode) {
      hexPath(ctx, n.x, n.y, HEX_SIZE * 0.92 * clamp(sizeScale, 0.35, 1.35))
      ctx.fill()
    } else if (n.kind === 'rec' || n.kind === 'fn') {
      ctx.arc(n.x, n.y, r, 0, TAU)
      ctx.fill()
    } else if (n.kind === 'in') {
      ctx.arc(n.x, n.y, r, 0, TAU)
      ctx.lineWidth = 1.3 / k
      ctx.strokeStyle = color
      ctx.stroke()
    } else {
      diamondPath(ctx, n.x, n.y, r * 1.15)
      ctx.fill()
    }

    if (dim) continue
    if (inFocus && n.kind !== 'rec') {
      labels.push({ x: n.x + r + 8 / k, y: n.y, t: n.name, c: '#d6d9ea', s: 9, w: 0, file: true, left: true })
    }
    if (showNames && budget > 0 && (n.kind !== 'rec' || k > 4.5) && inView(n)) {
      labels.push({ x: n.x, y: n.y + r + 3, t: n.name, c: n.kind === 'rec' ? '#9aa0bb' : '#cfd3e6', s: 9, w: 0, file: true })
      budget--
    }
  }
}

/* Sources, tools, data stores, humans and lifecycle stages each have their own glyph. */
function drawSystemNodes(f) {
  const { ctx, graph, scene, k, labels, sizeScale, settings, matches, inView } = f
  const showNames = settings.names || k > 1.6 || scene.layout === 'focus'

  const each = (type, dimAlpha, draw) => {
    for (const n of graph.byType[type]) {
      if (isCollapsed(scene, n.group)) continue
      const dim = Boolean(matches) && !matches.has(n)
      ctx.globalAlpha = dim ? dimAlpha : 1
      draw(n, dim)
    }
  }
  const nameBelow = (n, offset, color) => {
    if (showNames && inView(n)) labels.push({ x: n.x, y: n.y + offset, t: n.name, c: color, s: 9, w: 0, file: true })
  }
  const outline = (fill, stroke, width) => {
    ctx.fillStyle = fill
    ctx.fill()
    ctx.lineWidth = width / k
    ctx.strokeStyle = stroke
    ctx.stroke()
  }

  for (const type of ['source', 'tool']) {
    each(type, 0.1, (n, dim) => {
      const R = n.r * clamp(sizeScale * 0.9 + 0.1, 0.7, 1.6)
      ctx.beginPath()
      hexPath(ctx, n.x, n.y, R)
      outline('rgba(24,34,56,0.95)', n.dcol, 1.2)
      labels.push({ x: n.x, y: n.y, t: n.glyph, c: '#dbe6ff', s: Math.max(9, R * (n.glyph.length > 1 ? 0.8 : 1)), w: 2, mid: true, dim })
      nameBelow(n, R + 9, '#a9c0f5')
    })
  }

  each('store', 0.1, (n, dim) => {
    const R = n.r * clamp(sizeScale * 0.9 + 0.1, 0.7, 1.5)
    ctx.beginPath()
    ctx.rect(n.x - R * 0.85, n.y - R * 0.85, R * 1.7, R * 1.7)
    outline('rgba(30,38,54,0.95)', '#94a3b8', 1.2)
    labels.push({ x: n.x, y: n.y, t: n.glyph, c: '#d5dbe8', s: Math.max(9, R), w: 2, mid: true, dim })
    nameBelow(n, R + 10, '#aab3c5')
  })

  each('human', 0.08, (n) => {
    const R = n.r * 1.5 * clamp(sizeScale, 0.7, 1.6)
    circle(ctx, n.x, n.y, R)
    outline('rgba(251,146,60,0.16)', '#fb923c', 1.4)
    ctx.fillStyle = '#fb923c'
    circle(ctx, n.x, n.y - R * 0.18, R * 0.28)
    ctx.fill()
    ctx.beginPath()
    ctx.arc(n.x, n.y + R * 0.62, R * 0.46, Math.PI, 0)
    ctx.fill()
    nameBelow(n, R + 10, '#fdba74')
  })

  each('stage', 0.08, (n, dim) => {
    const R = n.r * 1.45 * clamp(sizeScale, 0.7, 1.5)
    circle(ctx, n.x, n.y, R)
    outline('rgba(240,171,252,0.2)', '#f0abfc', 1.3)
    labels.push({ x: n.x, y: n.y, t: String(n.idx + 1), c: '#fae8ff', s: Math.max(9, R * 1.05), w: 2, mid: true, dim })
    nameBelow(n, R + 10, '#f5c6fb')
  })
}

function drawFolders(f) {
  const { ctx, graph, scene, k, labels, sizeScale, settings, matches } = f
  for (const n of graph.byType.folder) {
    if (isCollapsed(scene, n.group)) continue
    const dim = Boolean(matches) && !matches.has(n)
    const inBrain = scene.layout === 'brain'
    const color = inBrain ? brainColor(f, n) : settings.view === 'dept' ? n.dcol : n.fcol
    let R = n.r * sizeScale * (scene.layout === 'hex' ? 0.85 : inBrain ? 0.6 : 1)
    if (scene.layout === 'focus') R = Math.min(R, 22 / k)
    circle(ctx, n.x, n.y, R)
    ctx.fillStyle = color
    ctx.globalAlpha = dim ? 0.07 : 0.26
    ctx.fill()
    ctx.globalAlpha = dim ? 0.1 : 0.95
    ctx.lineWidth = 1.3 / k
    ctx.strokeStyle = color
    ctx.stroke()
    if (dim || inBrain) continue
    if (R * k >= 7) labels.push({ x: n.x, y: n.y, t: String(n.count), c: '#f4f5fb', s: clamp(R * 0.9, 8, 13), w: 2, mid: true })
    if ((settings.view === 'folders' || scene.layout === 'focus') && k > 0.55) {
      labels.push({ x: n.x, y: n.y + R + 9, t: n.name, c: color, s: 9, w: 1, file: true })
    }
  }
}

function drawPinned(f) {
  const { ctx, scene, k, labels } = f
  const { pinned } = scene
  if (!pinned || !isVisible(scene, pinned)) return
  ctx.globalAlpha = 1
  circle(ctx, pinned.x, pinned.y, 11)
  ctx.lineWidth = 1.8 / k
  ctx.strokeStyle = '#fff'
  ctx.stroke()
  labels.push({ x: pinned.x, y: pinned.y - 16 / k, t: pinned.name, c: '#fff', s: 10, w: 1, file: true })
}

function drawPulse(f, node, radius, color, intensity, spread) {
  const { ctx, k } = f
  circle(ctx, node.x, node.y, radius + (1 - intensity) * spread)
  ctx.lineWidth = 2 / k
  ctx.strokeStyle = color
  ctx.globalAlpha = intensity * 0.8
  ctx.stroke()
  ctx.globalAlpha = 1
}

function drawHubs(f) {
  const { ctx, graph, scene, k, labels, flash, dt } = f
  ctx.globalAlpha = 1
  for (const g of graph.groups) {
    if (scene.layout === 'focus' && !scene.focusSet.has(g.id)) continue
    const h = g.hub
    const R = hubRadius(scene, g)
    const collapsed = isCollapsed(scene, g)
    const selected = scene.focusGroup === g
    const pulse = flash[g.id] || 0
    if (pulse > 0.02) {
      drawPulse(f, h, R, g.color, pulse, 30)
      flash[g.id] = pulse - dt * 1.3
    }

    if (scene.layout === 'brain' && g.kind === 'agent' && !collapsed) {
      drawBrainHub(f, g, R, pulse)
      continue
    }

    ctx.save()
    ctx.shadowColor = g.color
    ctx.shadowBlur = (collapsed ? 18 : 10) + (selected ? 10 : 0) + pulse * 14
    circle(ctx, h.x, h.y, R)
    ctx.fillStyle = collapsed ? g.color : '#0a0b12'
    ctx.globalAlpha = collapsed ? 0.3 : 1
    ctx.fill()
    ctx.restore()

    ctx.globalAlpha = 1
    ctx.lineWidth = (selected ? 2.6 : 1.7) / k
    ctx.strokeStyle = g.color
    circle(ctx, h.x, h.y, R)
    ctx.stroke()

    if (collapsed) {
      labels.push({ x: h.x, y: h.y, t: g.count.toLocaleString(), c: '#fff', s: Math.min(16, R * 0.75), w: 2, mid: true })
    } else if (g.kind === 'agent') {
      labels.push({ x: h.x, y: h.y, t: String(g.spec.n), c: g.color, s: 12, w: 2, mid: true })
    } else {
      circle(ctx, h.x, h.y, R * 0.36)
      ctx.fillStyle = g.color
      ctx.fill()
    }
    labels.push({ x: h.x, y: h.y + R + 11, t: g.name, c: g.color, s: g.kind === 'agent' ? 10.5 : 9.5, w: 1 })
    if (scene.layout === 'hub' && g.id === 'conductor') {
      labels.push({ x: h.x, y: h.y + R + 23, t: 'all events route through here', c: '#fcd34d', s: 8.5, w: 0, file: true })
    }
  }
}

/* Counters on the agents: open Guardian alerts top right in red,
   waiting approvals top left in orange. */
function drawBadges(f, counts, side, fill, textColor) {
  const { ctx, graph, scene, k, labels } = f
  for (const [id, count] of Object.entries(counts)) {
    if (scene.layout === 'focus' && !scene.focusSet.has(id)) continue
    const group = graph.byId[id]
    // never so close that the two badges cover a small icon
    const offset = Math.max(hubRadius(scene, group) * 0.74, 11 / k)
    const x = group.hub.x + offset * side
    const y = group.hub.y - offset
    const radius = 9.5 / Math.max(0.8, Math.min(k, 1.4))
    ctx.globalAlpha = 1
    circle(ctx, x, y, radius)
    ctx.fillStyle = fill
    ctx.fill()
    ctx.lineWidth = 2 / k
    ctx.strokeStyle = '#fff'
    ctx.stroke()
    labels.push({ x, y, t: String(count), c: textColor, s: 11, w: 2, mid: true })
  }
}

/* Pulsing rings around the agent whose row is pointed at in a list. */
function drawSpotlight(f) {
  const { ctx, scene, k } = f
  const group = scene.spotlight
  if (!group || scene.layout === 'focus') return
  const wave = (performance.now() % 1100) / 1100
  const radius = hubRadius(scene, group) + 8 / k
  ctx.strokeStyle = group.color
  ctx.lineWidth = 2.5 / k
  for (const [grow, alpha] of [[0, 0.95], [wave * 22, 1 - wave]]) {
    circle(ctx, group.hub.x, group.hub.y, radius + grow / k)
    ctx.globalAlpha = alpha
    ctx.stroke()
  }
  ctx.globalAlpha = 1
}

function drawCenter(f) {
  const { ctx, graph, scene, k, labels, flash, dt } = f
  if (scene.layout === 'focus' && !scene.focusSet.has('center')) return
  const { center } = graph
  const pulse = flash.center || 0
  if (pulse > 0.02) {
    drawPulse(f, center, center.r, '#a78bfa', pulse, 34)
    flash.center = pulse - dt * 1.3
  }
  ctx.save()
  ctx.shadowColor = '#8b5cf6'
  ctx.shadowBlur = 18
  ctx.beginPath()
  hexPath(ctx, center.x, center.y, center.r)
  ctx.fillStyle = '#17102b'
  ctx.fill()
  ctx.restore()
  ctx.lineWidth = 2 / k
  ctx.strokeStyle = '#a78bfa'
  ctx.beginPath()
  hexPath(ctx, center.x, center.y, center.r)
  ctx.stroke()
  labels.push({ x: center.x, y: center.y, t: 'MD', c: '#e9ddff', s: 11, w: 2, mid: true })
  labels.push({ x: center.x, y: center.y + center.r + 12, t: center.name, c: '#c4b5fd', s: 9.5, w: 1 })
}

function drawParticles(f) {
  const { ctx, graph, scene, k, particles } = f
  ctx.globalAlpha = 1
  for (const p of particles) {
    if (scene.layout === 'focus') {
      const id = scene.focusGroup.id
      if (p.a !== id && p.b !== id) continue
      if (!scene.focusSet.has(p.a === id ? p.b : p.a)) continue
    }
    const legs = legsFor(graph, scene.layout, p.a, p.b)
    const isAlert = p.type === 'alert'
    const color = isAlert ? '#f87171' : FLOW_TYPES[p.type].color

    // head plus a three-dot trail
    for (let tail = 0; tail < 4; tail++) {
      const t = Math.max(0, p.t - tail * 0.035)
      const leg = Math.min(legs.length - 1, Math.floor(t * legs.length))
      const [a, b] = legs[leg]
      const point = quadAt(a, controlPoint(a, b), b, t * legs.length - leg)
      ctx.globalAlpha = (1 - tail * 0.26) * (p.t < 0.06 ? p.t / 0.06 : 1)
      circle(ctx, point.x, point.y, ((2.7 - tail * 0.4) / Math.sqrt(Math.max(0.5, k))) * (isAlert ? 1.4 : 1))
      ctx.fillStyle = color
      if (tail === 0) {
        ctx.save()
        ctx.shadowColor = color
        ctx.shadowBlur = 9
        ctx.fill()
        ctx.restore()
      } else {
        ctx.fill()
      }
    }
  }
  ctx.globalAlpha = 1
}

/* Labels are drawn last, in screen space, so they stay crisp at any zoom. */
function drawLabels(f) {
  const { ctx, view, width, height, labels, dpr } = f
  const { k } = view
  const fileSize = f.scene.layout === 'focus' ? clamp(12.5 * Math.sqrt(k), 13, 17) : 12
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  for (const label of labels) {
    const x = label.x * k + view.x
    const y = label.y * k + view.y
    if (x < -80 || x > width + 80 || y < -20 || y > height + 20) continue
    const size = label.file
      ? fileSize
      : label.mid
        ? label.s * clamp(Math.sqrt(k), 0.9, 1.4)
        : clamp(label.s * Math.sqrt(k) * 1.3, 12.5, 17)
    ctx.font = `${label.w >= 1 ? 600 : 400} ${size.toFixed(1)}px ${FONT}`
    ctx.letterSpacing = label.w === 1 ? '1.4px' : '0px'
    ctx.textBaseline = label.mid || label.left ? 'middle' : 'alphabetic'
    ctx.textAlign = label.left ? 'left' : 'center'
    ctx.globalAlpha = label.dim ? 0.15 : label.file ? 0.9 : 1
    if (label.flow) {
      const textWidth = ctx.measureText(label.t).width
      ctx.globalAlpha = 0.85
      ctx.fillStyle = 'rgba(8,9,14,0.85)'
      ctx.fillRect(x - textWidth / 2 - 4, y - size, textWidth + 8, size + 5)
      ctx.globalAlpha = 1
    }
    if (label.w !== 2 && !label.flow) {
      ctx.lineJoin = 'round'
      ctx.lineWidth = 3
      ctx.strokeStyle = 'rgba(5,6,10,0.85)'
      ctx.strokeText(label.t, x, y)
    }
    ctx.fillStyle = label.c
    ctx.fillText(label.t, x, y)
  }
  ctx.globalAlpha = 1
}

export function render(frame) {
  const { ctx, view, dpr, width, height, scene } = frame
  const { k } = view
  const left = -view.x / k
  const top = -view.y / k
  const right = (width - view.x) / k
  const bottom = (height - view.y) / k
  const f = { ...frame, k, labels: [], inView: (n) => n.x > left && n.x < right && n.y > top && n.y < bottom }

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  drawBackground(f)
  if (scene.layout === 'brain') drawBrainGrid(f)
  ctx.translate(view.x, view.y)
  ctx.scale(k, k)

  if (scene.layout === 'rings') drawRingGuides(f)
  if (scene.layout === 'brain') drawBrainWeb(f, BRAIN)
  drawFlows(f)
  drawStructureLinks(f)
  drawFiles(f)
  drawSystemNodes(f)
  drawFolders(f)
  drawPinned(f)
  drawHubs(f)
  drawSpotlight(f)
  drawBadges(f, f.alertCounts, 1, '#ef4444', '#fff')
  drawBadges(f, f.approvalCounts, -1, '#fb923c', '#0b0c12')
  drawCenter(f)
  drawParticles(f)
  drawLabels(f)
}
