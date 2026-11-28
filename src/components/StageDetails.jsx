import { STAGE_OWNERS } from '../data/funnel.js'
import { STAGES } from '../data/systems.js'
import { useBrain } from '../hooks/useBrain.js'
import { shortName } from './drawer/shortName.js'
import AgentIcon from './ui/AgentIcon.jsx'

const Row = ({ label, value, tone = '' }) => (
  <div className="flex justify-between gap-3 py-0.75">
    <dt className="text-mute">{label}</dt>
    <dd className={`font-medium tabular-nums ${tone}`}>{value}</dd>
  </div>
)

/* The card that opens above a funnel stage. */
export default function StageDetails({ index, steps, isWorst, onClose }) {
  const { actions, graph } = useBrain()
  const step = steps[index]
  const owner = graph.byId[STAGE_OWNERS[index]]

  return (
    <div className="absolute bottom-full left-1/2 mb-2 w-80 -translate-x-1/2 rounded-[10px] border border-line bg-field/97 p-3 text-[14px] shadow-xl shadow-black/50">
      <div className="flex items-center justify-between">
        <h2 className="text-[16px] font-semibold">{index + 1}. {STAGES[index]}</h2>
        <button type="button" aria-label="Close stage details" onClick={onClose} className="cursor-pointer px-1 text-lg leading-none text-mute hover:text-white">×</button>
      </div>
      <dl className="mt-1.5">
        <Row label="In this stage" value={step.count} />
        {index > 0 && <Row label={`From ${STAGES[index - 1]}`} value={`${step.fromPrevious}%`} />}
        {index > 0 && <Row label="Did not get here" value={step.lost} tone={isWorst ? 'text-red-400' : ''} />}
        <Row label={`From first ${STAGES[0].toLowerCase()}`} value={`${step.fromFirst}%`} />
      </dl>
      {isWorst && <p className="mt-1 text-[13px] text-red-400">This step loses more leads than any other.</p>}
      <button
        type="button"
        onClick={() => {
          onClose()
          actions.enterFocus(owner.id)
        }}
        className="mt-2 flex w-full cursor-pointer items-center justify-center gap-2 rounded-md border border-line bg-card py-1.75 text-[13px] font-medium hover:border-white/30"
        style={{ color: owner.color }}
      >
        <AgentIcon id={owner.id} size={15} />
        Open {shortName(owner)} agent
      </button>
    </div>
  )
}
