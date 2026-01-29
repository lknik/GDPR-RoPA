function normalizeArray(value) {
  if (!Array.isArray(value)) return []
  return value
}

function sameJson(a, b) {
  try {
    return JSON.stringify(a) === JSON.stringify(b)
  } catch {
    return false
  }
}

function changed(a, b) {
  return !sameJson(a, b)
}

function collectOperationIds(payload) {
  const p = payload || {}
  if (Array.isArray(p.lanes)) {
    const out = []
    for (const l of p.lanes) {
      const ops = Array.isArray(l?.operations) ? l.operations : []
      for (const id of ops) if (typeof id === 'string') out.push(id)
    }
    return out
  }
  return Array.isArray(p.steps) ? p.steps.filter(x => typeof x === 'string') : []
}

export function diffOperationStepPayload(beforePayload, afterPayload) {
  const b = beforePayload || {}
  const a = afterPayload || {}

  const changedFields = []
  const affects = {
    recipients: false,
    transfers: false,
    retention: false,
    security_controls: false,
    data_categories: false,
    systems: false
  }

  if (changed(b.step_type, a.step_type)) changedFields.push('step_type')
  if (changed(b.description, a.description)) changedFields.push('description')

  if (changed(b.executing_system_ref, a.executing_system_ref)) {
    changedFields.push('executing_system_ref')
    affects.systems = true
  }

  if (changed(b.storage_location_ref, a.storage_location_ref)) {
    changedFields.push('storage_location_ref')
    affects.systems = true
  }

  if (changed(normalizeArray(b.disclosure_recipient_refs), normalizeArray(a.disclosure_recipient_refs))) {
    changedFields.push('disclosure_recipient_refs')
    affects.recipients = true
  }

  if (changed(b.transfer_ref, a.transfer_ref)) {
    changedFields.push('transfer_ref')
    affects.transfers = true
  }

  if (changed(b.retention_effect_ref, a.retention_effect_ref)) {
    changedFields.push('retention_effect_ref')
    affects.retention = true
  }

  if (changed(normalizeArray(b.security_controls_refs), normalizeArray(a.security_controls_refs))) {
    changedFields.push('security_controls_refs')
    affects.security_controls = true
  }

  if (changed(normalizeArray(b.input_data_categories), normalizeArray(a.input_data_categories))) {
    changedFields.push('input_data_categories')
    affects.data_categories = true
  }

  if (changed(normalizeArray(b.output_data_categories), normalizeArray(a.output_data_categories))) {
    changedFields.push('output_data_categories')
    affects.data_categories = true
  }

  return { changedFields, affects }
}

export function diffOperationChainPayload(beforePayload, afterPayload) {
  const b = beforePayload || {}
  const a = afterPayload || {}
  const changedFields = []
  const affects = {
    recipients: false,
    transfers: false,
    retention: false,
    security_controls: false,
    data_categories: false,
    systems: false
  }

  if (changed(b.description, a.description)) changedFields.push('description')
  if (changed(b.layout, a.layout)) changedFields.push('layout')
  if (changed(normalizeArray(b.default_system_refs), normalizeArray(a.default_system_refs))) {
    changedFields.push('default_system_refs')
    affects.systems = true
  }
  if (changed(collectOperationIds(b), collectOperationIds(a)) || changed(normalizeArray(b.lanes), normalizeArray(a.lanes))) {
    changedFields.push('operations')
    affects.recipients = true
    affects.transfers = true
    affects.retention = true
    affects.security_controls = true
    affects.data_categories = true
    affects.systems = true
  }

  return { changedFields, affects }
}
