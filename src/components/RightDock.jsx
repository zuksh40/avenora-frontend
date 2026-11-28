import ControlPanel from './ControlPanel.jsx'
import EventFeed from './EventFeed.jsx'

/* The right column: the menu on top and the event stream under it. The menu scrolls when
   the two don't fit, and the stream stays at the bottom when the menu is closed. */
export default function RightDock() {
  return (
    // the column itself lets clicks through to the graph; only its panels take them
    <div className="pointer-events-none fixed top-15 right-4 bottom-8.5 z-7 flex flex-col items-end gap-2 max-md:top-28 max-md:bottom-8 max-md:left-3 max-md:items-stretch">
      <ControlPanel />
      <EventFeed />
    </div>
  )
}
