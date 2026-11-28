import { useBrainState } from '../hooks/useBrain.js'

export default function Toast() {
  const message = useBrainState((s) => s.toast)

  return (
    <div
      role="status"
      className={`pointer-events-none fixed bottom-22.5 left-1/2 z-9 -translate-x-1/2 rounded-[7px] bg-[#f1f2f8] px-3.5 py-2 text-[14.5px] font-medium text-[#0b0c12] transition-opacity duration-250 ${message ? 'opacity-100' : 'opacity-0'}`}
    >
      {message}
    </div>
  )
}
