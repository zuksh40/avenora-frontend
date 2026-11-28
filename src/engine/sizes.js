/* Panel sizes the user can drag from a corner. The width also sets the zoom, so the text
   grows with the panel; the height is free. Defaults and limits live in panel-sizes.json,
   and the user's own choice is saved in localStorage as soon as it changes. */
import CONFIG from '../config/panel-sizes.json'
import { clamp } from './geometry.js'

const STORAGE_KEY = 'avenora-brain-panels-v1'

/* Returns only what the user changed: { approvals: { width, height }, ... } */
export function loadSizes() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null') ?? {}
  } catch {
    return {}
  }
}

export function saveSizes(sizes) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sizes))
  } catch {
    // storage can be blocked (private mode); the sizes still apply until reload
  }
}

/* On a small window a panel is also limited to a share of the screen. */
export function clampWidth(id, value, screenWidth) {
  const { width, minScale, maxScale } = CONFIG.panels[id]
  const min = width * minScale
  const max = Math.max(min, Math.min(width * maxScale, screenWidth * CONFIG.maxScreenShare))
  return Math.round(clamp(value, min, max))
}

export const clampHeight = (value) => Math.round(clamp(value, CONFIG.height.min, CONFIG.height.max))

/* The sizes to draw with: { id: { width, height, scale } }. A null height fits the content.
   On phones the panels keep their normal size. */
export function panelsFor(sizes, screenWidth, isPhone) {
  return Object.fromEntries(
    Object.entries(CONFIG.panels).map(([id, base]) => {
      if (isPhone) return [id, { width: base.width, height: null, scale: 1 }]
      const width = clampWidth(id, sizes[id]?.width ?? base.width, screenWidth)
      return [id, { width, height: sizes[id]?.height ?? base.height, scale: width / base.width }]
    }),
  )
}

/* The widest panel in each column. */
export const leftWidth = (panels) => Math.max(panels.approvals.width, panels.alerts.width)
export const rightWidth = (panels) => Math.max(panels.menu.width, panels.feed.width)

/* Other components position themselves around the panels through these CSS variables. */
export function applyWidths(panels) {
  const widths = { left: leftWidth(panels), right: rightWidth(panels), menu: panels.menu.width, drawer: panels.drawer.width }
  Object.entries(widths).forEach(([name, value]) => document.documentElement.style.setProperty(`--${name}-width`, `${value}px`))
}
