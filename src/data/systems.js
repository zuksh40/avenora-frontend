/* Non-agent groups. Each item is [name, glyph]. */
export const SYSTEMS = [
  {
    id: 'sources', name: 'LEAD SOURCES', color: '#7dd3fc', type: 'source',
    items: [['Meta Ads', 'M'], ['Google Ads', 'G'], ['Website', 'W'], ['WhatsApp', 'Wa'], ['Referral', 'R'], ['Brokers', 'B'], ['Walk-in / Call', '☎'], ['Other', '…']],
  },
  {
    id: 'tools', name: 'EXTERNAL TOOLS', color: '#60a5fa', type: 'tool',
    items: [['CRM', 'C'], ['Email', '@'], ['WhatsApp', 'Wa'], ['Calendar', '31'], ['Property Data', 'P'], ['Payments', '$'], ['Documents', 'D'], ['Maps', '⌖'], ['Telephony (11Labs)', 'T'], ['Marketing APIs', 'A'], ['Other', '…']],
  },
  {
    id: 'data', name: 'DATA LAYER', color: '#94a3b8', type: 'store',
    items: [['Transactional DB', 'T'], ['CRM (System of Record)', 'C'], ['Inventory DB', 'I'], ['Document Storage', 'D'], ['Knowledge Base (RAG)', 'K'], ['Analytics DB', 'A'], ['Event Log', 'E'], ['Audit Log', 'L']],
  },
  {
    id: 'humans', name: 'HUMAN WORKSPACES', color: '#fb923c', type: 'human',
    items: [['Salesperson'], ['Operations Team'], ['Finance Team'], ['Customer Service'], ['Executive (MD)']],
  },
  {
    id: 'lifecycle', name: 'CUSTOMER LIFECYCLE', color: '#f0abfc', type: 'stage',
    items: [['Lead'], ['Qualified'], ['Inventory Match'], ['Viewing'], ['Reservation'], ['Contract'], ['Payment'], ['Handover'], ['After-Sales']],
  },
]

export const STAGES = SYSTEMS.find((s) => s.id === 'lifecycle').items.map(([name]) => name)

/* Placement order on the circle / hex layouts. */
export const GROUP_ORDER = ['sources', 'conductor', 'marketing', 'sales', 'inventory', 'ops', 'finance', 'cx', 'lifecycle', 'humans', 'data', 'guardian', 'headai', 'tools']
