import { DATA_OF, HUMAN_OF, TOOLS_OF } from '../../data/relations.js'
import { useBrainState } from '../../hooks/useBrain.js'
import AgentIcon from '../ui/AgentIcon.jsx'
import AuthorityLadder from './AuthorityLadder.jsx'
import FileList from './FileList.jsx'
import LinkList from './LinkList.jsx'
import { Badge, Chips, Note, Section, Title } from './parts.jsx'

const tierOf = (n) => (n <= 1 ? 'ORCHESTRATOR' : n >= 8 ? 'CONTROL TIER' : 'DOMAIN AGENT')

const Stat = ({ value, label }) => (
  <div className="flex-1 rounded-[7px] border border-line bg-card px-2 py-1.5">
    <b className="block text-[19px] font-semibold tabular-nums">{value.toLocaleString()}</b>
    <small className="text-[12px] tracking-[0.08em] text-mute uppercase">{label}</small>
  </div>
)

export default function AgentDetails({ group }) {
  const agent = group.spec
  const events = useBrainState((s) => s.eventCounts[group.id])
  const tools = TOOLS_OF[group.id]
  const steps = [
    `Receive: ${agent.ins.join(', ')}`,
    ...agent.fns,
    `Send: ${agent.outs.join(', ')}`,
    'Every action is validated by the Guardian and logged',
  ]

  return (
    <>
      <Title color={agent.color} mark={<AgentIcon id={agent.id} size={19} />}>{agent.full}</Title>
      <p className="mt-1.25 mb-2 text-[14.5px] text-mute">{agent.role}</p>
      <div className="mb-2.5 flex flex-wrap gap-1.5">
        <Badge ok>● ONLINE</Badge>
        <Badge>AUTHORITY A{agent.auth[0]}–A{agent.auth[1]}</Badge>
        <Badge>{tierOf(agent.n)}</Badge>
      </div>
      <div className="flex gap-2">
        <Stat value={events} label="Events handled" />
        <Stat value={group.count} label="Items in memory" />
      </div>

      <Section title="The ladder · authority">
        <AuthorityLadder range={agent.auth} color={agent.color} />
      </Section>
      <Section title="Breaks into · key functions"><Chips items={agent.fns} /></Section>
      <Section title="Builds on · inputs"><Chips items={agent.ins} /></Section>
      <Section title="Produces · outputs"><Chips items={agent.outs} /></Section>

      <Section title="Links · who it talks to">
        <LinkList groupId={group.id} />
        <Note className="mt-1.5">Click a row to jump to that node.</Note>
      </Section>

      <Section title="The human">
        <div className="flex gap-1.75 px-1.5 text-body">
          <i className="text-accent not-italic">●</i>
          <div>
            {HUMAN_OF[group.id]}
            <small className="block text-[13px] text-mute">Human workspace that receives its tasks and approvals</small>
          </div>
        </div>
      </Section>

      <Section title="Tools at the end of the chain">
        {tools.length > 0 && (
          <>
            <Note className="mb-1.25">External systems</Note>
            <Chips items={tools} />
          </>
        )}
        <Note className="mt-2 mb-1.25">Data layer</Note>
        <Chips items={DATA_OF[group.id]} />
        <Note className="mt-1.5">Mapping inferred from the Treescura groupings, edit in data/relations.js.</Note>
      </Section>

      <Section title="How it runs · derived SOP">
        <ol className="list-decimal pl-4.5 leading-[1.55] text-body">
          {steps.map((step) => <li key={step}>{step}</li>)}
        </ol>
      </Section>

      <Section title={`Files · ${group.count.toLocaleString()} items`}>
        <FileList group={group} />
      </Section>
    </>
  )
}
