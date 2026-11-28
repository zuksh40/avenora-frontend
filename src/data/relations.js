/* Mapping inferred from the Treescura groupings. */
export const HUMAN_OF = {
  conductor: 'Executive (MD)', marketing: 'Salesperson', sales: 'Salesperson',
  inventory: 'Operations Team', ops: 'Operations Team', finance: 'Finance Team',
  cx: 'Customer Service', headai: 'Executive (MD)', guardian: 'Executive (MD)',
}

export const TOOLS_OF = {
  conductor: ['CRM', 'Email', 'WhatsApp', 'Calendar', 'Payments', 'Documents'],
  marketing: ['Meta Ads', 'Google Ads', 'Marketing APIs', 'WhatsApp'],
  sales: ['CRM', 'WhatsApp', 'Email', 'Telephony (11Labs)'],
  inventory: ['Property Data', 'Documents'],
  ops: ['Calendar', 'Maps', 'WhatsApp'],
  finance: ['Payments', 'Documents', 'Email'],
  cx: ['WhatsApp', 'Email', 'Telephony (11Labs)'],
  headai: ['Documents', 'Email'],
  guardian: [],
}

export const DATA_OF = {
  conductor: ['Event Log', 'Transactional DB'],
  marketing: ['Analytics DB', 'CRM (System of Record)'],
  sales: ['CRM (System of Record)', 'Event Log'],
  inventory: ['Inventory DB', 'Knowledge Base (RAG)'],
  ops: ['Transactional DB', 'Event Log'],
  finance: ['Transactional DB', 'Document Storage'],
  cx: ['CRM (System of Record)', 'Knowledge Base (RAG)'],
  headai: ['Analytics DB', 'Event Log', 'Knowledge Base (RAG)'],
  guardian: ['Audit Log', 'Event Log'],
}
