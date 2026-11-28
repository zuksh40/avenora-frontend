import { useRef } from 'react'
import { useBrain, useBrainState } from '../../hooks/useBrain.js'
import CornerHandle from './CornerHandle.jsx'

/* Wraps a panel so it can be resized from a corner. The outer box takes the real size and
   position (className); the inner one is zoomed, which scales the text and everything else.
   Position classes must stay off the zoomed box, because zoom would scale them too. */
export default function ResizablePanel({ id, corner, label, collapsed = false, className = '', children }) {
  const { actions } = useBrain()
  const { width, height, scale } = useBrainState((s) => s.panels[id])
  const ref = useRef(null)

  return (
    <div ref={ref} className={`flex flex-col max-md:w-auto! ${className}`} style={{ width, height: collapsed ? undefined : (height ?? undefined) }}>
      <div className="flex min-h-0 flex-1 flex-col" style={{ zoom: scale }}>
        {children}
      </div>
      {!collapsed && (
        <CornerHandle
          corner={corner}
          label={label}
          getSize={() => ({ width: ref.current.offsetWidth, height: ref.current.offsetHeight })}
          onResize={(size) => actions.resizePanel(id, size)}
          onReset={() => actions.resetPanel(id)}
        />
      )}
    </div>
  )
}
