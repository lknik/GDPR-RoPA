import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import { ropaGapEngine } from '../lib/ropa/ropaGapEngine'
import { SUPPORTED_GDPR_LIBRARY_VERSION } from '../lib/supportedRequirements'
import { safeJsonParse } from '../lib/domain/parse'
import { normalizeStatus, normalizeStringArray, mergeContact } from '../lib/domain/normalize'
import { nowIso } from '../lib/domain/time'
import { makeId } from '../lib/domain/id'
import { downloadJson } from '../lib/ui/download'

const STORAGE_KEY = 'copperleaf-audit-desk:v0'

function makeDefaultProcessingActivity() {
  return {
    id: null,
    createdAt: nowIso(),
    updatedAt: nowIso(),
    activityName: '',
    role: 'controller',

    contacts: {
      controller: { name: '', email: '', address: '' },
      processor: { name: '', email: '', address: '' },
      jointControllers: { status: 'unknown', entries: [] },
      controllersOnBehalfOf: { status: 'unknown', entries: [] },
      representative: { status: 'unknown', name: '', email: '', address: '' },
      dpo: { status: 'unknown', name: '', email: '', address: '' }
    },

    purposes: { status: 'unknown', items: [] },

    categories: {
      dataSubjects: { status: 'unknown', items: [] },
      personalData: { status: 'unknown', items: [] },
      processingCategories: { status: 'unknown', items: [] }
    },

    recipients: { status: 'unknown', items: [] },
    transfers: { status: 'unknown', locations: [], safeguards: '' },
    retention: { status: 'unknown', timeLimits: '' },
    security: { status: 'unknown', generalDescription: '' },

    lawfulBasis: { status: 'unknown', items: [] }
  }
}

