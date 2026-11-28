import LinkList from './LinkList.jsx'
import { Badge, Chips, Note, Section, Title } from './parts.jsx'

export default function SystemDetails({ group }) {
  return (
    <>
      <Title color={group.color} mark="●">{group.name}</Title>
      <p className="mt-1.25 mb-2 text-[14.5px] text-mute">{group.count} items in this group</p>
      <Badge ok>● CONNECTED</Badge>
      <Section title="Members"><Chips items={group.members.map((m) => m.name)} /></Section>
      <Section title="Links · who it talks to">
        <LinkList groupId={group.id} />
        <Note className="mt-1.5">Click a row to jump to that node.</Note>
      </Section>
    </>
  )
}
