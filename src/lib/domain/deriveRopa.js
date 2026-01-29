function asArray(v) {
  return Array.isArray(v) ? v : []
}

function addToSet(set, value) {
  if (value === null || value === undefined) return
  const s = String(value).trim()
  if (!s) return
  set.add(s)
}

function collectOperationIdsFromFlow(payload) {
  const lanes = Array.isArray(payload?.lanes) ? payload.lanes : null
  if (lanes) {
    const out = []
    for (const l of lanes) {
      const ops = Array.isArray(l?.operations) ? l.operations : []
      for (const id of ops) if (typeof id === 'string') out.push(id)
    }
    return out
  }
  return Array.isArray(payload?.steps) ? payload.steps.filter(x => typeof x === 'string') : []
}

export function deriveRopaFromOperations({ ropa, chainsById, chainVersionsById, stepsById, stepVersionsById }) {
  const derived = {
    systems: new Set(),
    parties: new Set(),
    recipients: new Set(),
    transfers: new Set(),
    retentions: new Set(),
    controls: new Set(),
    data_categories: new Set(),
    chain_versions_used: []
  }

  const chainIds = asArray(ropa?.linked_operation_chain_refs)
  for (const chainId of chainIds) {
    const chain = chainsById?.[chainId]
    if (!chain) continue
    const activeVersionId = chain.active_version_id || null
    const v = activeVersionId ? chainVersionsById?.[activeVersionId] : null
    if (!v || v.approval_state !== 'approved') continue

    derived.chain_versions_used.push(v.version_id)

    for (const stepId of collectOperationIdsFromFlow(v.payload)) {
      if (!stepId) continue
      const step = stepsById?.[stepId]
      if (!step) continue
      const stepVersionId = step.active_version_id || null
      const sv = stepVersionId ? stepVersionsById?.[stepVersionId] : null
      if (!sv || sv.approval_state !== 'approved') continue
      const p = sv.payload || {}

      addToSet(derived.systems, p.executing_system_ref)
      addToSet(derived.systems, p.storage_location_ref)
      addToSet(derived.parties, p.executing_party_ref)
      for (const r of asArray(p.disclosure_recipient_refs)) addToSet(derived.recipients, r)
      addToSet(derived.transfers, p.transfer_ref)
      addToSet(derived.retentions, p.retention_effect_ref)
      for (const c of asArray(p.security_controls_refs)) addToSet(derived.controls, c)
      for (const c of asArray(p.input_data_categories)) addToSet(derived.data_categories, c)
      for (const c of asArray(p.output_data_categories)) addToSet(derived.data_categories, c)
    }
  }

  return {
    chain_versions_used: derived.chain_versions_used,
    systems: Array.from(derived.systems),
    parties: Array.from(derived.parties),
    recipients: Array.from(derived.recipients),
    transfers: Array.from(derived.transfers),
    retentions: Array.from(derived.retentions),
    controls: Array.from(derived.controls),
    data_categories: Array.from(derived.data_categories)
  }
}
