import { useState } from 'react'
import { useBrain, useBrainState } from '../hooks/useBrain.js'
import AgentIcon from './ui/AgentIcon.jsx'

/* Search field with a clickable, keyboard-navigable list of what it found. */
export default function SearchBox({ inputRef }) {
  const { actions, stats } = useBrain()
  const query = useBrainState((s) => s.query)
  const count = useBrainState((s) => s.matchCount)
  const results = useBrainState((s) => s.results)
  const [active, setActive] = useState(0)

  const move = (index) => {
    setActive(index)
    document.getElementById(`result-${index}`)?.scrollIntoView({ block: 'nearest' })
  }

  const onKeyDown = (e) => {
    if (!results.length) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      move((active + 1) % results.length)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      move((active - 1 + results.length) % results.length)
    } else if (e.key === 'Enter') {
      actions.openResult(results[active].uid)
    }
  }

  return (
    <>
      <input
        ref={inputRef}
        type="text"
        value={query}
        onChange={(e) => {
          setActive(0)
          actions.search(e.target.value)
        }}
        onKeyDown={onKeyDown}
        placeholder={`Search ${stats.memory.toLocaleString()} items…  (Ctrl+K)`}
        aria-label="Search items"
        autoComplete="off"
        spellCheck={false}
        className="w-full rounded-md border border-line bg-field px-2.5 py-2 text-[15px] outline-none focus:border-accent"
      />
      <div className="mt-1.25 min-h-3 text-[13px] text-mute" aria-live="polite">
        {count !== null && `${count.toLocaleString()} match${count === 1 ? '' : 'es'}`}
        {count > results.length && ` · showing top ${results.length}`}
      </div>

      {results.length > 0 && (
        <ul className="mt-1.5 max-h-72 overflow-y-auto rounded-md border border-line bg-field p-1 [scrollbar-color:#262a3a_transparent] [scrollbar-width:thin]">
          {results.map((result, i) => (
            <li key={result.uid} id={`result-${i}`}>
              <button
                type="button"
                onClick={() => {
                  setActive(i)
                  actions.openResult(result.uid)
                }}
                className={`flex w-full cursor-pointer items-center gap-2 rounded px-2 py-1.5 text-left hover:bg-hover ${i === active ? 'bg-hover ring-1 ring-accent/50' : ''}`}
              >
                {result.agentId ? (
                  <AgentIcon id={result.agentId} size={16} style={{ color: result.color }} />
                ) : (
                  <i className="mx-1 size-2 flex-none rounded-full" style={{ background: result.color }} />
                )}
                <span className="min-w-0">
                  <span className="block truncate text-[14px]">{result.name}</span>
                  <small className="block truncate text-[12px] text-mute">{result.context}</small>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
