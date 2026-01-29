function isNonEmptyString(v) {
  return typeof v === 'string' && v.trim().length > 0
}

function normalizeStatus(v) {
  if (v === 'some' || v === 'none' || v === 'unknown') return v
  return 'unknown'
}

function normalizeYesNoUnknown(v) {
  if (v === 'yes' || v === 'no' || v === 'unknown') return v
  return 'unknown'
}

function hasList(section) {
  const status = normalizeStatus(section?.status)
  const items = Array.isArray(section?.items) ? section.items : []
  if (status === 'unknown') return { ok: false, why: 'status' }
  if (status === 'none') return { ok: true }
  return { ok: items.length > 0, why: items.length > 0 ? null : 'items' }
}

export function validateRopaForSave(ropa) {
  const warnings = []

  if (!isNonEmptyString(ropa?.name)) warnings.push({ field: 'name', message: 'Name is empty' })

  return { ok: true, errors: [], warnings }
}

export function validateRopaForApproval(ropa, { chainsById, chainVersionsById } = {}) {
  const errors = []
  const warnings = []

  if (!isNonEmptyString(ropa?.ropa_id)) errors.push({ field: 'ropa_id', message: 'Missing ropa_id' })
  if (!isNonEmptyString(ropa?.name)) errors.push({ field: 'name', message: 'Name is required' })
  if (!isNonEmptyString(ropa?.description)) warnings.push({ field: 'description', message: 'Description is empty' })

  if (!['controller', 'processor', 'joint'].includes(ropa?.role)) errors.push({ field: 'role', message: 'Role must be set' })

  if (!isNonEmptyString(ropa?.business_owner?.value) || normalizeStatus(ropa?.business_owner?.status) !== 'some') {
    errors.push({ field: 'business_owner', message: 'Business owner is required' })
  }

  if (!isNonEmptyString(ropa?.process_owner?.value) || normalizeStatus(ropa?.process_owner?.status) !== 'some') {
    errors.push({ field: 'process_owner', message: 'Process owner is required' })
  }

  const purposes = hasList(ropa?.purposes)
  if (!purposes.ok) errors.push({ field: 'purposes', message: purposes.why === 'status' ? 'Purposes status is required' : 'At least one purpose is required' })

  const ds = hasList(ropa?.data_subject_categories)
  if (!ds.ok) errors.push({ field: 'data_subject_categories', message: ds.why === 'status' ? 'Data subject categories status is required' : 'At least one data subject category is required' })

  const pd = hasList(ropa?.personal_data_categories)
  if (!pd.ok) errors.push({ field: 'personal_data_categories', message: pd.why === 'status' ? 'Personal data categories status is required' : 'At least one personal data category is required' })

  const rec = hasList(ropa?.recipients)
  if (!rec.ok) errors.push({ field: 'recipients', message: rec.why === 'status' ? 'Recipients status is required' : 'Add at least one recipient or set status to None' })

  const transfersFlag = normalizeYesNoUnknown(ropa?.international_transfers?.flag)
  if (transfersFlag === 'unknown') errors.push({ field: 'international_transfers.flag', message: 'Transfers flag must be set' })
  if (transfersFlag === 'yes') {
    const refs = Array.isArray(ropa?.international_transfers?.transfer_refs) ? ropa.international_transfers.transfer_refs : []
    if (refs.length === 0) errors.push({ field: 'international_transfers.transfer_refs', message: 'Add at least one transfer record reference' })
  }

  const retentionRefs = Array.isArray(ropa?.retention_refs) ? ropa.retention_refs : []
  if (retentionRefs.length === 0) errors.push({ field: 'retention_refs', message: 'Add at least one retention rule reference' })

  const controlRefs = Array.isArray(ropa?.security_controls_refs) ? ropa.security_controls_refs : []
  if (controlRefs.length === 0) errors.push({ field: 'security_controls_refs', message: 'Add at least one security control reference' })

  const chainRefs = Array.isArray(ropa?.linked_operation_chain_refs) ? ropa.linked_operation_chain_refs : []
  if (chainRefs.length === 0) errors.push({ field: 'linked_operation_chain_refs', message: 'Link at least one operation chain' })
  for (const chainId of chainRefs) {
    const chain = chainsById?.[chainId]
    if (!chain) {
      errors.push({ field: 'linked_operation_chain_refs', message: `Linked chain not found: ${chainId}` })
      continue
    }
    const active = chain.active_version_id ? chainVersionsById?.[chain.active_version_id] : null
    if (!active || active.approval_state !== 'approved') {
      errors.push({ field: 'linked_operation_chain_refs', message: `Chain must have an approved active version: ${chain.name || chainId}` })
    }
  }

  if (!isNonEmptyString(ropa?.last_reviewed_at)) warnings.push({ field: 'last_reviewed_at', message: 'Last reviewed date is empty' })
  if (!isNonEmptyString(ropa?.next_review_due_at)) warnings.push({ field: 'next_review_due_at', message: 'Next review due date is empty' })

  return { ok: errors.length === 0, errors, warnings }
}
