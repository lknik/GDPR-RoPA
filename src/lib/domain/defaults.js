import { makeId } from './id'
import { nowIso } from './time'

export const DEFAULT_GOVERNANCE_POLICY = {
  reviewCadence: 'annual',
  impactReviewPolicy: {
    requireReviewBeforeActivation: true
  },
  materialChangeTriggers: {
    purpose_change: true,
    new_recipient_or_disclosure: true,
    new_international_transfer: true,
    new_data_subject_category: true,
    new_special_category: true,
    significant_retention_change: true,
    new_automated_decision_or_profiling: true,
    major_system_change: true
  },
  operationsLinkPolicy: {
    allowDraftOperationChainsInDraftRopa: true,
    requireApprovedOperationChainsForRopaApproval: true
  },
  segregationOfDuties: {
    preventSelfApproval: true
  }
}

export function makeDefaultActor() {
  return {
    actor_id: makeId('actor'),
    display_name: 'Local user',
    role: 'admin'
  }
}

export function makeDefaultSettings() {
  return {
    governancePolicy: DEFAULT_GOVERNANCE_POLICY,
    actor: makeDefaultActor(),
    activeRequirementLibraryId: null,
    migratedFromV0: false
  }
}

export function makeDefaultRopaEntry() {
  const createdAt = nowIso()
  return {
    ropa_id: makeId('ropa'),
    name: '',
    description: '',
    purposes: { status: 'unknown', items: [] },
    role: 'controller',
    business_owner: { status: 'unknown', value: '' },
    process_owner: { status: 'unknown', value: '' },
    data_subject_categories: { status: 'unknown', items: [] },
    personal_data_categories: { status: 'unknown', items: [] },
    special_categories: { flag: 'unknown', details: '' },
    criminal_data: { flag: 'unknown', details: '' },
    recipients: { status: 'unknown', items: [] },
    international_transfers: { flag: 'unknown', transfer_refs: [] },
    retention_refs: [],
    security_controls_refs: [],
    linked_system_refs: [],
    linked_operation_chain_refs: [],
    linked_operation_chain_version_refs: [],
    last_reviewed_at: null,
    next_review_due_at: null,
    status: 'draft',
    approval_snapshot: null,
    governance: {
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
    },
    created_at: createdAt,
    updated_at: createdAt
  }
}

export function makeDefaultOperationStep() {
  const createdAt = nowIso()
  return {
    operation_step_id: makeId('step'),
    ropa_id: null,
    title: '',
    status: 'active',
    current_version_id: null,
    active_version_id: null,
    created_at: createdAt,
    updated_at: createdAt
  }
}

export function makeOperationStepVersion(parentObjectId, { baseVersionNumber = 0 } = {}) {
  const createdAt = nowIso()
  return {
    version_id: makeId('v'),
    parent_object_id: parentObjectId,
    version_number: baseVersionNumber + 1,
    change_summary: '',
    changed_by: null,
    changed_at: createdAt,
    effective_from: null,
    effective_to: null,
    diff_metadata: null,
    approval_state: 'draft',
    approver: null,
    approved_at: null,
    payload: {
      step_type: 'collect',
      description: '',
      input_data_categories: [],
      output_data_categories: [],
      data_source_ref: null,
      executing_system_ref: null,
      executing_party_ref: null,
      storage_location_ref: null,
      disclosure_recipient_refs: [],
      transfer_ref: null,
      retention_effect_ref: null,
      security_controls_refs: [],
      logs_telemetry_flag: null,
      status: 'active'
    }
  }
}

export function makeDefaultOperationChain() {
  const createdAt = nowIso()
  return {
    operation_chain_id: makeId('chain'),
    ropa_id: null,
    name: '',
    description: '',
    status: 'active',
    current_version_id: null,
    active_version_id: null,
    created_at: createdAt,
    updated_at: createdAt
  }
}