function hydrateProcessingActivity(raw) {
  const pa = makeDefaultProcessingActivity()
  if (!raw || typeof raw !== 'object') return pa

  if (typeof raw.id === 'string') pa.id = raw.id
  if (typeof raw.createdAt === 'string') pa.createdAt = raw.createdAt
  if (typeof raw.updatedAt === 'string') pa.updatedAt = raw.updatedAt

  if (typeof raw.activityName === 'string') pa.activityName = raw.activityName
  else if (typeof raw.name === 'string') pa.activityName = raw.name

  if (raw.role === 'controller' || raw.role === 'processor' || raw.role === 'joint') pa.role = raw.role

  
  if (raw.contacts && typeof raw.contacts === 'object') {
    mergeContact(pa.contacts.controller, raw.contacts.controller)
    mergeContact(pa.contacts.processor, raw.contacts.processor)

    pa.contacts.jointControllers.status = normalizeStatus(raw.contacts.jointControllers?.status)
    pa.contacts.jointControllers.entries = Array.isArray(raw.contacts.jointControllers?.entries)
      ? raw.contacts.jointControllers.entries.map(e => ({
          name: typeof e?.name === 'string' ? e.name : '',
          email: typeof e?.email === 'string' ? e.email : '',
          address: typeof e?.address === 'string' ? e.address : ''
        }))
      : []

    pa.contacts.controllersOnBehalfOf.status = normalizeStatus(raw.contacts.controllersOnBehalfOf?.status)
    pa.contacts.controllersOnBehalfOf.entries = Array.isArray(raw.contacts.controllersOnBehalfOf?.entries)
      ? raw.contacts.controllersOnBehalfOf.entries.map(e => ({
          name: typeof e?.name === 'string' ? e.name : '',
          email: typeof e?.email === 'string' ? e.email : '',
          address: typeof e?.address === 'string' ? e.address : ''
        }))
      : []

    pa.contacts.representative.status = normalizeStatus(raw.contacts.representative?.status)
    if (raw.contacts.representative && typeof raw.contacts.representative === 'object') {
      if (typeof raw.contacts.representative.name === 'string') pa.contacts.representative.name = raw.contacts.representative.name
      if (typeof raw.contacts.representative.email === 'string') pa.contacts.representative.email = raw.contacts.representative.email
      if (typeof raw.contacts.representative.address === 'string') pa.contacts.representative.address = raw.contacts.representative.address
    }

    pa.contacts.dpo.status = normalizeStatus(raw.contacts.dpo?.status)
    if (raw.contacts.dpo && typeof raw.contacts.dpo === 'object') {
      if (typeof raw.contacts.dpo.name === 'string') pa.contacts.dpo.name = raw.contacts.dpo.name
      if (typeof raw.contacts.dpo.email === 'string') pa.contacts.dpo.email = raw.contacts.dpo.email
      if (typeof raw.contacts.dpo.address === 'string') pa.contacts.dpo.address = raw.contacts.dpo.address
    }
  }

  
  if (raw.purposes && typeof raw.purposes === 'object') {
    pa.purposes.status = normalizeStatus(raw.purposes.status)
    pa.purposes.items = normalizeStringArray(raw.purposes.items)
  } else if (typeof raw.purpose === 'string' && raw.purpose.trim()) {
    pa.purposes.status = 'some'
    pa.purposes.items = [raw.purpose.trim()]
  }

  
  if (raw.categories && typeof raw.categories === 'object') {
    pa.categories.dataSubjects.status = normalizeStatus(raw.categories.dataSubjects?.status)
    pa.categories.dataSubjects.items = normalizeStringArray(raw.categories.dataSubjects?.items)

    pa.categories.personalData.status = normalizeStatus(raw.categories.personalData?.status)
    pa.categories.personalData.items = normalizeStringArray(raw.categories.personalData?.items)

    pa.categories.processingCategories.status = normalizeStatus(raw.categories.processingCategories?.status)
    pa.categories.processingCategories.items = normalizeStringArray(raw.categories.processingCategories?.items)
  }

  
  if (raw.recipients && typeof raw.recipients === 'object') {
    pa.recipients.status = normalizeStatus(raw.recipients.status)
    pa.recipients.items = normalizeStringArray(raw.recipients.items)
  }

  
  if (raw.transfers && typeof raw.transfers === 'object') {
    pa.transfers.status = normalizeStatus(raw.transfers.status)
    pa.transfers.locations = normalizeStringArray(raw.transfers.locations)
    if (typeof raw.transfers.safeguards === 'string') pa.transfers.safeguards = raw.transfers.safeguards
  }

  
  if (raw.retention && typeof raw.retention === 'object') {
    pa.retention.status = normalizeStatus(raw.retention.status)
    if (typeof raw.retention.timeLimits === 'string') pa.retention.timeLimits = raw.retention.timeLimits
  }

  
  if (raw.security && typeof raw.security === 'object') {
    pa.security.status = normalizeStatus(raw.security.status)
    if (typeof raw.security.generalDescription === 'string') pa.security.generalDescription = raw.security.generalDescription
  }

  
  if (raw.lawfulBasis && typeof raw.lawfulBasis === 'object') {
    pa.lawfulBasis.status = normalizeStatus(raw.lawfulBasis.status)
    pa.lawfulBasis.items = normalizeStringArray(raw.lawfulBasis.items)
  }

  return pa
}

function hydrateProcessingActivities(persisted) {
  
  if (Array.isArray(persisted?.processingActivities) && persisted.processingActivities.length > 0) {
    const list = persisted.processingActivities.map(hydrateProcessingActivity)

    for (const pa of list) {
      if (!pa.id) pa.id = makeId('pa')
      if (!pa.updatedAt) pa.updatedAt = pa.createdAt || nowIso()
    }

    const activeId = typeof persisted.activeProcessingActivityId === 'string' ? persisted.activeProcessingActivityId : null
    const resolvedActiveId = list.some(a => a.id === activeId) ? activeId : list[0].id
    return { list, activeId: resolvedActiveId }
  }

  
  if (persisted?.processingActivity && typeof persisted.processingActivity === 'object') {
    const pa = hydrateProcessingActivity(persisted.processingActivity)
    pa.id = pa.id || makeId('pa')
    pa.updatedAt = pa.updatedAt || pa.createdAt || nowIso()
    return { list: [pa], activeId: pa.id }
  }

  
  const pa = makeDefaultProcessingActivity()
  pa.id = makeId('pa')
  pa.updatedAt = pa.createdAt
  return { list: [pa], activeId: pa.id }
}

