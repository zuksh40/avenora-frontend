/* Demo event stream. To go live, replace `step()` with events from the backend and
   call `emit` / `onFeed` / `onStage` for each one. */
import { ALERTS, DECISIONS, INITIAL_STAGE_COUNTS, LEAD_SOURCES, TRANSITIONS } from '../data/scenarios.js'
import { legsFor } from './geometry.js'

export function createSimulation({ graph, random, isFlowOn, getLayout, onFeed, onStage, onTick, onAlert, onDecision }) {
  const particles = []
  const flash = {}
  const leads = []
  const stageCounts = [...INITIAL_STAGE_COUNTS]
  let queue = [] // delayed actions, in simulation seconds, so they pause with the stream
  let nextLeadId = 1042
  let clock = 0
  let accumulator = 0

  const colorOf = (id) => graph.byId[id].color
  const pulse = (id) => {
    flash[id] = 1
  }
  const later = (seconds, run) => queue.push({ at: clock + seconds, run })

  function emit(a, b, type, duration = 1.9) {
    if (type !== 'alert' && !isFlowOn(type)) return
    particles.push({ a, b, type, t: 0, duration: duration + random.next() * 0.7 })
  }

  function bumpStage(index) {
    stageCounts[index]++
    onStage(index, [...stageCounts])
  }

  function triggerAlert() {
    const alert = random.pick(ALERTS)
    emit('guardian', 'conductor', 'feedback', 1.4)
    emit('guardian', 'headai', 'monitor', 1.6)
    particles.push({ a: 'guardian', b: alert.agentId, type: 'alert', t: 0, duration: 1.6 })
    pulse('guardian')
    later(1.3, () => pulse(alert.agentId))
    onFeed(`⚠ ${alert.text}`, '#f87171', ['guardian', alert.agentId])
    onAlert(alert)
  }

  function addLead() {
    const source = random.pick(LEAD_SOURCES)
    const id = nextLeadId++
    leads.push({ id, step: 0, wait: random.int(1, 3) })
    emit('sources', 'conductor', 'data')
    bumpStage(0)
    graph.byId.conductor.events++
    onFeed(`Lead #${id} from ${source} → Conductor`, colorOf('conductor'), ['conductor'])
    later(0.85, () => {
      emit('conductor', 'marketing', 'command')
      graph.byId.marketing.events++
      pulse('conductor')
    })
  }

  function advanceLead(lead) {
    if (--lead.wait > 0) return
    const tr = TRANSITIONS[lead.step]
    emit(tr.from, tr.to, tr.type)
    if (tr.from !== 'conductor' && tr.to !== 'conductor') later(0.3, () => emit('conductor', tr.to, 'command', 1.4))
    emit('conductor', 'guardian', 'monitor', 1.5)
    if (random.next() < 0.3) later(1.1, () => emit(tr.to, 'conductor', 'feedback', 1.8))
    graph.byId[tr.to].events++
    graph.byId[tr.from].events++
    bumpStage(tr.stage)
    pulse(tr.to)
    onFeed(tr.text(lead.id), colorOf(tr.to), [tr.from, tr.to])
    lead.step++
    lead.wait = random.int(2, 5)
  }

  /* onDecision returns false when the same request is already waiting. */
  function requestDecision(decision) {
    if (!onDecision(decision)) return
    emit('headai', 'center', 'human', 2.2)
    pulse('headai')
    onFeed(`Decision required: ${decision.title}`, '#fb923c', ['headai', decision.agentId])
  }

  /* The Managing Director's answer travels back through the Head AI Manager. */
  function answerDecision(decision, approved) {
    emit('center', 'headai', 'human', 2.2)
    later(1.6, () => {
      emit('headai', decision.agentId, 'command', 1.8)
      pulse(decision.agentId)
    })
    const verb = approved ? 'approved' : 'rejected'
    onFeed(`Managing Director ${verb}: ${decision.title}`, approved ? '#34d399' : '#f87171', ['headai', decision.agentId])
  }

  function step() {
    if (leads.length < 16 && random.next() < 0.65) addLead()
    leads.forEach(advanceLead)
    for (let i = leads.length - 1; i >= 0; i--) if (leads[i].step >= TRANSITIONS.length) leads.splice(i, 1)

    if (random.next() < 0.05) triggerAlert()
    if (random.next() < 0.045) requestDecision(random.pick(DECISIONS))
    if (random.next() < 0.2) emit('headai', 'conductor', 'command', 2)
    if (random.next() < 0.2) emit('humans', random.pick(['sales', 'ops', 'finance', 'cx']), 'human', 2)
    if (random.next() < 0.18) emit('data', random.pick(['conductor', 'sales', 'inventory', 'finance', 'headai']), 'access', 2)
    onTick()
  }

  return {
    particles,
    flash,
    stageCounts,
    triggerAlert,
    requestDecision,
    answerDecision,
    update(elapsed) {
      clock += elapsed
      accumulator += elapsed
      while (accumulator >= 1) {
        accumulator -= 1
        step()
      }

      const due = queue.filter((job) => job.at <= clock)
      queue = queue.filter((job) => job.at > clock)
      due.forEach((job) => job.run())

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i]
        p.t += elapsed / p.duration
        const layout = getLayout()
        if (!p.relayed && p.t >= 0.5 && (layout === 'hub' || layout === 'brain') && legsFor(graph, layout, p.a, p.b).length > 1) {
          p.relayed = true
          pulse('conductor')
        }
        if (p.t >= 1) {
          pulse(p.b)
          particles.splice(i, 1)
        }
      }
    },
  }
}