export function makeOperationChainVersion(parentObjectId, { baseVersionNumber = 0 } = {}) {
  const createdAt = nowIso()
  return {
    version_id: makeId('v'),
    parent_object_id: parentObjectId,
    version_number: baseVersionNumber + 1,
    change_summary: '',
    changed_by: null,
    changed_at: createdAt,
    effective_from: null,
    effective_to: null,
    diff_metadata: null,
    approval_state: 'draft',
    approver: null,
    approved_at: null,
    payload: {
      description: '',
      layout: 'linear',
      lanes: [{ lane_id: 'lane_main', name: 'Main', operations: [] }],
      default_system_refs: [],
      status: 'active'
    }
  }
}

export function makeDefaultSystemAsset() {
  const createdAt = nowIso()
  return {
    system_asset_id: makeId('sys'),
    name: '',
    asset_type: 'application',
    description: '',
    status: 'active',
    created_at: createdAt,
    updated_at: createdAt
  }
}

export function makeDefaultParty() {
  const createdAt = nowIso()
  return {
    party_id: makeId('party'),
    name: '',
    party_type: 'vendor',
    status: 'active',
    notes: '',
    created_at: createdAt,
    updated_at: createdAt
  }
}

export function makeDefaultTransfer() {
  const createdAt = nowIso()
  return {
    transfer_id: makeId('transfer'),
    name: '',
    destination: '',
    mechanism: '',
    location: '',
    hosting_regions: [],
    notes: '',
    status: 'active',
    created_at: createdAt,
    updated_at: createdAt
  }
}

export function makeDefaultRetentionRule() {
  const createdAt = nowIso()
  return {
    retention_id: makeId('retention'),
    name: '',
    rule: '',
    trigger: '',
    legal_hold_notes: '',
    status: 'active',
    created_at: createdAt,
    updated_at: createdAt
  }
}

export function makeDefaultControl() {
  const createdAt = nowIso()
  return {
    control_id: makeId('ctrl'),
    name: '',
    control_ref: '',
    description: '',
    status: 'active',
    created_at: createdAt,
    updated_at: createdAt
  }
}

export function makeDefaultTaxonomyNode() {
  const createdAt = nowIso()
  return {
    taxonomy_id: makeId('tax'),
    taxonomy_type: 'personal_data_category',
    label: '',
    parent_id: null,
    status: 'active',
    created_at: createdAt,
    updated_at: createdAt
  }
}

export function makeDefaultDpiaRef() {
  const createdAt = nowIso()
  return {
    dpia_id: makeId('dpia'),
    name: '',
    outcome: '',
    assessed_at: null,
    approved_at: null,
    notes: '',
    status: 'active',
    created_at: createdAt,
    updated_at: createdAt
  }
}

export function makeDefaultReviewTask() {
  const createdAt = nowIso()
  return {
    task_id: makeId('task'),
    task_type: 'review_due',
    status: 'open',
    due_at: null,
    created_at: createdAt,
    created_by: null,
    summary: '',
    object_refs: []
  }
}

export function makeDefaultRisk() {
  const createdAt = nowIso()
  return {
    risk_id: makeId('risk'),
    ropa_id: null,
    title: '',
    impact: 'medium',
    likelihood: 'medium',
    treatment: '',
    link_type: 'none',
    link_id: null,
    created_at: createdAt,
    updated_at: createdAt
  }
}

export function makeDefaultBreachIncident() {
  const createdAt = nowIso()
  return {
    incident_id: makeId('incident'),
    ropa_id: null,
    title: '',
    occurred_at: '',
    discovered_at: '',
    severity: 'unknown',
    summary: '',
    created_at: createdAt,
    updated_at: createdAt
  }
}

export function makeDefaultAuditEvent() {
  return {
    event_id: makeId('evt'),
    timestamp: nowIso(),
    actor_id: null,
    action_type: '',
    object_type: '',
    object_id: '',
    version_id: null,
    before_hash: null,
    after_hash: null,
    change_summary: '',
    source: 'ui'
  }
}
