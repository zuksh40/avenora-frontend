import { useEffect } from 'react'
import { flushSync } from 'react-dom'
import { useBrain } from './useBrain.js'

/* "/" or Ctrl+K focuses search, arrows switch agents, Escape clears and leaves the focus view. */
export function useShortcuts(searchRef) {
  const { actions } = useBrain()

  useEffect(() => {
    const onKeyDown = (e) => {
      const typing = ['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName) && document.activeElement.type !== 'range'
      const commandK = (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k'
      if (commandK || (e.key === '/' && !typing)) {
        e.preventDefault()
        // a hidden input can't take focus, so commit the open panel first
        flushSync(() => actions.setSidePanel('menu'))
        searchRef.current?.select()
        searchRef.current?.focus()
      } else if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && document.activeElement?.tagName !== 'INPUT') {
        actions.stepAgent(e.key === 'ArrowRight' ? 1 : -1)
      } else if (e.key === 'Escape') {
        actions.closeCard()
        actions.search('')
        searchRef.current?.blur()
        actions.exitFocus()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [actions, searchRef])
}
