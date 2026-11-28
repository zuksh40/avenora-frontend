import { useBrainState } from '../hooks/useBrain.js'
import Box from './ui/Box.jsx'
import ResizablePanel from './ui/ResizablePanel.jsx'

export default function EventFeed() {
  const feed = useBrainState((s) => s.feed)
  const running = useBrainState((s) => s.running)

  return (
    <ResizablePanel id="feed" corner="top-right" label="Resize Event stream" className="pointer-events-auto relative mt-auto min-h-24 shrink max-md:hidden">
      <Box className="flex min-h-0 flex-1 flex-col px-3 py-2.5 text-[14px]">
        <div className="mb-1.5 flex flex-none items-center justify-between pr-3 text-[12px] font-medium tracking-[0.12em] text-mute uppercase">
          <span>Event stream</span>
          <span className={`flex items-center gap-1.25 ${running ? 'text-live' : ''}`}>
            <i className={`size-1.5 rounded-full bg-current ${running ? 'animate-blink' : ''}`} />
            {running ? 'Live · simulated' : 'Paused'}
          </span>
        </div>
        {/* newest at the bottom: older lines are cut off at the top, and a taller panel shows more of them */}
        <ul className="flex min-h-0 flex-1 flex-col justify-end overflow-hidden">
          {feed.map((item) => (
            <li key={item.id} className="flex flex-none animate-rise gap-1.75 py-[2.5px] leading-[1.35] text-[#c4c8dc]">
              <i className="mt-1.25 size-1.5 flex-none rounded-full" style={{ background: item.color }} />
              <span className="min-w-0 flex-1 truncate" title={item.text}>{item.text}</span>
              <time className="flex-none text-dim tabular-nums">{item.time}</time>
            </li>
          ))}
        </ul>
      </Box>
    </ResizablePanel>
  )
}
