import { LuChevronDown } from 'react-icons/lu'
import { iconByName } from '../../config/icons.js'
import { useBrain, useBrainState } from '../../hooks/useBrain.js'
import Box from '../ui/Box.jsx'
import ResizablePanel from '../ui/ResizablePanel.jsx'

/* One collapsible card in the dock. Its title, icon and colours come from inbox-widgets.json. */
export default function Widget({ config, count, children }) {
  const { actions } = useBrain()
  const open = useBrainState((s) => s.widgetsOpen[config.id])
  const Icon = iconByName(config.icon)

  return (
    <ResizablePanel
      id={config.id}
      corner="bottom-right"
      label={`Resize ${config.title}`}
      collapsed={!open}
      // a chosen height may still shrink so the widgets never overflow the column
      className={`pointer-events-auto relative ${open ? 'min-h-32 shrink' : 'flex-none'}`}
    >
      <Box as="section" aria-label={config.title} className="flex min-h-0 flex-1 flex-col overflow-hidden">
        <button
          type="button"
          aria-expanded={open}
          onClick={() => actions.toggleWidget(config.id)}
          className="flex flex-none cursor-pointer items-center gap-2 px-3 py-2.5 text-[12px] font-semibold tracking-[0.12em] uppercase hover:bg-white/5"
        >
          <Icon size={16} aria-hidden="true" />
          {config.title}
          <span className={`min-w-5 rounded-full px-1.5 text-center text-[12px] leading-5 tracking-normal tabular-nums ${count ? config.badgeClass : 'bg-white/10 text-mute'}`}>
            {count}
          </span>
          <LuChevronDown size={16} aria-hidden="true" className={`ml-auto text-mute ${open ? 'rotate-180' : ''}`} />
        </button>
        {open && (
          // the bottom padding keeps the last button clear of the resize grip
          <div className="min-h-0 flex-1 overflow-y-auto border-t border-line p-2 pb-4 [scrollbar-color:#262a3a_transparent] [scrollbar-width:thin]">
            {children}
          </div>
        )}
      </Box>
    </ResizablePanel>
  )
}
