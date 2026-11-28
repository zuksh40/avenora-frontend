/* Drawing that only the "Brain" layout needs. */
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { agentIcon } from '../config/icons.js'

const TAU = Math.PI * 2
const SHADES = { rec: '#f4694c', fn: '#ffa070', in: '#fb8a55', out: '#f97b45' }

/* The brain is one warm colour; the hovered agent lights up in its own colour. */
export function brainColor(f, node) {
  if (f.settings.view === 'folders') return node.fcol
  if (f.scene.hovered?.group === node.group) return node.dcol
  return node.type === 'folder' ? '#ff9466' : SHADES[node.kind]
}

/* Faint blueprint grid, drawn in screen space. */
export function drawBrainGrid({ ctx, width, height }) {
  const step = 56
  ctx.beginPath()
  for (let x = (width / 2) % step; x < width; x += step) {
    ctx.moveTo(x, 0)
    ctx.lineTo(x, height)
  }
  for (let y = (height / 2) % step; y < height; y += step) {
    ctx.moveTo(0, y)
    ctx.lineTo(width, y)
  }
  ctx.lineWidth = 1
  ctx.strokeStyle = 'rgba(148,163,200,0.055)'
  ctx.stroke()
}

/* Glow, outer ring, the mesh of strands and the white spokes out of the core. */
export function drawBrainWeb(f, { ringRadius, coreRadius }) {
  const { ctx, graph, scene, k, matches, flowOn } = f
  const { edges, spokes } = graph.brain

  const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, coreRadius * 1.15)
  glow.addColorStop(0, 'rgba(249,115,80,0.2)')
  glow.addColorStop(1, 'rgba(249,115,80,0)')
  ctx.fillStyle = glow
  ctx.beginPath()
  ctx.arc(0, 0, coreRadius * 1.15, 0, TAU)
  ctx.fill()

  ctx.beginPath()
  ctx.arc(0, 0, ringRadius, 0, TAU)
  ctx.lineWidth = 1.6 / k
  ctx.strokeStyle = 'rgba(226,232,255,0.55)'
  ctx.stroke()

  ctx.beginPath()
  for (const [a, b] of edges) {
    if (a.group.collapsed || b.group.collapsed) continue
    ctx.moveTo(a.x, a.y)
    ctx.lineTo(b.x, b.y)
  }
  ctx.lineWidth = 0.8 / k
  ctx.strokeStyle = matches ? 'rgba(249,128,90,0.05)' : 'rgba(249,128,90,0.2)'
  ctx.stroke()

  // spokes follow the "Command / Control" toggle
  if (!flowOn.command) return
  const core = graph.byId.conductor.hub
  for (const { group, node } of spokes) {
    if (group.collapsed) continue
    const active = scene.hovered?.group === group
    ctx.beginPath()
    ctx.moveTo(core.x, core.y)
    ctx.lineTo(node.x, node.y)
    ctx.lineWidth = (active ? 2.2 : 1.1) / k
    ctx.strokeStyle = active ? group.color : 'rgba(255,255,255,0.5)'
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(node.x, node.y, 9, 0, TAU)
    ctx.lineWidth = 1.6 / k
    ctx.strokeStyle = '#fff'
    ctx.stroke()
  }
}

const cache = new Map()

/* The canvas can't render React components, so each icon becomes an SVG image once per colour. */
function iconImage(id, color) {
  const key = `${id} ${color}`
  if (!cache.has(key)) {
    const svg = renderToStaticMarkup(createElement(agentIcon(id), { xmlns: 'http://www.w3.org/2000/svg', size: 96, color }))
    const image = new Image()
    image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
    cache.set(key, image)
  }
  return cache.get(key)
}

function drawIcon(ctx, id, x, y, size, color) {
  const image = iconImage(id, color)
  // it loads almost instantly; until then the badge is just empty for a frame
  if (image.complete && image.naturalWidth) ctx.drawImage(image, x - size / 2, y - size / 2, size, size)
}

/* The conductor is the white core; every other agent is a badge on the ring. */
export function drawBrainHub(f, group, radius, pulse) {
  const { ctx, k, labels, scene } = f
  const { x, y } = group.hub
  const isCore = group.id === 'conductor'
  const hovered = scene.hovered?.group === group
  const color = isCore ? '#ffffff' : group.color

  ctx.save()
  ctx.shadowColor = group.color
  ctx.shadowBlur = (hovered ? 30 : 16) + pulse * 18
  ctx.beginPath()
  ctx.arc(x, y, radius, 0, TAU)
  ctx.fillStyle = '#0a0b12'
  ctx.fill()
  ctx.restore()

  ctx.beginPath()
  ctx.arc(x, y, radius, 0, TAU)
  ctx.lineWidth = (hovered ? 3.6 : 2.4) / k
  ctx.strokeStyle = color
  ctx.stroke()

  drawIcon(ctx, group.id, x, y, radius * 1.15, color)
  labels.push({ x, y: y + radius + 14, t: group.spec.name, c: color, s: 11, w: 1 })
}
