import { FLOWS, FLOW_TYPES } from '../../data/flows.js'
import { useBrain } from '../../hooks/useBrain.js'
import { shortName } from './shortName.js'

export default function LinkList({ groupId }) {
  const { actions, graph } = useBrain()
  const rows = FLOWS.filter((f) => f.a === groupId || f.b === groupId)

  return (
    <ul>
      {rows.map((flow) => {
        const outgoing = flow.a === groupId
        const other = outgoing ? flow.b : flow.a
        const type = FLOW_TYPES[flow.type]
        // the Managing Director has no drawer of its own
        const Row = other === 'center' ? 'div' : 'button'
        return (
          <li key={`${flow.a}-${flow.b}-${flow.label}`}>
            <Row
              {...(Row === 'button' && { type: 'button', onClick: () => actions.enterFocus(other) })}
              className="flex w-full items-start gap-1.75 rounded-[5px] px-1.5 py-1.25 text-left leading-[1.35] text-body enabled:cursor-pointer enabled:hover:bg-hover"
            >
              <i className="w-3.5 flex-none text-center not-italic" style={{ color: type.color }}>{outgoing ? '→' : '←'}</i>
              <span>
                {other === 'center' ? 'Managing Director' : shortName(graph.byId[other])}
                <small className="block text-[13px] text-mute">{flow.label} · {type.name}</small>
              </span>
            </Row>
          </li>
        )
      })}
    </ul>
  )
}
