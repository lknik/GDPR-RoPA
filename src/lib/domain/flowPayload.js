import { makeId } from './id'

function asArray(v) {
  return Array.isArray(v) ? v : []
}

export function normalizeFlowPayload(payload) {
  const p = payload && typeof payload === 'object' ? { ...payload } : {}

  
  
  if (!Array.isArray(p.lanes) && Array.isArray(p.nodes)) {
    const nodes = p.nodes
      .map(n => {
        if (!n || typeof n !== 'object') return null
        const opId = typeof n.operation_step_id === 'string' ? n.operation_step_id : null
        if (!opId) return null
        const x = typeof n.x === 'number' ? n.x : 0
        const y = typeof n.y === 'number' ? n.y : 0
        return { id: n.id, opId, x, y }
      })
      .filter(Boolean)

    const byNodeId = Object.fromEntries(nodes.filter(n => typeof n.id === 'string').map(n => [n.id, n.opId]))

    const ordered = nodes
      .slice()
      .sort((a, b) => (a.x - b.x) || (a.y - b.y) || String(a.opId).localeCompare(String(b.opId)))
      .map(n => n.opId)

    const operations = Array.from(new Set(ordered)).filter(Boolean)

    const edges = Array.isArray(p.edges) ? p.edges : []
    const connections = []
    for (const e of edges) {
      if (!e || typeof e !== 'object') continue
      const fromNode = typeof e.from === 'string' ? e.from : null
      const toNode = typeof e.to === 'string' ? e.to : null
      const from = fromNode ? byNodeId[fromNode] : null
      const to = toNode ? byNodeId[toNode] : null
      if (!from || !to || from === to) continue
      connections.push({ from, to, kind: 'data_flow' })
    }

    return {
      ...p,
      layout: p.layout === 'parallel' ? 'parallel' : 'linear',
      lanes: [{ lane_id: 'lane_main', name: 'Main', operations }],
      connections
    }
  }

  
  if (Array.isArray(p.lanes)) {
    const lanes = p.lanes
      .map(l => {
        if (!l || typeof l !== 'object') return null
        const lane_id = typeof l.lane_id === 'string' ? l.lane_id : makeId('lane')
        const name = typeof l.name === 'string' ? l.name : 'Lane'
        const operations = asArray(l.operations)
          .map(x => (typeof x === 'string' ? x : null))
          .filter(Boolean)
        return { lane_id, name, operations }
      })
      .filter(Boolean)

    return {
      ...p,
      layout: p.layout === 'parallel' ? 'parallel' : 'linear',
      lanes: lanes.length > 0 ? lanes : [{ lane_id: 'lane_main', name: 'Main', operations: [] }]
    }
  }

  
  const steps = asArray(p.steps)
    .map(x => (typeof x === 'string' ? x : (x && typeof x === 'object' && typeof x.step_id === 'string' ? x.step_id : null)))
    .filter(Boolean)

  return {
    ...p,
    layout: 'linear',
    lanes: [{ lane_id: 'lane_main', name: 'Main', operations: steps }]
  }
}

export function collectOperationIdsFromFlowPayload(payload) {
  const p = normalizeFlowPayload(payload)
  const out = []
  for (const lane of asArray(p.lanes)) {
    for (const opId of asArray(lane.operations)) {
      if (typeof opId === 'string') out.push(opId)
    }
  }
  return out
}
