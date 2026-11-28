import { useBrainState } from '../hooks/useBrain.js'
import Box from './ui/Box.jsx'

export default function EventFeed() {
  const feed = useBrainState((s) => s.feed)
  const running = useBrainState((s) => s.running)
  const focused = useBrainState((s) => s.focusId !== null)
  if (focused) return null

  return (
    <Box className="fixed bottom-8.5 left-5.5 z-3 w-105 px-3 py-2.5 text-[14px] max-md:hidden">
      <div className="mb-1.5 flex items-center justify-between text-[12px] font-medium tracking-[0.12em] text-mute uppercase">
        <span>Event stream</span>
        <span className={`flex items-center gap-1.25 ${running ? 'text-live' : ''}`}>
          <i className={`size-1.5 rounded-full bg-current ${running ? 'animate-blink' : ''}`} />
          {running ? 'Live · simulated' : 'Paused'}
        </span>
      </div>
      <ul>
        {feed.map((item) => (
          <li key={item.id} className="flex animate-rise gap-1.75 py-[2.5px] leading-[1.35] text-[#c4c8dc]">
            <i className="mt-1.25 size-1.5 flex-none rounded-full" style={{ background: item.color }} />
            <span className="min-w-0 flex-1 truncate" title={item.text}>{item.text}</span>
            <time className="flex-none text-dim tabular-nums">{item.time}</time>
          </li>
        ))}
      </ul>
    </Box>
  )
}
