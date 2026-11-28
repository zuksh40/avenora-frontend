import { AUTH_LEVELS } from '../../data/agents.js'

export default function AuthorityLadder({ range: [min, max], color }) {
  return (
    <ol>
      {AUTH_LEVELS.map((level, i) => {
        const active = i >= min && i <= max
        return (
          <li
            key={level.name}
            className={`mb-0.5 flex items-baseline gap-2 border-l-3 px-2 py-1.25 ${active ? 'bg-[#10121c] text-[#d6d9ea]' : 'border-[#1b1e2b] bg-[#0b0c13] text-dim'}`}
            style={active ? { borderColor: color } : undefined}
          >
            <b className="w-7 text-[13px]" style={active ? { color } : undefined}>A{i}</b>
            <span className="w-32 text-[14px] font-semibold">{level.name}</span>
            <em className="flex-1 text-[13px] not-italic">{level.desc}</em>
          </li>
        )
      })}
    </ol>
  )
}