function hydrateRisks(raw) {
  if (!Array.isArray(raw)) return []
  return raw
    .map(r => {
      if (!r || typeof r !== 'object') return null

      
      if (typeof r.title === 'string') {
        return {
          id: typeof r.id === 'string' ? r.id : makeId('risk'),
          title: r.title,
          impact: r.impact || 'medium',
          likelihood: r.likelihood || 'medium',
          treatment: typeof r.treatment === 'string' ? r.treatment : '',
          linkType: r.linkType || 'none',
          linkId: r.linkId || null,
          processingActivityId: typeof r.processingActivityId === 'string' ? r.processingActivityId : null,
          createdAt: typeof r.createdAt === 'string' ? r.createdAt : nowIso()
        }
      }

      
      if (typeof r.name === 'string') {
        return {
          id: typeof r.id === 'string' ? r.id : makeId('risk'),
          title: r.name,
          impact: r.impact || 'medium',
          likelihood: r.likelihood || 'medium',
          treatment: typeof r.treatment === 'string' ? r.treatment : '',
          linkType: Array.isArray(r.linkedRequirements) && r.linkedRequirements.length > 0 ? 'requirement' : 'none',
          linkId: Array.isArray(r.linkedRequirements) && r.linkedRequirements.length > 0 ? r.linkedRequirements[0] : null,
          processingActivityId: typeof r.processingActivityId === 'string' ? r.processingActivityId : null,
          createdAt: nowIso()
        }
      }

      return null
    })
    .filter(Boolean)
}

function hydrateBreachIncidents(raw) {
  if (!Array.isArray(raw)) return []
  return raw
    .map(i => {
      if (!i || typeof i !== 'object') return null
      return {
        id: typeof i.id === 'string' ? i.id : makeId('incident'),
        title: typeof i.title === 'string' ? i.title : '',
        occurredAt: typeof i.occurredAt === 'string' ? i.occurredAt : '',
        discoveredAt: typeof i.discoveredAt === 'string' ? i.discoveredAt : '',
        summary: typeof i.summary === 'string' ? i.summary : '',
        severity: i.severity === 'low' || i.severity === 'medium' || i.severity === 'high' ? i.severity : 'unknown',
        processingActivityId: typeof i.processingActivityId === 'string' ? i.processingActivityId : null,
        createdAt: typeof i.createdAt === 'string' ? i.createdAt : nowIso()
      }
    })
    .filter(Boolean)
}

function buildAuditBundle({
  processingActivity,
  ropaGaps,
  risks,
  breachIncidents,
  processingActivities,
  activeProcessingActivityId,
  ropaGapsByActivityId
}) {
  return {
    exportMetadata: {
      exportType: 'GDPR Audit Bundle',
      supportedLibraryVersion: SUPPORTED_GDPR_LIBRARY_VERSION,
      createdAt: processingActivity?.createdAt || null,
      exportedAt: nowIso()
    },
    activeProcessingActivityId: activeProcessingActivityId || null,
    processingActivity,
    processingActivities: Array.isArray(processingActivities) ? processingActivities : [processingActivity],
    ropaGaps,
    ropaGapsByActivityId: ropaGapsByActivityId || null,
    risks,
    breachIncidents
  }
}

