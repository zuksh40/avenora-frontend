const STORAGE_KEY = 'avenora-brain-settings-v2'

export const DEFAULT_SETTINGS = { layout: 'brain', view: 'dept', spin: 0.12, names: false, link: 0.38, size: 0.12, speed: 1 }

export function loadSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null')
    return { ...DEFAULT_SETTINGS, ...saved }
  } catch {
    return { ...DEFAULT_SETTINGS }
  }
}

/* Saves to localStorage and copies the JSON to the clipboard. Returns a message to show. */
export async function bakeSettings(settings) {
  let saved = false
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
    saved = true
  } catch {
    // storage can be blocked (private mode); the clipboard copy may still work
  }
  try {
    await navigator.clipboard.writeText(JSON.stringify(settings, null, 2))
    return 'Settings baked & copied'
  } catch {
    return saved ? 'Settings baked' : 'Could not save'
  }
}
