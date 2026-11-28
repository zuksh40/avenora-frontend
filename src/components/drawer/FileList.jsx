import { useState } from 'react'
import { useBrain } from '../../hooks/useBrain.js'

const VISIBLE_PER_SECTION = 40

export default function FileList({ group }) {
  const { actions } = useBrain()
  const [filter, setFilter] = useState('')
  const q = filter.trim().toLowerCase()

  const sections = group.folders
    .map((folder) => ({
      folder,
      items: group.members.filter((m) => m.type === 'file' && m.folder === folder && m.name.toLowerCase().includes(q)),
    }))
    .filter((section) => section.items.length > 0)

  return (
    <>
      <input
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        placeholder="Filter this agent's files…"
        aria-label="Filter this agent's files"
        autoComplete="off"
        className="mb-1.5 w-full rounded-md border border-line bg-field px-2.25 py-1.75 text-[14.5px] outline-none focus:border-accent"
      />
      {sections.length === 0 && <p className="px-2 py-1 text-[13px] text-mute">No matching items</p>}
      {sections.map(({ folder, items }) => (
        <div key={folder.name}>
          <div className="mt-2.25 mb-0.75 flex justify-between text-[12.5px] font-semibold tracking-[0.1em] uppercase">
            <span style={{ color: folder.fcol }}>{folder.name}</span>
            <em className="text-mute not-italic">{items.length}</em>
          </div>
          {items.slice(0, VISIBLE_PER_SECTION).map((item) => (
            <button
              key={item.uid}
              type="button"
              onClick={() => actions.flyTo(item.uid)}
              className="block w-full cursor-pointer rounded border-l-2 border-transparent px-2 py-1 text-left text-[14px] wrap-break-word text-[#c4c8dc] hover:border-accent hover:bg-hover"
            >
              {item.name}
            </button>
          ))}
          {items.length > VISIBLE_PER_SECTION && (
            <p className="px-2 py-1 text-[13px] text-mute">+ {items.length - VISIBLE_PER_SECTION} more — refine the search</p>
          )}
        </div>
      ))}
    </>
  )
}
