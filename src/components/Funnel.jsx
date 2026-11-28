import { Fragment, useState } from 'react'
import { analyseFunnel } from '../data/funnel.js'
import { STAGES } from '../data/systems.js'
import { useBrainState } from '../hooks/useBrain.js'
import StageDetails from './StageDetails.jsx'
import Box from './ui/Box.jsx'

export default function Funnel() {
  const counts = useBrainState((s) => s.stages)
  const flashing = useBrainState((s) => s.flashingStages)
  const focused = useBrainState((s) => s.focusId !== null)
  const [selected, setSelected] = useState(null)
  if (focused) return null // the agent switcher takes this spot

  const { steps, worst } = analyseFunnel(counts)

  /* Sits between the two columns so it never overlaps them. */
  return (
    <div className="pointer-events-none fixed right-[calc(var(--right-width)+32px)] bottom-8.5 left-[calc(var(--left-width)+32px)] z-6 flex justify-center max-[1280px]:hidden">
      <Box className="pointer-events-auto relative w-full max-w-240 px-2 py-1.5">
        {selected !== null && <StageDetails index={selected} steps={steps} isWorst={selected === worst} onClose={() => setSelected(null)} />}

        <p className="mb-1 px-1 text-[12px] text-mute">
          Biggest drop:{' '}
          <b className="font-medium text-red-400">
            {STAGES[worst - 1]} → {STAGES[worst]} (−{steps[worst]?.lost})
          </b>
        </p>

        <div className="flex items-stretch">
          {steps.map((step, i) => (
            <Fragment key={STAGES[i]}>
              {i > 0 && (
                <span
                  title={`${step.fromPrevious}% of ${STAGES[i - 1]} reach ${STAGES[i]}`}
                  className={`flex w-9 flex-none max-[1500px]:w-5 max-[1400px]:hidden flex-col items-center justify-center text-[11px] leading-tight tabular-nums ${i === worst ? 'font-semibold text-red-400' : 'text-dim'}`}
                >
                  {step.fromPrevious}%<span aria-hidden="true">›</span>
                </span>
              )}
              <button
                type="button"
                aria-expanded={selected === i}
                onClick={() => setSelected(selected === i ? null : i)}
                className={`flex min-w-0 flex-1 cursor-pointer flex-col items-center rounded-md border border-transparent px-0.5 py-0.5 transition-transform duration-250 hover:bg-white/5 aria-expanded:border-white/40 ${i === worst ? 'bg-red-500/10' : ''} ${flashing[i] ? '-translate-y-0.75' : ''}`}
              >
                <b className={`text-lg leading-6 font-semibold tabular-nums ${flashing[i] ? 'text-accent' : ''}`}>{step.count}</b>
                <small className="text-center text-[11px] leading-tight text-mute max-[1500px]:text-[10px]">{STAGES[i]}</small>
              </button>
            </Fragment>
          ))}
        </div>
      </Box>
    </div>
  )
}
