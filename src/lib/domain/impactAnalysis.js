function asArray(v) {
  return Array.isArray(v) ? v : []
}

function collectOperationIds(payload) {
  const lanes = Array.isArray(payload?.lanes) ? payload.lanes : null
  if (lanes) {
    const out = []
    for (const l of lanes) {
      const ops = Array.isArray(l?.operations) ? l.operations : []
      for (const id of ops) if (typeof id === 'string') out.push(id)
    }
    return out
  }
  return asArray(payload?.steps).filter(x => typeof x === 'string')
}

function stepIdFromRef(stepRef) {
  if (typeof stepRef === 'string') return stepRef
  if (stepRef && typeof stepRef === 'object') {
    if (typeof stepRef.step_id === 'string') return stepRef.step_id
    if (typeof stepRef.operation_step_id === 'string') return stepRef.operation_step_id
  }
  return null
}

export function impactedRopasForChain(chainId, ropaEntries) {
  return asArray(ropaEntries).filter(r => asArray(r?.linked_operation_chain_refs).includes(chainId))
}

export function impactedRopasForStep(stepId, { ropaEntries, chainsById, chainVersionsById }) {
  const impacted = []

  for (const ropa of asArray(ropaEntries)) {
    const chainIds = asArray(ropa?.linked_operation_chain_refs)
    let hit = false
    for (const chainId of chainIds) {
      const chain = chainsById?.[chainId]
      if (!chain) continue
      const activeV = chain.active_version_id ? chainVersionsById?.[chain.active_version_id] : null
      if (!activeV || activeV.approval_state !== 'approved') continue
      const steps = collectOperationIds(activeV.payload)
      if (steps.some(s => stepIdFromRef(s) === stepId)) {
        hit = true
        break
      }
    }
    if (hit) impacted.push(ropa)
  }

  return impacted
}

export function affectsToRopaFields(affects) {
  const out = []
  if (affects?.recipients) out.push('recipients')
  if (affects?.transfers) out.push('international_transfers')
  if (affects?.retention) out.push('retention_refs')
  if (affects?.security_controls) out.push('security_controls_refs')
  if (affects?.data_categories) out.push('data_subject_categories', 'personal_data_categories')
  if (affects?.systems) out.push('linked_system_refs')
  return out
}