export const useStore = defineStore('gdpr', () => {
  const persisted = safeJsonParse(localStorage.getItem(STORAGE_KEY) || '')

  const hydratedActivities = hydrateProcessingActivities(persisted)

  const processingActivities = ref(hydratedActivities.list)
  const activeProcessingActivityId = ref(hydratedActivities.activeId)

  const processingActivity = computed(() => {
    const found = processingActivities.value.find(a => a.id === activeProcessingActivityId.value)
    return found || processingActivities.value[0]
  })

  const risks = ref(hydrateRisks(persisted?.risks))

  const breachIncidents = ref(hydrateBreachIncidents(persisted?.breachIncidents))

  
  if (processingActivities.value.length === 1) {
    const onlyId = processingActivities.value[0].id
    for (const r of risks.value) {
      if (!r.processingActivityId) r.processingActivityId = onlyId
    }
    for (const i of breachIncidents.value) {
      if (!i.processingActivityId) i.processingActivityId = onlyId
    }
  }

  const ropaGaps = computed(() => ropaGapEngine(processingActivity.value))
  const ropaGapCount = computed(() => ropaGaps.value.length)

  const activeRisks = computed(() => {
    return risks.value.filter(r => r.processingActivityId === processingActivity.value.id)
  })

  const activeRiskCount = computed(() => activeRisks.value.length)

  const activeBreachIncidents = computed(() => {
    return breachIncidents.value.filter(i => i.processingActivityId === processingActivity.value.id)
  })

  const activeBreachIncidentCount = computed(() => activeBreachIncidents.value.length)

  const requirementStatusById = computed(() => {
    const status = {}

    const gapIds = new Set(ropaGaps.value.map(g => g.requirementId))
    for (const id of gapIds) status[id] = 'gap'

    
    
    const lawfulBasisStatus = processingActivity.value?.lawfulBasis?.status
    const lawfulBasisItems = Array.isArray(processingActivity.value?.lawfulBasis?.items)
      ? processingActivity.value.lawfulBasis.items
      : []
    const lawfulBasisOk = lawfulBasisStatus === 'none' || lawfulBasisStatus === 'some'
    const lawfulBasisSomeOk = lawfulBasisStatus !== 'some' || lawfulBasisItems.length > 0
    const hasLawfulBasisFacts = lawfulBasisOk && lawfulBasisSomeOk

    const secStatus = processingActivity.value?.security?.status
    const secText = processingActivity.value?.security?.generalDescription
    const hasSecurityFacts =
      (secStatus === 'none' || secStatus === 'some') && (secStatus !== 'some' || (secText || '').trim().length > 0)

    for (const id of [
      'GDPR:Art6(1)(a)#1',
      'GDPR:Art6(1)(b)#1',
      'GDPR:Art6(1)(c)#1',
      'GDPR:Art6(1)(d)#1',
      'GDPR:Art6(1)(e)#1',
      'GDPR:Art6(1)(f)#1'
    ]) {
      if (!status[id]) status[id] = hasLawfulBasisFacts ? 'unblocked' : 'blocked'
    }

    for (const id of [
      'GDPR:Art32(1)(a)#1',
      'GDPR:Art32(1)(b)#1',
      'GDPR:Art32(1)(c)#1',
      'GDPR:Art32(1)(d)#1',
      'GDPR:Art32(2)#1',
      'GDPR:Art32(4)#1'
    ]) {
      if (!status[id]) status[id] = hasSecurityFacts ? 'unblocked' : 'blocked'
    }

    return status
  })

  function addRisk(riskInput) {
    const risk = {
      id: makeId('risk'),
      title: (riskInput?.title || '').trim(),
      impact: riskInput?.impact || 'medium',
      likelihood: riskInput?.likelihood || 'medium',
      treatment: (riskInput?.treatment || '').trim(),
      linkType: riskInput?.linkType || 'none',
      linkId: riskInput?.linkId || null,
      processingActivityId: processingActivity.value.id,
      createdAt: nowIso()
    }

    risks.value.push(risk)
    return risk
  }

  function updateRisk(riskId, patch) {
    const idx = risks.value.findIndex(r => r.id === riskId)
    if (idx < 0) return false
    risks.value[idx] = { ...risks.value[idx], ...patch }
    return true
  }

  function removeRisk(riskId) {
    const idx = risks.value.findIndex(r => r.id === riskId)
    if (idx < 0) return false
    risks.value.splice(idx, 1)
    return true
  }

  function addBreachIncident(input) {
    const incident = {
      id: makeId('incident'),
      title: (input?.title || '').trim(),
      occurredAt: input?.occurredAt || '',
      discoveredAt: input?.discoveredAt || '',
      summary: (input?.summary || '').trim(),
      severity: input?.severity || 'unknown',
      processingActivityId: processingActivity.value.id,
      createdAt: nowIso()
    }
    breachIncidents.value.push(incident)
    return incident
  }

  function createProcessingActivity({ activityName, role } = {}) {
    const pa = makeDefaultProcessingActivity()
    pa.id = makeId('pa')
    pa.createdAt = nowIso()
    pa.updatedAt = pa.createdAt
    pa.activityName = typeof activityName === 'string' ? activityName : ''
    if (role === 'controller' || role === 'processor' || role === 'joint') pa.role = role

    processingActivities.value.push(pa)
    activeProcessingActivityId.value = pa.id
    return pa
  }

  function setActiveProcessingActivity(id) {
    if (processingActivities.value.some(a => a.id === id)) activeProcessingActivityId.value = id
  }

  function removeProcessingActivity(id) {
    if (processingActivities.value.length <= 1) return false
    const idx = processingActivities.value.findIndex(a => a.id === id)
    if (idx < 0) return false

    processingActivities.value.splice(idx, 1)
    if (activeProcessingActivityId.value === id) {
      activeProcessingActivityId.value = processingActivities.value[0].id
    }

    
    return true
  }

  function updateBreachIncident(incidentId, patch) {
    const idx = breachIncidents.value.findIndex(i => i.id === incidentId)
    if (idx < 0) return false
    breachIncidents.value[idx] = { ...breachIncidents.value[idx], ...patch }
    return true
  }

  function removeBreachIncident(incidentId) {
    const idx = breachIncidents.value.findIndex(i => i.id === incidentId)
    if (idx < 0) return false
    breachIncidents.value.splice(idx, 1)
    return true
  }

  function resetAll() {
    const pa = makeDefaultProcessingActivity()
    pa.id = makeId('pa')
    pa.createdAt = nowIso()
    pa.updatedAt = pa.createdAt
    processingActivities.value = [pa]
    activeProcessingActivityId.value = pa.id
    risks.value = []
    breachIncidents.value = []
    localStorage.removeItem(STORAGE_KEY)
  }

  function exportBundleObject() {
    const ropaGapsByActivityId = {}
    for (const pa of processingActivities.value) {
      ropaGapsByActivityId[pa.id] = ropaGapEngine(pa)
    }

    return buildAuditBundle({
      processingActivity: processingActivity.value,
      ropaGaps: ropaGaps.value,
      risks: risks.value,
      breachIncidents: breachIncidents.value,
      processingActivities: processingActivities.value,
      activeProcessingActivityId: activeProcessingActivityId.value,
      ropaGapsByActivityId
    })
  }

  function downloadAuditBundle() {
    const date = nowIso().slice(0, 10)
    const filename = `gdpr-audit-bundle-${date}.json`
    downloadJson(filename, exportBundleObject())
  }

  watch(
    [processingActivities, activeProcessingActivityId, risks, breachIncidents],
    () => {
      const snapshot = {
        processingActivities: processingActivities.value,
        activeProcessingActivityId: activeProcessingActivityId.value,
        risks: risks.value,
        breachIncidents: breachIncidents.value
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot))
    },
    { deep: true }
  )

  return {
    processingActivities,
    activeProcessingActivityId,
    processingActivity,
    risks,
    breachIncidents,
    activeRisks,
    activeRiskCount,
    activeBreachIncidents,
    activeBreachIncidentCount,
    ropaGaps,
    ropaGapCount,
    requirementStatusById,
    exportBundleObject,
    downloadAuditBundle,
    createProcessingActivity,
    setActiveProcessingActivity,
    removeProcessingActivity,
    addRisk,
    updateRisk,
    removeRisk,
    addBreachIncident,
    updateBreachIncident,
    removeBreachIncident,
    resetAll
  }
})
