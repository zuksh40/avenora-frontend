/* Scripted content used by the demo simulation. */
export const LEAD_SOURCES = ['Meta Ads', 'Google Ads', 'Website', 'WhatsApp', 'Referral', 'Brokers', 'Walk-in / Call']

export const INITIAL_STAGE_COUNTS = [142, 96, 71, 54, 38, 29, 24, 19, 15]

export const TRANSITIONS = [
  { from: 'marketing', to: 'sales', stage: 1, type: 'data', text: (id) => `Lead #${id} qualified → Sales (CRM updated)` },
  { from: 'sales', to: 'inventory', stage: 2, type: 'data', text: (id) => `Lead #${id} requirements → Inventory matching units` },
  { from: 'inventory', to: 'ops', stage: 3, type: 'data', text: (id) => `Units held for #${id} → Operations schedules viewing` },
  { from: 'ops', to: 'finance', stage: 4, type: 'data', text: (id) => `Viewing done, #${id} reserved → Finance` },
  { from: 'finance', to: 'conductor', stage: 5, type: 'feedback', text: (id) => `Contract signed for #${id} → state updated` },
  { from: 'finance', to: 'cx', stage: 6, type: 'data', text: (id) => `Payment received #${id} → Customer Experience` },
  { from: 'conductor', to: 'ops', stage: 7, type: 'command', text: (id) => `Handover of #${id} routed to Operations` },
  { from: 'ops', to: 'cx', stage: 8, type: 'data', text: (id) => `#${id} handed over → After-Sales support begins` },
]

export const ALERTS = [
  { agentId: 'sales', severity: 'medium', text: 'Guardian paused a follow-up loop in Sales Agent' },
  { agentId: 'inventory', severity: 'medium', text: 'Guardian challenged a price outside policy (Inventory)' },
  { agentId: 'finance', severity: 'high', text: 'Guardian isolated a payment-plan change pending approval' },
  { agentId: 'marketing', severity: 'low', text: 'Guardian flagged inconsistent lead attribution (Marketing)' },
  { agentId: 'conductor', severity: 'low', text: 'Guardian blocked a duplicate trigger (Conductor)' },
]

export const DECISIONS = [
  {
    agentId: 'sales',
    title: 'Discount above 5% needs approval',
    why: 'The requested discount is higher than the limit Sales can apply on its own.',
    impact: 'The offer stays on hold until you decide.',
  },
  {
    agentId: 'inventory',
    title: 'Unit hold extension requested by Sales',
    why: 'The current hold on the unit is about to expire.',
    impact: 'Without an extension the unit goes back to available stock.',
  },
  {
    agentId: 'finance',
    title: 'Collections escalation on overdue plan',
    why: 'An installment on a payment plan is overdue.',
    impact: 'Approving moves the plan to the escalation process.',
  },
  {
    agentId: 'marketing',
    title: 'Campaign budget shift recommended',
    why: 'Lead quality differs between the running campaigns.',
    impact: 'Approving moves budget toward the stronger campaign.',
  },
]
