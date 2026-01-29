import { makeId } from './id'

function asArray(v) {
  return Array.isArray(v) ? v : []
}

export function normalizeFlowPayload(payload) {
  const p = payload && typeof payload === 'object' ? { ...payload } : {}

  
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
