import { useBrain, useBrainState } from '../hooks/useBrain.js'

const VISIBLE_UNDOS = 3 // older ones still take effect on time

/* Short messages at the bottom of the screen, including the chance to undo an answer. */
export default function Toast() {
  const { actions } = useBrain()
  const message = useBrainState((s) => s.toast)
  const undos = useBrainState((s) => s.undos)

  return (
    <div className="pointer-events-none fixed bottom-30 left-1/2 z-9 flex w-max max-w-[calc(100vw-24px)] -translate-x-1/2 flex-col items-center gap-2">
      <div aria-live="polite" className="flex max-w-full flex-col items-center gap-2">
        {undos.slice(-VISIBLE_UNDOS).map((item) => (
          <div key={item.id} className="pointer-events-auto relative flex w-96 max-w-full animate-rise items-center gap-3 overflow-hidden rounded-[7px] bg-[#f1f2f8] py-2 pr-2 pl-3.5 text-[14px] font-medium text-[#0b0c12] shadow-xl shadow-black/50">
            <span className="min-w-0 flex-1 truncate" title={item.label}>{item.label}</span>
            <button type="button" onClick={() => actions.undo(item.id)} className="flex-none cursor-pointer rounded-[5px] bg-[#0b0c12] px-3 py-1 text-[13px] font-semibold text-white hover:bg-[#262a3a]">
              Undo
            </button>
            {/* shrinks over the time left to take it back */}
            <i className="absolute bottom-0 left-0 h-0.75 w-full origin-left animate-countdown bg-accent" style={{ animationDuration: `${item.duration}ms` }} />
          </div>
        ))}
      </div>
      <div
        role="status"
        className={`rounded-[7px] bg-[#f1f2f8] px-3.5 py-2 text-[14.5px] font-medium text-[#0b0c12] transition-opacity duration-250 ${message ? 'opacity-100' : 'opacity-0'}`}
      >
        {message}
      </div>
    </div>
  )
}
