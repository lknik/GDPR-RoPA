
export function normalizeOpObject(obj) {
  if (!obj || typeof obj !== 'object') return obj
  if (!('active_version_id' in obj)) obj.active_version_id = null
  if (!('ropa_id' in obj)) obj.ropa_id = null
  return obj
}

export function normalizeRopaObject(obj) {
  if (!obj || typeof obj !== 'object') return obj

  if (!Array.isArray(obj.linked_operation_chain_refs)) obj.linked_operation_chain_refs = []
  if (!Array.isArray(obj.linked_operation_chain_version_refs)) obj.linked_operation_chain_version_refs = []
  if (!('approval_snapshot' in obj)) obj.approval_snapshot = null

  if (!obj.purposes || typeof obj.purposes !== 'object') {
    obj.purposes = { status: 'unknown', items: [] }
  }
  if (!obj.data_subject_categories || typeof obj.data_subject_categories !== 'object') {
    obj.data_subject_categories = { status: 'unknown', items: [] }
  }
  if (!obj.personal_data_categories || typeof obj.personal_data_categories !== 'object') {
    obj.personal_data_categories = { status: 'unknown', items: [] }
  }
  if (!obj.recipients || typeof obj.recipients !== 'object') {
    obj.recipients = { status: 'unknown', items: [] }
  }
  if (!obj.international_transfers || typeof obj.international_transfers !== 'object') {
    obj.international_transfers = { flag: 'unknown', transfer_refs: [] }
  }
  if (!Array.isArray(obj.international_transfers.transfer_refs)) {
    obj.international_transfers.transfer_refs = []
  }
  if (!Array.isArray(obj.retention_refs)) obj.retention_refs = []
  if (!Array.isArray(obj.security_controls_refs)) obj.security_controls_refs = []
  if (!Array.isArray(obj.linked_system_refs)) obj.linked_system_refs = []

  if (!obj.business_owner || typeof obj.business_owner !== 'object') {
    obj.business_owner = { status: 'unknown', value: '' }
  }
  if (!obj.process_owner || typeof obj.process_owner !== 'object') {
    obj.process_owner = { status: 'unknown', value: '' }
  }
  if (!obj.special_categories || typeof obj.special_categories !== 'object') {
    obj.special_categories = { flag: 'unknown', details: '' }
  }
  if (!obj.criminal_data || typeof obj.criminal_data !== 'object') {
    obj.criminal_data = { flag: 'unknown', details: '' }
  }

  if (!obj.governance || typeof obj.governance !== 'object') {
    obj.governance = {
      scope_notes: '',
      data_volume_scale: 'unknown',
      frequency: 'unknown',
      data_source_types: [],
      automated_decision_making: { flag: 'unknown', description: '' },
      profiling: { flag: 'unknown', description: '' },
      lawful_basis_refs: [],
      dpia_required: { flag: 'unknown' },
      dpia_refs: [],
      related_policies_refs: []
    }
  }
  if (!obj.governance.automated_decision_making) {
    obj.governance.automated_decision_making = { flag: 'unknown', description: '' }
  }
  if (!obj.governance.profiling) {
    obj.governance.profiling = { flag: 'unknown', description: '' }
  }
  if (!obj.governance.dpia_required) {
    obj.governance.dpia_required = { flag: 'unknown' }
  }
  if (!Array.isArray(obj.governance.dpia_refs)) {
    obj.governance.dpia_refs = []
  }

  return obj
}
