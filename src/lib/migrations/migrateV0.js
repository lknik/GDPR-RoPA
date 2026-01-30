import {
  makeDefaultRopaEntry,
  makeDefaultOperationChain,
  makeOperationChainVersion,
  makeDefaultRisk,
  makeDefaultBreachIncident
} from '../domain/defaults'
import { stableIdFrom, makeId } from '../domain/id'
import { addYearsIso } from '../domain/time'

function normalizeStatus(value) {
  if (value === 'some' || value === 'none' || value === 'unknown') return value
  return 'unknown'
}

function normalizeListField(section) {
  const status = normalizeStatus(section?.status)
  const items = Array.isArray(section?.items) ? section.items.map(v => String(v || '').trim()).filter(Boolean) : []
  return { status, items }
}

export function migrateFromV0Snapshot(persisted) {
  const processingActivities = Array.isArray(persisted?.processingActivities)
    ? persisted.processingActivities
    : (persisted?.processingActivity ? [persisted.processingActivity] : [])

  const created = {
    ropaEntries: [],
    chains: [],
    chainVersions: [],
    risks: [],
    breachIncidents: []
  }

  for (const pa of processingActivities) {
    const ropa = makeDefaultRopaEntry()
    ropa.ropa_id = typeof pa?.id === 'string' ? stableIdFrom('ropa', pa.id) : makeId('ropa')
    ropa.name = typeof pa?.activityName === 'string' ? pa.activityName : (typeof pa?.name === 'string' ? pa.name : '')
    ropa.role = pa?.role === 'processor' || pa?.role === 'joint' ? pa.role : 'controller'
    ropa.purposes = normalizeListField(pa?.purposes)

    const ds = pa?.categories?.dataSubjects
    const pd = pa?.categories?.personalData
    ropa.data_subject_categories = normalizeListField(ds)
    ropa.personal_data_categories = normalizeListField(pd)

    
    
    ropa.recipients = normalizeListField(pa?.recipients)
    const transfersStatus = normalizeStatus(pa?.transfers?.status)
    ropa.international_transfers.flag = transfersStatus === 'some' ? 'yes' : (transfersStatus === 'none' ? 'no' : 'unknown')

    const createdAt = typeof pa?.createdAt === 'string' ? pa.createdAt : null
    const updatedAt = typeof pa?.updatedAt === 'string' ? pa.updatedAt : null
    ropa.created_at = createdAt || ropa.created_at
    ropa.updated_at = updatedAt || ropa.updated_at

    
    ropa.last_reviewed_at = updatedAt || createdAt || ropa.created_at
    ropa.next_review_due_at = addYearsIso(ropa.last_reviewed_at, 1)

    
    const chain = makeDefaultOperationChain()
    chain.operation_chain_id = stableIdFrom('chain', ropa.ropa_id)
    chain.ropa_id = ropa.ropa_id
    chain.name = ropa.name ? `Operations for ${ropa.name}` : 'Operations (draft)'
    chain.description = 'Draft operations chain created during v0 migration.'

    const chainVersion = makeOperationChainVersion(chain.operation_chain_id, { baseVersionNumber: 0 })
    chainVersion.payload.description = chain.description
    chainVersion.payload.layout = 'linear'
    chainVersion.payload.lanes = [{ lane_id: 'lane_main', name: 'Main', operations: [] }]
    chainVersion.approval_state = 'draft'
    chain.current_version_id = chainVersion.version_id
    chain.active_version_id = null

    ropa.linked_operation_chain_refs = [chain.operation_chain_id]
    ropa.linked_operation_chain_version_refs = [chainVersion.version_id]

    created.ropaEntries.push(ropa)
    created.chains.push(chain)
    created.chainVersions.push(chainVersion)
  }

  
  const v0Risks = Array.isArray(persisted?.risks) ? persisted.risks : []
  for (const r of v0Risks) {
    if (!r || typeof r !== 'object') continue
    const risk = makeDefaultRisk()
    risk.risk_id = typeof r.id === 'string' ? r.id : makeId('risk')
    risk.title = typeof r.title === 'string' ? r.title : (typeof r.name === 'string' ? r.name : '')
    risk.impact = r.impact || 'medium'
    risk.likelihood = r.likelihood || 'medium'
    risk.treatment = typeof r.treatment === 'string' ? r.treatment : ''
    risk.link_type = typeof r.linkType === 'string' ? r.linkType : 'none'
    risk.link_id = typeof r.linkId === 'string' ? r.linkId : null
    risk.created_at = typeof r.createdAt === 'string' ? r.createdAt : risk.created_at
    risk.updated_at = risk.created_at

    const paId = typeof r.processingActivityId === 'string' ? r.processingActivityId : null
    risk.ropa_id = paId ? stableIdFrom('ropa', paId) : null
    created.risks.push(risk)
  }

  const v0Incidents = Array.isArray(persisted?.breachIncidents) ? persisted.breachIncidents : []
  for (const i of v0Incidents) {
    if (!i || typeof i !== 'object') continue
    const incident = makeDefaultBreachIncident()
    incident.incident_id = typeof i.id === 'string' ? i.id : makeId('incident')
    incident.title = typeof i.title === 'string' ? i.title : ''
    incident.occurred_at = typeof i.occurredAt === 'string' ? i.occurredAt : ''
    incident.discovered_at = typeof i.discoveredAt === 'string' ? i.discoveredAt : ''
    incident.severity = i.severity || 'unknown'
    incident.summary = typeof i.summary === 'string' ? i.summary : ''
    incident.created_at = typeof i.createdAt === 'string' ? i.createdAt : incident.created_at
    incident.updated_at = incident.created_at

    const paId = typeof i.processingActivityId === 'string' ? i.processingActivityId : null
    incident.ropa_id = paId ? stableIdFrom('ropa', paId) : null
    created.breachIncidents.push(incident)
  }

  return created
}
