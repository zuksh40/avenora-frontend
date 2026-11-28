/* Which agent is responsible for each lifecycle stage, in STAGES order.
   Inferred from the simulation's hand-offs. */
export const STAGE_OWNERS = ['conductor', 'marketing', 'inventory', 'ops', 'ops', 'finance', 'finance', 'ops', 'cx']

const percent = (part, whole) => (whole ? Math.min(100, Math.round((part / whole) * 100)) : 0)

/* Conversion between neighbouring stages, and where the most leads are lost. */
export function analyseFunnel(counts) {
  const steps = counts.map((count, i) => ({
    count,
    fromPrevious: i ? percent(count, counts[i - 1]) : null,
    fromFirst: percent(count, counts[0]),
    lost: i ? Math.max(0, counts[i - 1] - count) : 0,
  }))
  const worst = steps.reduce((best, step, i) => (step.lost > steps[best].lost ? i : best), 0)
  return { steps, worst }
}
