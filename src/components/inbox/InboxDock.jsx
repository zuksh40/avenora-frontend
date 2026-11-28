import CONFIG from '../../config/inbox-widgets.json'
import { useBrainState } from '../../hooks/useBrain.js'
import EventFeed from '../EventFeed.jsx'
import AlertList from './AlertList.jsx'
import ApprovalList from './ApprovalList.jsx'
import Widget from './Widget.jsx'

const LISTS = { approvals: ApprovalList, alerts: AlertList }

/* The left column: everything that needs a person, with the event stream at the bottom.
   One column means a panel that grows pushes the others instead of covering them.
   The agent drawer takes this spot in focus view. */
export default function InboxDock() {
  const approvals = useBrainState((s) => s.approvals.length)
  const alerts = useBrainState((s) => s.alerts.length)
  const focused = useBrainState((s) => s.focusId !== null)
  const menuOpen = useBrainState((s) => s.sidePanel !== null)
  if (focused) return null

  const counts = { approvals, alerts }

  return (
    // on phones the menu covers the same area, so the column steps aside while it is open
    <div className={`pointer-events-none fixed top-21 bottom-8.5 left-4 z-3 flex flex-col items-start gap-2 text-[14px] max-md:top-28 max-md:right-3 max-md:bottom-24 max-md:left-3 max-md:items-stretch ${menuOpen ? 'max-md:hidden' : ''}`}>
      {CONFIG.widgets.map((config) => {
        const List = LISTS[config.id]
        return (
          <Widget key={config.id} config={config} count={counts[config.id]}>
            <List emptyText={config.emptyText} />
          </Widget>
        )
      })}
      <EventFeed />
    </div>
  )
}
