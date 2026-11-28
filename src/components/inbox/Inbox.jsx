import { useBrain, useBrainState } from '../../hooks/useBrain.js'
import Box from '../ui/Box.jsx'
import AlertList from './AlertList.jsx'
import ApprovalList from './ApprovalList.jsx'

/* One openable panel for everything that needs a person: approvals and alerts. */
export default function Inbox() {
  const { actions } = useBrain()
  const open = useBrainState((s) => s.sidePanel === 'inbox')
  const tab = useBrainState((s) => s.inboxTab)
  const approvals = useBrainState((s) => s.approvals.length)
  const alerts = useBrainState((s) => s.alerts.length)
  const total = approvals + alerts

  const tabs = [
    ['approvals', 'Approvals', approvals],
    ['alerts', 'Alerts', alerts],
  ]

  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        aria-label={`Inbox, ${total} waiting`}
        onClick={() => actions.setSidePanel(open ? null : 'inbox')}
        className="fixed top-4 right-30 z-5 flex cursor-pointer items-center gap-2 rounded-[3px] border-[1.5px] border-white/30 bg-field px-3 py-1.75 text-[14px] font-semibold tracking-[0.14em] hover:bg-[#15161f] aria-expanded:border-white max-md:top-17"
      >
        INBOX
        {total > 0 && (
          <span className={`min-w-5 rounded-full px-1.5 text-center text-[12px] leading-5 tracking-normal tabular-nums ${alerts > 0 ? 'bg-red-500 text-white' : 'bg-accent text-[#0b0c12]'}`}>
            {total}
          </span>
        )}
      </button>

      {open && (
        <Box as="aside" aria-label="Inbox" className="fixed top-15 right-4 z-4 flex max-h-[calc(100dvh-170px)] w-80 flex-col text-[14px] max-md:top-28 max-md:left-3 max-md:max-h-[calc(100dvh-128px)] max-md:w-auto">
          <div role="tablist" className="flex gap-1 border-b border-line p-2">
            {tabs.map(([id, label, count]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={tab === id}
                onClick={() => actions.openInbox(id)}
                className="flex-1 cursor-pointer rounded-md py-1.5 font-medium text-soft hover:text-white aria-selected:bg-[#f1f2f8] aria-selected:text-[#0b0c12]"
              >
                {label} ({count})
              </button>
            ))}
          </div>
          <div className="overflow-y-auto p-2 [scrollbar-color:#262a3a_transparent] [scrollbar-width:thin]">
            {tab === 'approvals' ? <ApprovalList /> : <AlertList />}
          </div>
        </Box>
      )}
    </>
  )
}
