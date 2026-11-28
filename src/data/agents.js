/* System definition (from the Treescura 002 map).
   `rec` is a demo record generator — replace it with live data from the backend. */

export const AUTH_LEVELS = [
  { name: 'Observe', desc: 'Can see only' },
  { name: 'Analyze', desc: 'Can analyze' },
  { name: 'Recommend', desc: 'Can recommend' },
  { name: 'Prepare', desc: 'Can prepare, awaits approval' },
  { name: 'Execute (with limits)', desc: 'Can execute within limits' },
  { name: 'Autonomous', desc: 'Fully autonomous' },
]

export const AGENTS = [
  {
    id: 'conductor', n: 1, name: 'CONDUCTOR', full: 'Conductor Agent',
    role: 'Orchestration · Routing · Lifecycle', auth: [1, 4], color: '#f59e0b', records: 260,
    fns: ['Receive & interpret events', 'Route to relevant agents', 'Manage lifecycle state', 'Handle dependencies', 'Trigger workflows', 'Escalate exceptions'],
    ins: ['New events', 'Agent requests', 'External webhooks', 'Manual triggers'],
    outs: ['Routed events', 'Triggered actions', 'State updates', 'Escalations', 'Audit log'],
    rec: ({ pick, int }) => `evt-${int(1000, 9999)} · ${pick(['lead.created', 'lead.qualified', 'viewing.booked', 'payment.received', 'webhook.whatsapp', 'unit.hold.expired', 'contract.signed'])}`,
  },
  {
    id: 'marketing', n: 2, name: 'MARKETING', full: 'Marketing Agent',
    role: 'Attribution · Campaigns · Lead Quality', auth: [1, 4], color: '#f43f5e', records: 190,
    fns: ['Campaign performance', 'Lead source & attribution', 'Lead quality analysis', 'Marketing recommendations'],
    ins: ['Lead source data', 'Campaign data', 'Conversion outcomes'],
    outs: ['Lead quality', 'Campaign ROI', 'Channel insights', 'Recommendations'],
    rec: ({ pick, int }) => `lead-${int(1000, 9999)} · ${pick(['Meta Ads', 'Google Ads', 'Website', 'WhatsApp', 'Referral', 'Brokers', 'Walk-in'])}`,
  },
  {
    id: 'sales', n: 3, name: 'SALES', full: 'Sales Agent',
    role: 'Pipeline · Follow-ups · Conversion', auth: [1, 4], color: '#3b82f6', records: 220,
    fns: ['Lead qualification', 'CRM support', 'Follow-up orchestration', 'Salesperson assistance'],
    ins: ['Qualified leads', 'Customer context', 'Inventory options'],
    outs: ['Sales tasks', 'Viewing requests', 'Pipeline updates', 'Conversion data'],
    rec: ({ pick, int }) => `followup-${int(1000, 9999)} · ${pick(['call', 'whatsapp', 'email', 'viewing invite'])}`,
  },
  {
    id: 'inventory', n: 4, name: 'INVENTORY', full: 'Inventory Agent',
    role: 'Unit Matching · Availability · Pricing', auth: [1, 4], color: '#f97316', records: 170,
    fns: ['Match units to requirements', 'Check availability', 'Pricing & payment plans', 'Unit holds (expiry)'],
    ins: ['Customer requirements', 'Inventory database', 'Project information'],
    outs: ['Matching units', 'Availability status', 'Pricing / payment plans', 'Unit hold management'],
    rec: ({ pick, int }) => `unit-${pick(['A', 'B', 'C'])}${int(100, 420)} · ${pick(['matched', 'hold', 'released', 'priced'])}`,
  },
  {
    id: 'ops', n: 5, name: 'OPERATIONS', full: 'Operations Agent',
    role: 'Client Journey · Viewings · Handover', auth: [1, 4], color: '#22c55e', records: 150,
    fns: ['Viewing coordination', 'Reservation handoffs', 'SLA monitoring', 'Operational bottlenecks', 'Handover management'],
    ins: ['Viewing requests', 'Reservation data', 'Project operations'],
    outs: ['Viewing schedule', 'Operational tasks', 'SLA alerts', 'Handover status'],
    rec: ({ pick, int }) => `viewing-${int(1000, 9999)} · ${pick(['scheduled', 'done', 'no-show', 'handover prep'])}`,
  },
  {
    id: 'finance', n: 6, name: 'FINANCE & CONTRACT', full: 'Finance & Contract Agent',
    role: 'Payments · Contracts · Collections', auth: [1, 4], color: '#8b5cf6', records: 160,
    fns: ['Payment plans & schedule', 'Payment monitoring', 'Collections', 'Contract preparation', 'Financial escalation'],
    ins: ['Reservation details', 'Customer data', 'Payment information'],
    outs: ['Payment status', 'Contract documents', 'Collections alerts', 'Financial reports'],
    rec: ({ pick, int }) => `plan-${int(1000, 9999)} · ${pick(['installment', 'invoice', 'receipt', 'collection notice'])}`,
  },
  {
    id: 'cx', n: 7, name: 'CUSTOMER EXPERIENCE', full: 'Customer Experience Agent',
    role: 'After-Sales · Support · Retention', auth: [1, 4], color: '#06b6d4', records: 140,
    fns: ['Customer service', 'Complaints & requests', 'Handover support', 'Retention & satisfaction'],
    ins: ['Closed customer data', 'Customer requests', 'Service history'],
    outs: ['Support tasks', 'Issue resolution', 'Satisfaction data', 'Retention actions'],
    rec: ({ pick, int }) => `ticket-${int(1000, 9999)} · ${pick(['request', 'complaint', 'survey', 'retention offer'])}`,
  },
  {
    id: 'headai', n: 8, name: 'HEAD AI MANAGER', full: 'Head AI Manager',
    role: 'Synthesis · Insight · Recommendations', auth: [1, 4], color: '#818cf8', records: 60,
    fns: ['Executive briefings', 'Cross-department intelligence', 'Gap detection', 'Priority identification', 'Ask anything (Text / Voice)'],
    ins: ['All agents', 'Organizational data', 'Events & KPIs', 'Guardian alerts'],
    outs: ['Daily brief', 'Strategic insights', 'Required decisions', 'Evidence & lineage'],
    rec: ({ pick, int }) => `insight-${int(100, 999)} · ${pick(['gap', 'priority', 'brief', 'forecast'])}`,
  },
  {
    id: 'guardian', n: 9, name: 'GUARDIAN', full: 'Guardian Agent (Immune System)',
    role: 'System Protection · Validation', auth: [0, 4], color: '#10b981', records: 90,
    fns: ['Monitor all agents', 'Detect anomalies', 'Validate decisions', 'Prevent loops', 'Enforce authority', 'Pause / Isolate / Escalate'],
    ins: ['All events', 'Agent actions', 'Data inconsistencies', 'Policy violations'],
    outs: ['Allow', 'Challenge', 'Escalate', 'Pause', 'Isolate', 'Audit log'],
    rec: ({ pick, int }) => `check-${int(1000, 9999)} · ${pick(['allowed', 'challenged', 'paused', 'isolated'])}`,
  },
]
