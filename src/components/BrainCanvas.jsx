import { useEffect, useRef } from 'react'
import { useBrain } from '../hooks/useBrain.js'

export default function BrainCanvas() {
  const ref = useRef(null)
  const { attach } = useBrain()

  useEffect(() => attach(ref.current), [attach])

  return <canvas ref={ref} className="fixed inset-0 block size-full cursor-grab touch-none data-dragging:cursor-grabbing" />
}
