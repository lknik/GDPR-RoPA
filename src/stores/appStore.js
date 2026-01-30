import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { openDb, getRecord, getAll, clearStore, deleteRecord } from '../lib/db/idb'
import { hashJson } from '../lib/db/hash'
import {
  makeDefaultSettings,
  makeDefaultRopaEntry,
  makeDefaultOperationStep,
  makeOperationStepVersion,
  makeDefaultOperationChain,
  makeOperationChainVersion,
  makeDefaultSystemAsset,
  makeDefaultParty,
  makeDefaultTransfer,
  makeDefaultRetentionRule,
  makeDefaultControl,
  makeDefaultTaxonomyNode,
  makeDefaultDpiaRef,
  makeDefaultRisk,
  makeDefaultBreachIncident,
  makeDefaultAuditEvent,
  makeDefaultReviewTask
} from '../lib/domain/defaults'
import { nowIso } from '../lib/domain/time'
import { migrateFromV0Snapshot } from '../lib/migrations/migrateV0'
import { diffOperationStepPayload, diffOperationChainPayload } from '../lib/domain/diffMetadata'
import { validateRopaForApproval } from '../lib/domain/validateRopa'
import { impactedRopasForChain, impactedRopasForStep, affectsToRopaFields } from '../lib/domain/impactAnalysis'
import { deriveRopaFromOperations } from '../lib/domain/deriveRopa'
import { parseRequirementLibraryText } from '../lib/domain/libraryLoader'
import { makeId } from '../lib/domain/id'
import { collectOperationIdsFromFlowPayload } from '../lib/domain/flowPayload'
import { safeJsonParse } from '../lib/domain/parse'
import { cloneForIdb, putSafe as putSafeHelper, putManySafe as putManySafeHelper } from './lib/idbHelpers'
import { normalizeOpObject, normalizeRopaObject } from './lib/normalizeRecords'
import { hasPower } from './lib/permissions'

const IDB_CHANNEL = 'copperleaf:idb'

const LEGACY_STORAGE_KEY = 'copperleaf-audit-desk:v0'
const DB_NAME = 'copperleaf-audit-desk'
const IDB_NAME_OVERRIDE_KEY = 'copperleaf:idb_name_override'

export const useAppStore = defineStore('app', () => {
  const db = ref(null)
  const ready = ref(false)
  const busy = ref(false)
  const lastError = ref(null)

  
  
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      const bc = new BroadcastChannel(IDB_CHANNEL)
      bc.onmessage = ev => {
        const msg = ev?.data
        if (!msg || typeof msg !== 'object') return
        if (msg.type !== 'please-close-db') return
        
        try {
          const override = localStorage.getItem(IDB_NAME_OVERRIDE_KEY)
          const active = override && override.trim() ? override.trim() : DB_NAME
          if (msg.dbName && msg.dbName !== DB_NAME && msg.dbName !== active) return
        } catch {
          if (msg.dbName && msg.dbName !== DB_NAME) return
        }
        try {
          db.value?.close?.()
        } catch {
          
        }
      }
    }
  } catch {
    
  }

  const settings = ref(makeDefaultSettings())

  const ui = ref({
    activeArea: 'ropa',
    activeOperations: 'map',
    activeCatalog: 'parties',
    pending: {
      addOperation: null
    },
    selected: {
      ropa_id: null,
      operation_step_id: null,
      operation_chain_id: null,
      system_asset_id: null,
      party_id: null,
      transfer_id: null,
      retention_id: null,
      control_id: null,
      taxonomy_id: null,
      dpia_id: null,
      review_task_id: null
    }
  })

  const ropaEntries = ref([])
  const operationSteps = ref([])
  const operationStepVersions = ref([])
  const operationChains = ref([])
  const operationChainVersions = ref([])
  const systemAssets = ref([])
  const parties = ref([])
  const transferCatalog = ref([])
  const retentionCatalog = ref([])
  const controlsCatalog = ref([])
  const taxonomy = ref([])
  const dpiaRegister = ref([])
  const reviewTasks = ref([])
  const auditLog = ref([])

  const risks = ref([])
  const breachIncidents = ref([])

  const requirementLibraries = ref([])
  const requirements = ref([])

  const actor = computed(() => settings.value.actor)
  const actorRole = computed(() => settings.value.actor?.role || 'viewer')

  const ropaById = computed(() => Object.fromEntries(ropaEntries.value.map(r => [r.ropa_id, r])))
  const chainById = computed(() => Object.fromEntries(operationChains.value.map(c => [c.operation_chain_id, c])))
  const chainVersionById = computed(() => Object.fromEntries(operationChainVersions.value.map(v => [v.version_id, v])))
  const stepById = computed(() => Object.fromEntries(operationSteps.value.map(s => [s.operation_step_id, s])))
  const stepVersionById = computed(() => Object.fromEntries(operationStepVersions.value.map(v => [v.version_id, v])))
  const systemById = computed(() => Object.fromEntries(systemAssets.value.map(s => [s.system_asset_id, s])))
  const partyById = computed(() => Object.fromEntries(parties.value.map(p => [p.party_id, p])))
  const transferById = computed(() => Object.fromEntries(transferCatalog.value.map(t => [t.transfer_id, t])))
  const retentionById = computed(() => Object.fromEntries(retentionCatalog.value.map(r => [r.retention_id, r])))
  const controlById = computed(() => Object.fromEntries(controlsCatalog.value.map(c => [c.control_id, c])))

  const activeRopaId = computed(() => ui.value.selected.ropa_id)
  const activeRisks = computed(() => risks.value.filter(r => r.ropa_id === activeRopaId.value))
  const activeBreachIncidents = computed(() => breachIncidents.value.filter(i => i.ropa_id === activeRopaId.value))

  async function putSafe(storeName, value) {
    return putSafeHelper(db.value, storeName, value)
  }

  async function putManySafe(storeName, values) {
    return putManySafeHelper(db.value, storeName, values)
  }

  const derivedByRopaId = computed(() => {
    const out = {}
    for (const ropa of ropaEntries.value) {
      out[ropa.ropa_id] = deriveRopaFromOperations({
        ropa,
        chainsById: chainById.value,
        chainVersionsById: chainVersionById.value,
        stepsById: stepById.value,
        stepVersionsById: stepVersionById.value
      })
    }
    return out
  })

  
  async function addRisk(input) {
    if (!db.value) return null
    if (!activeRopaId.value) return null
    const r = makeDefaultRisk()
    r.ropa_id = activeRopaId.value
    r.title = String(input?.title || '').trim()
    r.impact = input?.impact || 'medium'
    r.likelihood = input?.likelihood || 'medium'
    r.treatment = String(input?.treatment || '').trim()
    r.link_type = input?.link_type || input?.linkType || 'none'
    r.link_id = input?.link_id || input?.linkId || null
    await putSafe('risks', r)
    risks.value.unshift(r)
    await appendAudit({ action_type: 'create', object_type: 'risk', object_id: r.risk_id, change_summary: 'Added risk', after: r })
    return r
  }

  async function updateRisk(riskId, patch, { summary } = {}) {
    const idx = risks.value.findIndex(r => r.risk_id === riskId)
    if (idx < 0) return false
    const before = { ...risks.value[idx] }
    const next = { ...risks.value[idx], ...patch, updated_at: nowIso() }
    await putSafe('risks', next)
    risks.value[idx] = next
    await appendAudit({ action_type: 'update', object_type: 'risk', object_id: riskId, change_summary: summary || 'Updated risk', before, after: next })
    return true
  }

  async function removeRisk(riskId) {
    const idx = risks.value.findIndex(r => r.risk_id === riskId)
    if (idx < 0) return false
    const before = { ...risks.value[idx] }
    await deleteRecord(db.value, 'risks', riskId)
    risks.value.splice(idx, 1)
    await appendAudit({ action_type: 'delete', object_type: 'risk', object_id: riskId, change_summary: 'Removed risk', before, after: null })
    return true
  }

  async function addBreachIncident(input) {
    if (!db.value) return null
    if (!activeRopaId.value) return null
    const i = makeDefaultBreachIncident()
    i.ropa_id = activeRopaId.value
    i.title = String(input?.title || '').trim()
    i.occurred_at = input?.occurred_at || input?.occurredAt || ''
    i.discovered_at = input?.discovered_at || input?.discoveredAt || ''
    i.severity = input?.severity || 'unknown'
    i.summary = String(input?.summary || '').trim()
    await putSafe('breach_incidents', i)
    breachIncidents.value.unshift(i)
    await appendAudit({ action_type: 'create', object_type: 'breach_incident', object_id: i.incident_id, change_summary: 'Added incident', after: i })
    return i
  }

  async function removeBreachIncident(incidentId) {
    const idx = breachIncidents.value.findIndex(i => i.incident_id === incidentId)
    if (idx < 0) return false
    const before = { ...breachIncidents.value[idx] }
    await deleteRecord(db.value, 'breach_incidents', incidentId)
    breachIncidents.value.splice(idx, 1)
    await appendAudit({ action_type: 'delete', object_type: 'breach_incident', object_id: incidentId, change_summary: 'Removed incident', before, after: null })
    return true
  }

  async function writeSettings() {
    if (!db.value) return
    await putSafe('settings', { key: 'app', value: settings.value })
  }

  async function updateSettings(patch, { summary } = {}) {
    const before = JSON.parse(JSON.stringify(settings.value))
    settings.value = { ...settings.value, ...patch }
    await writeSettings()
    await appendAudit({ action_type: 'settings_change', object_type: 'settings', object_id: 'app', change_summary: summary || 'Updated settings', before, after: settings.value })
    return true
  }

  async function appendAudit({ action_type, object_type, object_id, version_id = null, before = null, after = null, change_summary = '' }) {
    if (!db.value) return
    const evt = makeDefaultAuditEvent()
    evt.actor_id = actor.value?.actor_id || null
    evt.action_type = action_type
    evt.object_type = object_type
    evt.object_id = object_id
    evt.version_id = version_id
    evt.change_summary = change_summary || ''
    evt.before_hash = before ? await hashJson(before) : null
    evt.after_hash = after ? await hashJson(after) : null
    await putSafe('audit_log', evt)
    auditLog.value.unshift(evt)
  }

  function canEditDrafts() {
    return hasPower(actorRole.value, 'editor')
  }

  function canApprove() {
    return hasPower(actorRole.value, 'approver')
  }

  function violatesSelfApproval({ changedBy }) {
    if (!settings.value.governancePolicy?.segregationOfDuties?.preventSelfApproval) return false
    const approverId = actor.value?.actor_id || null
    if (!approverId) return false
    return Boolean(changedBy && approverId && changedBy === approverId)
  }

  function hasOpenImpactTasks({ object_type, object_id, version_id }) {
    const tasks = reviewTasks.value.filter(t => t.status === 'open' && t.task_type === 'impact_review')
    for (const t of tasks) {
      const refs = Array.isArray(t.object_refs) ? t.object_refs : []
      const hit = refs.some(r => {
        if (!r || typeof r !== 'object') return false
        if (r.object_type !== object_type) return false
        if (r.object_id !== object_id) return false
        if (version_id && r.version_id && r.version_id !== version_id) return false
        return true
      })
      if (hit) return true
    }
    return false
  }

  async function loadAll() {
    if (!db.value) return
    const [
      ropa,
      steps,
      stepVersions,
      chains,
      chainVersions,
      systems,
      partiesList,
      transfers,
      retentions,
      controls,
      taxonomyList,
      dpiaList,
      tasks,
      audit,
      libs,
      reqs,
      riskList,
      incidentList
    ] = await Promise.all([
      getAll(db.value, 'ropa_entries'),
      getAll(db.value, 'operation_steps'),
      getAll(db.value, 'operation_step_versions'),
      getAll(db.value, 'operation_chains'),
      getAll(db.value, 'operation_chain_versions'),
      getAll(db.value, 'system_assets'),
      getAll(db.value, 'parties'),
      getAll(db.value, 'transfer_catalog'),
      getAll(db.value, 'retention_catalog'),
      getAll(db.value, 'controls_catalog'),
      getAll(db.value, 'taxonomy'),
      getAll(db.value, 'dpia_register'),
      getAll(db.value, 'review_tasks'),
      getAll(db.value, 'audit_log'),
      getAll(db.value, 'requirement_libraries'),
      getAll(db.value, 'requirements'),
      getAll(db.value, 'risks'),
      getAll(db.value, 'breach_incidents')
    ])

    ropaEntries.value = ropa.map(normalizeRopaObject).sort((a, b) => (b.updated_at || '').localeCompare(a.updated_at || ''))
    operationSteps.value = steps.map(normalizeOpObject)
    operationStepVersions.value = stepVersions
    operationChains.value = chains.map(normalizeOpObject)
    operationChainVersions.value = chainVersions
    systemAssets.value = systems
    parties.value = partiesList
    transferCatalog.value = transfers
    retentionCatalog.value = retentions
    controlsCatalog.value = controls
    taxonomy.value = taxonomyList
    dpiaRegister.value = dpiaList
    reviewTasks.value = tasks.sort((a, b) => (a.due_at || '').localeCompare(b.due_at || ''))
    auditLog.value = audit.sort((a, b) => (b.timestamp || '').localeCompare(a.timestamp || ''))
    requirementLibraries.value = libs
    requirements.value = reqs

    risks.value = Array.isArray(riskList) ? riskList : []
    breachIncidents.value = Array.isArray(incidentList) ? incidentList : []
  }

  async function backfillOperationsOwnership() {
    if (!db.value) return

    
    
    const chainOwners = new Map()
    for (const ropa of ropaEntries.value) {
      const chainIds = Array.isArray(ropa?.linked_operation_chain_refs) ? ropa.linked_operation_chain_refs : []
      for (const chainId of chainIds) {
        if (!chainOwners.has(chainId)) chainOwners.set(chainId, new Set())
        chainOwners.get(chainId).add(ropa.ropa_id)
      }
    }

    let updatedChainsCount = 0
    const updatedChains = []
    for (const chain of operationChains.value) {
      if (!chain || typeof chain !== 'object') continue
      if (chain.ropa_id) continue
      const owners = chainOwners.get(chain.operation_chain_id)
      if (!owners || owners.size !== 1) continue
      const ropaId = Array.from(owners)[0]
      const next = { ...chain, ropa_id: ropaId, updated_at: nowIso() }
      updatedChains.push(next)
      updatedChainsCount += 1
    }

    if (updatedChains.length > 0) {
      await putManySafe('operation_chains', updatedChains)
      const byId = Object.fromEntries(updatedChains.map(c => [c.operation_chain_id, c]))
      operationChains.value = operationChains.value.map(c => (byId[c.operation_chain_id] ? byId[c.operation_chain_id] : c))
    }

    const chainOwnerById = Object.fromEntries(operationChains.value.map(c => [c.operation_chain_id, c.ropa_id || null]))

    const stepOwners = new Map()
    for (const v of operationChainVersions.value) {
      const chainId = v?.parent_object_id
      if (!chainId) continue
      const ropaId = chainOwnerById[chainId]
      if (!ropaId) continue
      for (const stepId of collectOperationIdsFromFlowPayload(v?.payload)) {
        if (!stepId) continue
        if (!stepOwners.has(stepId)) stepOwners.set(stepId, new Set())
        stepOwners.get(stepId).add(ropaId)
      }
    }

    let updatedStepsCount = 0
    const updatedSteps = []
    for (const step of operationSteps.value) {
      if (!step || typeof step !== 'object') continue
      if (step.ropa_id) continue
      const owners = stepOwners.get(step.operation_step_id)
      if (!owners || owners.size !== 1) continue
      const ropaId = Array.from(owners)[0]
      const next = { ...step, ropa_id: ropaId, updated_at: nowIso() }
      updatedSteps.push(next)
      updatedStepsCount += 1
    }

    if (updatedSteps.length > 0) {
      await putManySafe('operation_steps', updatedSteps)
      const byId = Object.fromEntries(updatedSteps.map(s => [s.operation_step_id, s]))
      operationSteps.value = operationSteps.value.map(s => (byId[s.operation_step_id] ? byId[s.operation_step_id] : s))
    }

    if (updatedChainsCount || updatedStepsCount) {
      await appendAudit({
        action_type: 'migrate',
        object_type: 'workspace',
        object_id: 'workspace',
        change_summary: `Backfilled ownership: chains=${updatedChainsCount}, steps=${updatedStepsCount}`
      })
    }
  }

  async function ensureSeedData() {
    if (ropaEntries.value.length > 0) return

    const ropa = makeDefaultRopaEntry()
    ropa.name = 'New processing activity'

    const chain = makeDefaultOperationChain()
    chain.ropa_id = ropa.ropa_id
    chain.name = 'Operations (draft)'
    chain.description = 'Draft operations chain. Add steps, then approve versions.'

    const chainVersion = makeOperationChainVersion(chain.operation_chain_id, { baseVersionNumber: 0 })
    chainVersion.payload.description = chain.description
    chain.current_version_id = chainVersion.version_id
    chain.active_version_id = null
    ropa.linked_operation_chain_refs = [chain.operation_chain_id]
    ropa.linked_operation_chain_version_refs = [chainVersion.version_id]

    await putSafe('ropa_entries', ropa)
    await putSafe('operation_chains', chain)
    await putSafe('operation_chain_versions', chainVersion)
    await appendAudit({ action_type: 'create', object_type: 'ropa', object_id: ropa.ropa_id, change_summary: 'Seed RoPA entry created', after: ropa })

    ropaEntries.value = [ropa]
    operationChains.value = [chain]
    operationChainVersions.value = [chainVersion]
    ui.value.selected.ropa_id = ropa.ropa_id
    ui.value.selected.operation_chain_id = chain.operation_chain_id
  }

  async function migrateFromV0IfNeeded() {
    if (settings.value.migratedFromV0) return
    const legacy = safeJsonParse(localStorage.getItem(LEGACY_STORAGE_KEY) || '')
    if (!legacy) {
      settings.value.migratedFromV0 = true
      await writeSettings()
      return
    }

    const existing = await getAll(db.value, 'ropa_entries')
    if (existing.length > 0) {
      settings.value.migratedFromV0 = true
      await writeSettings()
      return
    }

    const migrated = migrateFromV0Snapshot(legacy)
    await putManySafe('ropa_entries', migrated.ropaEntries)
    await putManySafe('operation_chains', migrated.chains)
    await putManySafe('operation_chain_versions', migrated.chainVersions)
    await putManySafe('risks', migrated.risks)
    await putManySafe('breach_incidents', migrated.breachIncidents)
    settings.value.migratedFromV0 = true
    await writeSettings()

    for (const ropa of migrated.ropaEntries) {
      await appendAudit({
        action_type: 'import',
        object_type: 'ropa',
        object_id: ropa.ropa_id,
        change_summary: 'Migrated from v0 localStorage snapshot',
        after: ropa
      })
    }

    if (migrated.risks.length > 0) {
      await appendAudit({ action_type: 'import', object_type: 'risks', object_id: 'workspace', change_summary: `Migrated ${migrated.risks.length} risks from v0`, after: null })
    }
    if (migrated.breachIncidents.length > 0) {
      await appendAudit({ action_type: 'import', object_type: 'breach_incidents', object_id: 'workspace', change_summary: `Migrated ${migrated.breachIncidents.length} incidents from v0`, after: null })
    }
  }

  async function init() {
    if (ready.value || busy.value) return
    busy.value = true
    lastError.value = null
    try {
      db.value = await openDb()
      const stored = await getRecord(db.value, 'settings', 'app')
      if (stored?.value) settings.value = stored.value
      await migrateFromV0IfNeeded()
      await loadAll()
      await backfillOperationsOwnership()
      await ensureSeedData()
      ready.value = true
    } catch (e) {
      lastError.value = e
    } finally {
      busy.value = false
    }
  }

  async function hardResetWorkspace() {
    busy.value = true
    lastError.value = null
    ready.value = false
    try {
      localStorage.removeItem(LEGACY_STORAGE_KEY)
    } catch {
      
    }

    try {
      if (db.value) db.value.close()
    } catch {
      
    }

    
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        const bc = new BroadcastChannel(IDB_CHANNEL)
        bc.postMessage({ type: 'please-close-db', dbName: DB_NAME })
        bc.close()
      }
    } catch {
      
    }

    
    
    try {
      const fresh = `${DB_NAME}:fresh:${new Date().toISOString().replace(/[-:.TZ]/g, '')}`
      localStorage.setItem(IDB_NAME_OVERRIDE_KEY, fresh)
    } catch {
      
    }

    
    const deletePromise = new Promise(resolve => {
      try {
        const req = indexedDB.deleteDatabase(DB_NAME)
        req.onsuccess = () => resolve(true)
        req.onerror = () => resolve(true)
        req.onblocked = () => resolve(true)
      } catch {
        resolve(true)
      }
    })

    
    const deleteExtras = (async () => {
      try {
        const list = await indexedDB.databases?.()
        if (!Array.isArray(list)) return
        for (const d of list) {
          const n = d?.name
          if (!n || typeof n !== 'string') continue
          if (!n.startsWith(DB_NAME)) continue
          if (n === DB_NAME) continue
          try {
            const req = indexedDB.deleteDatabase(n)
            req.onsuccess = () => {}
            req.onerror = () => {}
            req.onblocked = () => {}
          } catch {
            
          }
        }
      } catch {
        
      }
    })()

    await Promise.race([
      deletePromise,
      deleteExtras,
      new Promise(resolve => setTimeout(resolve, 900))
    ])

    if (typeof location !== 'undefined') location.reload()
    busy.value = false
  }

  async function setActiveRequirementLibrary(libraryId) {
    settings.value.activeRequirementLibraryId = libraryId || null
    await writeSettings()
    await appendAudit({ action_type: 'settings_change', object_type: 'settings', object_id: 'app', change_summary: `Set active requirement library to ${libraryId || 'none'}` })
  }

  async function importRequirementLibraryFromText({ name, text, filename, formatHint }) {
    if (!canEditDrafts()) return { ok: false, errors: ['Not permitted: editor role required'], warnings: [] }
    const parsed = parseRequirementLibraryText(text, { formatHint })
    if (!parsed.ok) {
      return {
        ok: false,
        errors: parsed.errors.map(e => (e.line ? `Line ${e.line}: ${e.error}` : e.error)),
        warnings: []
      }
    }

    const library_id = makeId('lib')
    const lib = {
      library_id,
      name: String(name || filename || 'Imported library').trim() || 'Imported library',
      source_name: filename || null,
      format: parsed.format,
      imported_at: nowIso(),
      item_count: parsed.items.length
    }

    const records = parsed.items.map(item => ({
      library_id,
      id: item.id,
      requirement_text: item.requirement_text,
      citation: item.citation,
      actor: item.actor,
      modality: item.modality,
      conditions_text: item.conditions_text,
      evidence_expectations: item.evidence_expectations,
      category: item.category,
      raw: item.raw
    }))

    await putSafe('requirement_libraries', lib)
    await putManySafe('requirements', records)
    requirementLibraries.value.unshift(lib)
    requirements.value = [...requirements.value, ...records]
    await setActiveRequirementLibrary(library_id)
    await appendAudit({ action_type: 'import', object_type: 'requirement_library', object_id: library_id, change_summary: `Imported requirement library (${lib.item_count} items)` })

    return { ok: true, errors: [], warnings: [] }
  }

  function setActiveArea(areaId) {
    ui.value.activeArea = areaId
  }

  function select(kind, id) {
    if (!Object.prototype.hasOwnProperty.call(ui.value.selected, kind)) return
    ui.value.selected[kind] = id
  }

  function requestAddOperation({ connectFromSelected = false } = {}) {
    ui.value.activeArea = 'operations'
    ui.value.activeOperations = 'map'
    ui.value.pending.addOperation = { connectFromSelected }
  }

  
  async function createRopa() {
    if (!db.value) return null
    const ropa = makeDefaultRopaEntry()
    ropa.name = 'New processing activity'

    const chain = makeDefaultOperationChain()
    chain.ropa_id = ropa.ropa_id
    chain.name = 'Operations (draft)'
    chain.description = `Draft operations chain for ${ropa.name}.`
    const chainVersion = makeOperationChainVersion(chain.operation_chain_id, { baseVersionNumber: 0 })
    chainVersion.payload.description = chain.description
    chain.current_version_id = chainVersion.version_id
    chain.active_version_id = null
    ropa.linked_operation_chain_refs = [chain.operation_chain_id]
    ropa.linked_operation_chain_version_refs = [chainVersion.version_id]

    await putSafe('ropa_entries', ropa)
    await putSafe('operation_chains', chain)
    await putSafe('operation_chain_versions', chainVersion)
    ropaEntries.value.unshift(ropa)
    operationChains.value.unshift(chain)
    operationChainVersions.value.unshift(chainVersion)
    ui.value.selected.ropa_id = ropa.ropa_id
    ui.value.selected.operation_chain_id = chain.operation_chain_id
    await appendAudit({ action_type: 'create', object_type: 'ropa', object_id: ropa.ropa_id, change_summary: 'Created RoPA entry', after: ropa })
    await appendAudit({ action_type: 'create', object_type: 'operation_chain', object_id: chain.operation_chain_id, version_id: chainVersion.version_id, change_summary: 'Created draft operation chain', after: { chain, chainVersion } })
    return ropa
  }

  async function createChainForActiveRopa() {
    if (!activeRopaId.value) return null
    const chain = await createOperationChain()
    if (!chain) return null
    const ropa = ropaById.value[activeRopaId.value]
    const current = Array.isArray(ropa?.linked_operation_chain_refs) ? ropa.linked_operation_chain_refs : []
    if (!current.includes(chain.operation_chain_id)) {
      await updateRopa(activeRopaId.value, { linked_operation_chain_refs: [...current, chain.operation_chain_id] }, { summary: 'Linked new chain to RoPA' })
    }
    ui.value.activeArea = 'operations'
    ui.value.activeOperations = 'chains'
    ui.value.selected.operation_chain_id = chain.operation_chain_id
    return chain
  }

  async function ensureFlowForRopa(ropaId) {
    const ropa = ropaById.value[ropaId]
    if (!ropa) return null
    const existing = Array.isArray(ropa.linked_operation_chain_refs) ? ropa.linked_operation_chain_refs : []
    if (existing.length > 0) return existing[0]

    const chain = makeDefaultOperationChain()
    chain.ropa_id = ropaId
    chain.name = ropa.name ? `Operations map for ${ropa.name}` : 'Operations map'
    chain.description = 'Operation flow object created automatically for this RoPA.'
    const version = makeOperationChainVersion(chain.operation_chain_id, { baseVersionNumber: 0 })
    version.payload.description = chain.description
    chain.current_version_id = version.version_id
    chain.active_version_id = null

    await putSafe('operation_chains', chain)
    await putSafe('operation_chain_versions', version)
    operationChains.value.unshift(chain)
    operationChainVersions.value.unshift(version)

    await updateRopa(ropaId, { linked_operation_chain_refs: [chain.operation_chain_id] }, { summary: 'Created operations map and linked to RoPA' })

    return chain.operation_chain_id
  }

  async function ensureEditableFlowVersion(chainId) {
    const chain = chainById.value[chainId]
    if (!chain) return null
    const current = chain.current_version_id ? chainVersionById.value[chain.current_version_id] : null
    if (current && current.approval_state === 'draft') return current

    const base = chain.active_version_id || chain.current_version_id
    const baseV = base ? chainVersionById.value[base] : null
    if (!baseV) return null

    const v = await createChainDraftVersion(chainId, baseV.version_id)
    return v
  }

  async function createStepAndOpen() {
    const step = await createOperationStep()
    if (!step) return null
    ui.value.activeArea = 'operations'
    ui.value.activeOperations = 'steps'
    ui.value.selected.operation_step_id = step.operation_step_id
    return step
  }

  async function updateRopa(ropaId, patch, { summary } = {}) {
    if (!db.value) return false
    const existing = ropaById.value[ropaId]
    if (!existing) return false
    const before = { ...existing }
    const next = { ...existing, ...patch, updated_at: nowIso() }
    await putSafe('ropa_entries', next)
    const idx = ropaEntries.value.findIndex(r => r.ropa_id === ropaId)
    if (idx >= 0) ropaEntries.value[idx] = next
    await appendAudit({ action_type: 'update', object_type: 'ropa', object_id: ropaId, change_summary: summary || 'Updated RoPA', before, after: next })
    return true
  }

  async function setRopaStatus(ropaId, status) {
    const ropa = ropaById.value[ropaId]
    if (!ropa) return { ok: false, errors: ['RoPA not found'] }

    if (status === 'active') {
      const res = validateRopaForApproval(ropa, { chainsById: chainById.value, chainVersionsById: chainVersionById.value })
      if (!res.ok) return { ok: false, errors: res.errors.map(e => `${e.field}: ${e.message}`), warnings: res.warnings }

      const snapshot = buildRopaApprovalSnapshot(ropa)
      await updateRopa(
        ropaId,
        {
          status,
          approval_snapshot: snapshot,
          linked_operation_chain_version_refs: snapshot.chain_versions_used
        },
        { summary: 'Approved RoPA and captured approval snapshot' }
      )
      return { ok: true, errors: [], warnings: res.warnings }
    }

    await updateRopa(ropaId, { status }, { summary: `Set RoPA status to ${status}` })
    return { ok: true, errors: [], warnings: [] }
  }

  function buildRopaApprovalSnapshot(ropa) {
    const derived = derivedByRopaId.value[ropa.ropa_id]
    const chain_versions_used = Array.isArray(derived?.chain_versions_used) ? derived.chain_versions_used : []
    const step_versions_used = {}

    for (const chainId of Array.isArray(ropa?.linked_operation_chain_refs) ? ropa.linked_operation_chain_refs : []) {
      const chain = chainById.value[chainId]
      const chainV = chain?.active_version_id ? chainVersionById.value[chain.active_version_id] : null
      for (const stepId of collectOperationIdsFromFlowPayload(chainV?.payload)) {
        if (!stepId) continue
        const step = stepById.value[stepId]
        if (step?.active_version_id) step_versions_used[stepId] = step.active_version_id
      }
    }

    return {
      approved_at: nowIso(),
      approved_by: actor.value?.actor_id || null,
      chain_versions_used,
      step_versions_used
    }
  }

  
  async function createSystemAsset() {
    const sys = makeDefaultSystemAsset()
    sys.name = 'New system'
    await putSafe('system_assets', sys)
    systemAssets.value.unshift(sys)
    ui.value.selected.system_asset_id = sys.system_asset_id
    await appendAudit({ action_type: 'create', object_type: 'system', object_id: sys.system_asset_id, change_summary: 'Created system asset', after: sys })
    return sys
  }

  async function updateSystemAsset(id, patch, { summary } = {}) {
    const idx = systemAssets.value.findIndex(s => s.system_asset_id === id)
    if (idx < 0) return false
    const before = { ...systemAssets.value[idx] }
    const next = { ...systemAssets.value[idx], ...patch, updated_at: nowIso() }
    await putSafe('system_assets', next)
    systemAssets.value[idx] = next
    await appendAudit({ action_type: 'update', object_type: 'system', object_id: id, change_summary: summary || 'Updated system asset', before, after: next })
    return true
  }

  
  async function createParty() {
    const p = makeDefaultParty()
    p.name = 'New party'
    await putSafe('parties', p)
    parties.value.unshift(p)
    ui.value.selected.party_id = p.party_id
    await appendAudit({ action_type: 'create', object_type: 'party', object_id: p.party_id, change_summary: 'Created party', after: p })
    return p
  }

  async function updateParty(id, patch, { summary } = {}) {
    const idx = parties.value.findIndex(p => p.party_id === id)
    if (idx < 0) return false
    const before = { ...parties.value[idx] }
    const next = { ...parties.value[idx], ...patch, updated_at: nowIso() }
    await putSafe('parties', next)
    parties.value[idx] = next
    await appendAudit({ action_type: 'update', object_type: 'party', object_id: id, change_summary: summary || 'Updated party', before, after: next })
    return true
  }

  async function createTransfer() {
    const t = makeDefaultTransfer()
    t.name = 'New transfer'
    await putSafe('transfer_catalog', t)
    transferCatalog.value.unshift(t)
    ui.value.selected.transfer_id = t.transfer_id
    await appendAudit({ action_type: 'create', object_type: 'transfer', object_id: t.transfer_id, change_summary: 'Created transfer', after: t })
    return t
  }

  async function updateTransfer(id, patch, { summary } = {}) {
    const idx = transferCatalog.value.findIndex(t => t.transfer_id === id)
    if (idx < 0) return false
    const before = { ...transferCatalog.value[idx] }
    const next = { ...transferCatalog.value[idx], ...patch, updated_at: nowIso() }
    await putSafe('transfer_catalog', next)
    transferCatalog.value[idx] = next
    await appendAudit({ action_type: 'update', object_type: 'transfer', object_id: id, change_summary: summary || 'Updated transfer', before, after: next })
    return true
  }

  async function createRetentionRule() {
    const r = makeDefaultRetentionRule()
    r.name = 'New retention rule'
    await putSafe('retention_catalog', r)
    retentionCatalog.value.unshift(r)
    ui.value.selected.retention_id = r.retention_id
    await appendAudit({ action_type: 'create', object_type: 'retention', object_id: r.retention_id, change_summary: 'Created retention rule', after: r })
    return r
  }

  async function updateRetentionRule(id, patch, { summary } = {}) {
    const idx = retentionCatalog.value.findIndex(r => r.retention_id === id)
    if (idx < 0) return false
    const before = { ...retentionCatalog.value[idx] }
    const next = { ...retentionCatalog.value[idx], ...patch, updated_at: nowIso() }
    await putSafe('retention_catalog', next)
    retentionCatalog.value[idx] = next
    await appendAudit({ action_type: 'update', object_type: 'retention', object_id: id, change_summary: summary || 'Updated retention rule', before, after: next })
    return true
  }

  async function createControl() {
    const c = makeDefaultControl()
    c.name = 'New control'
    await putSafe('controls_catalog', c)
    controlsCatalog.value.unshift(c)
    ui.value.selected.control_id = c.control_id
    await appendAudit({ action_type: 'create', object_type: 'control', object_id: c.control_id, change_summary: 'Created control', after: c })
    return c
  }

  async function updateControl(id, patch, { summary } = {}) {
    const idx = controlsCatalog.value.findIndex(c => c.control_id === id)
    if (idx < 0) return false
    const before = { ...controlsCatalog.value[idx] }
    const next = { ...controlsCatalog.value[idx], ...patch, updated_at: nowIso() }
    await putSafe('controls_catalog', next)
    controlsCatalog.value[idx] = next
    await appendAudit({ action_type: 'update', object_type: 'control', object_id: id, change_summary: summary || 'Updated control', before, after: next })
    return true
  }

  async function createTaxonomyNode() {
    const n = makeDefaultTaxonomyNode()
    n.label = 'New taxonomy item'
    await putSafe('taxonomy', n)
    taxonomy.value.unshift(n)
    ui.value.selected.taxonomy_id = n.taxonomy_id
    await appendAudit({ action_type: 'create', object_type: 'taxonomy', object_id: n.taxonomy_id, change_summary: 'Created taxonomy node', after: n })
    return n
  }

  async function updateTaxonomyNode(id, patch, { summary } = {}) {
    const idx = taxonomy.value.findIndex(t => t.taxonomy_id === id)
    if (idx < 0) return false
    const before = { ...taxonomy.value[idx] }
    const next = { ...taxonomy.value[idx], ...patch, updated_at: nowIso() }
    await putSafe('taxonomy', next)
    taxonomy.value[idx] = next
    await appendAudit({ action_type: 'update', object_type: 'taxonomy', object_id: id, change_summary: summary || 'Updated taxonomy node', before, after: next })
    return true
  }

  async function createDpiaRef() {
    const d = makeDefaultDpiaRef()
    d.name = 'New DPIA'
    await putSafe('dpia_register', d)
    dpiaRegister.value.unshift(d)
    ui.value.selected.dpia_id = d.dpia_id
    await appendAudit({ action_type: 'create', object_type: 'dpia', object_id: d.dpia_id, change_summary: 'Created DPIA ref', after: d })
    return d
  }

  async function updateDpiaRef(id, patch, { summary } = {}) {
    const idx = dpiaRegister.value.findIndex(d => d.dpia_id === id)
    if (idx < 0) return false
    const before = { ...dpiaRegister.value[idx] }
    const next = { ...dpiaRegister.value[idx], ...patch, updated_at: nowIso() }
    await putSafe('dpia_register', next)
    dpiaRegister.value[idx] = next
    await appendAudit({ action_type: 'update', object_type: 'dpia', object_id: id, change_summary: summary || 'Updated DPIA ref', before, after: next })
    return true
  }

  
  async function updateOperationStep(stepId, patch, { summary } = {}) {
    const idx = operationSteps.value.findIndex(s => s.operation_step_id === stepId)
    if (idx < 0) return false
    const before = { ...operationSteps.value[idx] }
    const next = { ...operationSteps.value[idx], ...patch, updated_at: nowIso() }
    await putSafe('operation_steps', next)
    operationSteps.value[idx] = next
    await appendAudit({ action_type: 'update', object_type: 'operation_step', object_id: stepId, change_summary: summary || 'Updated operation step', before, after: next })
    return true
  }

  async function createOperationStep() {
    
    if (!activeRopaId.value) return null
    const step = makeDefaultOperationStep()
    step.ropa_id = activeRopaId.value
    step.title = 'New operation step'
    const version = makeOperationStepVersion(step.operation_step_id, { baseVersionNumber: 0 })
    step.current_version_id = version.version_id
    step.active_version_id = null
    await putSafe('operation_steps', step)
    await putSafe('operation_step_versions', version)
    operationSteps.value.unshift(step)
    operationStepVersions.value.unshift(version)
    ui.value.selected.operation_step_id = step.operation_step_id
    await appendAudit({ action_type: 'create', object_type: 'operation_step', object_id: step.operation_step_id, version_id: version.version_id, change_summary: 'Created operation step (draft v1)', after: { step, version } })
    return step
  }

  async function createStepDraftVersion(stepId, fromVersionId) {
    const step = stepById.value[stepId]
    const from = stepVersionById.value[fromVersionId]
    if (!step || !from) return null
    if (from.parent_object_id !== stepId) return null

    const versions = operationStepVersions.value.filter(v => v.parent_object_id === stepId)
    const max = versions.reduce((m, v) => Math.max(m, v.version_number || 0), 0)
    const v = makeOperationStepVersion(stepId, { baseVersionNumber: max })
    v.payload = JSON.parse(JSON.stringify(from.payload || {}))
    v.change_summary = ''
    v.changed_by = actor.value?.actor_id || null
    v.changed_at = nowIso()
    v.approval_state = 'draft'
    await putSafe('operation_step_versions', v)
    operationStepVersions.value.unshift(v)
    step.current_version_id = v.version_id
    step.updated_at = nowIso()
    await putSafe('operation_steps', { ...step })
    const idx = operationSteps.value.findIndex(s => s.operation_step_id === stepId)
    if (idx >= 0) operationSteps.value[idx] = { ...step }
    await appendAudit({ action_type: 'create_version', object_type: 'operation_step', object_id: stepId, version_id: v.version_id, change_summary: 'Created draft step version', after: v })
    return v
  }

  async function updateStepVersion(versionId, patch) {
    const idx = operationStepVersions.value.findIndex(v => v.version_id === versionId)
    if (idx < 0) return false
    const existing = operationStepVersions.value[idx]
    if (existing.approval_state !== 'draft') return false
    const before = JSON.parse(JSON.stringify(existing))
    const next = { ...existing, ...patch, changed_at: nowIso(), changed_by: actor.value?.actor_id || null }
    await putSafe('operation_step_versions', next)
    operationStepVersions.value[idx] = next
    await appendAudit({ action_type: 'update', object_type: 'operation_step_version', object_id: existing.parent_object_id, version_id: versionId, change_summary: 'Updated draft step version', before, after: next })
    return true
  }

  async function approveStepVersion(versionId, { activateNow = true } = {}) {
    if (!canApprove()) return { ok: false, errors: ['Not permitted: approver role required'] }
    const idx = operationStepVersions.value.findIndex(v => v.version_id === versionId)
    if (idx < 0) return { ok: false, errors: ['Version not found'] }
    const existing = operationStepVersions.value[idx]
    if (existing.approval_state !== 'draft') return { ok: false, errors: ['Only draft versions can be approved'] }
    if (violatesSelfApproval({ changedBy: existing.changed_by })) return { ok: false, errors: ['Self-approval is blocked by policy'] }

    const stepId = existing.parent_object_id
    const step = stepById.value[stepId]
    if (!step) return { ok: false, errors: ['Step not found'] }

    const priorActive = step.active_version_id ? stepVersionById.value[step.active_version_id] : null
    const diff = diffOperationStepPayload(priorActive?.payload, existing.payload)

    const approved = {
      ...existing,
      approval_state: 'approved',
      approver: actor.value?.actor_id || null,
      approved_at: nowIso(),
      diff_metadata: diff
    }

    await putSafe('operation_step_versions', approved)
    operationStepVersions.value[idx] = approved
    await appendAudit({ action_type: 'approve', object_type: 'operation_step_version', object_id: stepId, version_id: versionId, change_summary: 'Approved step version', before: existing, after: approved })

    const impacted = impactedRopasForStep(stepId, {
      ropaEntries: ropaEntries.value,
      chainsById: chainById.value,
      chainVersionsById: chainVersionById.value
    })

    const impactedActive = impacted.filter(r => r.status === 'active')

    if (impacted.length > 0) {
      const fields = affectsToRopaFields(diff.affects)
      await createImpactTasks({
        ropas: impacted,
        summary: `Step change requires review: ${step.title || stepId}`,
        objectRefs: [{ object_type: 'operation_step', object_id: stepId, version_id: versionId, affected_fields: fields }]
      })
      for (const r of impacted) {
        if (r.status === 'active') await updateRopa(r.ropa_id, { status: 'in_review' }, { summary: 'Moved to in_review due to operation change' })
      }
    }

    const requireReview = Boolean(settings.value.governancePolicy?.impactReviewPolicy?.requireReviewBeforeActivation)
    if (activateNow && !(requireReview && impactedActive.length > 0)) {
      await activateStepVersion(stepId, versionId)
    }

    return { ok: true, errors: [], warnings: requireReview && impactedActive.length > 0 ? ['Activation blocked until impact review is completed'] : [] }
  }

  async function activateStepVersion(stepId, versionId) {
    const step = stepById.value[stepId]
    const v = stepVersionById.value[versionId]
    if (!step || !v) return false
    if (v.approval_state !== 'approved') return false

    const requireReview = Boolean(settings.value.governancePolicy?.impactReviewPolicy?.requireReviewBeforeActivation)
    if (requireReview && hasOpenImpactTasks({ object_type: 'operation_step', object_id: stepId, version_id: versionId })) {
      return false
    }

    const before = { ...step }
    const next = { ...step, active_version_id: versionId, updated_at: nowIso() }
    await putSafe('operation_steps', next)
    const idx = operationSteps.value.findIndex(s => s.operation_step_id === stepId)
    if (idx >= 0) operationSteps.value[idx] = next
    await appendAudit({ action_type: 'activate', object_type: 'operation_step', object_id: stepId, version_id: versionId, change_summary: 'Activated step version', before, after: next })
    return true
  }

  async function deprecateOperationStep(stepId, { rationale } = {}) {
    if (!hasPower(actorRole.value, 'editor')) return { ok: false, errors: ['Not permitted'] }
    const step = stepById.value[stepId]
    if (!step) return { ok: false, errors: ['Step not found'] }
    const before = { ...step }
    const next = { ...step, status: 'deprecated', updated_at: nowIso() }
    await putSafe('operation_steps', next)
    const idx = operationSteps.value.findIndex(s => s.operation_step_id === stepId)
    if (idx >= 0) operationSteps.value[idx] = next
    await appendAudit({ action_type: 'deprecate', object_type: 'operation_step', object_id: stepId, change_summary: rationale || 'Deprecated operation step', before, after: next })
    return { ok: true, errors: [] }
  }

  async function deleteDraftStepVersion(versionId, { rationale } = {}) {
    if (!hasPower(actorRole.value, 'admin')) return { ok: false, errors: ['Not permitted: admin role required'] }
    const v = stepVersionById.value[versionId]
    if (!v) return { ok: false, errors: ['Version not found'] }
    if (v.approval_state !== 'draft') return { ok: false, errors: ['Only draft versions can be hard-deleted'] }
    const step = stepById.value[v.parent_object_id]
    if (step?.active_version_id === versionId) return { ok: false, errors: ['Cannot delete active version'] }

    
    const before = { ...v }
    await deleteRecord(db.value, 'operation_step_versions', versionId)
    operationStepVersions.value = operationStepVersions.value.filter(x => x.version_id !== versionId)
    await appendAudit({ action_type: 'hard_delete', object_type: 'operation_step_version', object_id: v.parent_object_id, version_id: versionId, change_summary: rationale || 'Hard-deleted mistaken draft version', before, after: null })
    return { ok: true, errors: [] }
  }

  async function createOperationChain() {
    
    if (!activeRopaId.value) return null
    const chain = makeDefaultOperationChain()
    chain.ropa_id = activeRopaId.value
    chain.name = 'New operation chain'
    const version = makeOperationChainVersion(chain.operation_chain_id, { baseVersionNumber: 0 })
    chain.current_version_id = version.version_id
    chain.active_version_id = null
    await putSafe('operation_chains', chain)
    await putSafe('operation_chain_versions', version)
    operationChains.value.unshift(chain)
    operationChainVersions.value.unshift(version)
    ui.value.selected.operation_chain_id = chain.operation_chain_id
    await appendAudit({ action_type: 'create', object_type: 'operation_chain', object_id: chain.operation_chain_id, version_id: version.version_id, change_summary: 'Created operation chain (draft v1)', after: { chain, version } })
    return chain
  }

  async function updateOperationChain(chainId, patch, { summary } = {}) {
    const idx = operationChains.value.findIndex(c => c.operation_chain_id === chainId)
    if (idx < 0) return false
    const before = { ...operationChains.value[idx] }
    const next = { ...operationChains.value[idx], ...patch, updated_at: nowIso() }
    await putSafe('operation_chains', next)
    operationChains.value[idx] = next
    await appendAudit({ action_type: 'update', object_type: 'operation_chain', object_id: chainId, change_summary: summary || 'Updated operation chain', before, after: next })
    return true
  }

  async function createChainDraftVersion(chainId, fromVersionId) {
    const chain = chainById.value[chainId]
    const from = chainVersionById.value[fromVersionId]
    if (!chain || !from) return null
    if (from.parent_object_id !== chainId) return null
    const versions = operationChainVersions.value.filter(v => v.parent_object_id === chainId)
    const max = versions.reduce((m, v) => Math.max(m, v.version_number || 0), 0)
    const v = makeOperationChainVersion(chainId, { baseVersionNumber: max })
    v.payload = JSON.parse(JSON.stringify(from.payload || {}))
    v.change_summary = ''
    v.changed_by = actor.value?.actor_id || null
    v.changed_at = nowIso()
    v.approval_state = 'draft'
    await putSafe('operation_chain_versions', v)
    operationChainVersions.value.unshift(v)
    chain.current_version_id = v.version_id
    chain.updated_at = nowIso()
    await putSafe('operation_chains', { ...chain })
    const idx = operationChains.value.findIndex(c => c.operation_chain_id === chainId)
    if (idx >= 0) operationChains.value[idx] = { ...chain }
    await appendAudit({ action_type: 'create_version', object_type: 'operation_chain', object_id: chainId, version_id: v.version_id, change_summary: 'Created draft chain version', after: v })
    return v
  }

  async function updateChainVersion(versionId, patch) {
    const idx = operationChainVersions.value.findIndex(v => v.version_id === versionId)
    if (idx < 0) return false
    const existing = operationChainVersions.value[idx]
    if (existing.approval_state !== 'draft') return false
    const before = JSON.parse(JSON.stringify(existing))
    const next = { ...existing, ...patch, changed_at: nowIso(), changed_by: actor.value?.actor_id || null }
    await putSafe('operation_chain_versions', next)
    operationChainVersions.value[idx] = next
    await appendAudit({ action_type: 'update', object_type: 'operation_chain_version', object_id: existing.parent_object_id, version_id: versionId, change_summary: 'Updated draft chain version', before, after: next })
    return true
  }

  async function approveChainVersion(versionId, { activateNow = true } = {}) {
    if (!canApprove()) return { ok: false, errors: ['Not permitted: approver role required'] }
    const idx = operationChainVersions.value.findIndex(v => v.version_id === versionId)
    if (idx < 0) return { ok: false, errors: ['Version not found'] }
    const existing = operationChainVersions.value[idx]
    if (existing.approval_state !== 'draft') return { ok: false, errors: ['Only draft versions can be approved'] }
    if (violatesSelfApproval({ changedBy: existing.changed_by })) return { ok: false, errors: ['Self-approval is blocked by policy'] }

    const chainId = existing.parent_object_id
    const chain = chainById.value[chainId]
    if (!chain) return { ok: false, errors: ['Chain not found'] }

    const priorActive = chain.active_version_id ? chainVersionById.value[chain.active_version_id] : null
    const diff = diffOperationChainPayload(priorActive?.payload, existing.payload)

    const approved = {
      ...existing,
      approval_state: 'approved',
      approver: actor.value?.actor_id || null,
      approved_at: nowIso(),
      diff_metadata: diff
    }
    await putSafe('operation_chain_versions', approved)
    operationChainVersions.value[idx] = approved
    await appendAudit({ action_type: 'approve', object_type: 'operation_chain_version', object_id: chainId, version_id: versionId, change_summary: 'Approved chain version', before: existing, after: approved })

    const impacted = impactedRopasForChain(chainId, ropaEntries.value)
    const impactedActive = impacted.filter(r => r.status === 'active')
    if (impacted.length > 0) {
      const fields = affectsToRopaFields(diff.affects)
      await createImpactTasks({
        ropas: impacted,
        summary: `Chain change requires review: ${chain.name || chainId}`,
        objectRefs: [{ object_type: 'operation_chain', object_id: chainId, version_id: versionId, affected_fields: fields }]
      })
      for (const r of impacted) {
        if (r.status === 'active') await updateRopa(r.ropa_id, { status: 'in_review' }, { summary: 'Moved to in_review due to operation change' })
      }
    }

    const requireReview = Boolean(settings.value.governancePolicy?.impactReviewPolicy?.requireReviewBeforeActivation)
    if (activateNow && !(requireReview && impactedActive.length > 0)) {
      await activateChainVersion(chainId, versionId)
    }

    return { ok: true, errors: [], warnings: requireReview && impactedActive.length > 0 ? ['Activation blocked until impact review is completed'] : [] }
  }

  async function activateChainVersion(chainId, versionId) {
    const chain = chainById.value[chainId]
    const v = chainVersionById.value[versionId]
    if (!chain || !v) return false
    if (v.approval_state !== 'approved') return false

    const requireReview = Boolean(settings.value.governancePolicy?.impactReviewPolicy?.requireReviewBeforeActivation)
    if (requireReview && hasOpenImpactTasks({ object_type: 'operation_chain', object_id: chainId, version_id: versionId })) {
      return false
    }

    const before = { ...chain }
    const next = { ...chain, active_version_id: versionId, updated_at: nowIso() }
    await putSafe('operation_chains', next)
    const idx = operationChains.value.findIndex(c => c.operation_chain_id === chainId)
    if (idx >= 0) operationChains.value[idx] = next
    await appendAudit({ action_type: 'activate', object_type: 'operation_chain', object_id: chainId, version_id: versionId, change_summary: 'Activated chain version', before, after: next })
    return true
  }

  async function deprecateOperationChain(chainId, { rationale } = {}) {
    if (!hasPower(actorRole.value, 'editor')) return { ok: false, errors: ['Not permitted'] }
    const chain = chainById.value[chainId]
    if (!chain) return { ok: false, errors: ['Chain not found'] }
    const before = { ...chain }
    const next = { ...chain, status: 'deprecated', updated_at: nowIso() }
    await putSafe('operation_chains', next)
    const idx = operationChains.value.findIndex(c => c.operation_chain_id === chainId)
    if (idx >= 0) operationChains.value[idx] = next
    await appendAudit({ action_type: 'deprecate', object_type: 'operation_chain', object_id: chainId, change_summary: rationale || 'Deprecated operation chain', before, after: next })
    return { ok: true, errors: [] }
  }

  async function deleteDraftChainVersion(versionId, { rationale } = {}) {
    if (!hasPower(actorRole.value, 'admin')) return { ok: false, errors: ['Not permitted: admin role required'] }
    const v = chainVersionById.value[versionId]
    if (!v) return { ok: false, errors: ['Version not found'] }
    if (v.approval_state !== 'draft') return { ok: false, errors: ['Only draft versions can be hard-deleted'] }
    const chain = chainById.value[v.parent_object_id]
    if (chain?.active_version_id === versionId) return { ok: false, errors: ['Cannot delete active version'] }

    const before = { ...v }
    await deleteRecord(db.value, 'operation_chain_versions', versionId)
    operationChainVersions.value = operationChainVersions.value.filter(x => x.version_id !== versionId)
    await appendAudit({ action_type: 'hard_delete', object_type: 'operation_chain_version', object_id: v.parent_object_id, version_id: versionId, change_summary: rationale || 'Hard-deleted mistaken draft version', before, after: null })
    return { ok: true, errors: [] }
  }

  async function createImpactTasks({ ropas, summary, objectRefs }) {
    if (!db.value) return
    const created = []
    for (const r of ropas) {
      const t = makeDefaultReviewTask()
      t.task_type = 'impact_review'
      t.status = 'open'
      t.summary = summary
      t.created_by = actor.value?.actor_id || null
      t.object_refs = [{ object_type: 'ropa', object_id: r.ropa_id }, ...(Array.isArray(objectRefs) ? objectRefs : [])]
      await putSafe('review_tasks', t)
      created.push(t)
    }
    reviewTasks.value = [...created, ...reviewTasks.value]
  }

  async function closeReviewTask(taskId) {
    const idx = reviewTasks.value.findIndex(t => t.task_id === taskId)
    if (idx < 0) return false
    const before = { ...reviewTasks.value[idx] }
    const next = { ...reviewTasks.value[idx], status: 'closed' }
    await putSafe('review_tasks', next)
    reviewTasks.value[idx] = next
    await appendAudit({ action_type: 'close', object_type: 'review_task', object_id: taskId, change_summary: 'Closed review task', before, after: next })
    return true
  }

  
  async function exportWorkspaceObject() {
    return {
      exportMetadata: {
        exportType: 'Copperleaf Audit Desk Workspace',
        exportedAt: nowIso(),
        schemaVersion: 1
      },
      settings: settings.value,
      ropa_entries: ropaEntries.value,
      operation_steps: operationSteps.value,
      operation_step_versions: operationStepVersions.value,
      operation_chains: operationChains.value,
      operation_chain_versions: operationChainVersions.value,
      system_assets: systemAssets.value,
      parties: parties.value,
      transfer_catalog: transferCatalog.value,
      retention_catalog: retentionCatalog.value,
      controls_catalog: controlsCatalog.value,
      taxonomy: taxonomy.value,
      dpia_register: dpiaRegister.value,
      review_tasks: reviewTasks.value,
      audit_log: auditLog.value,
      requirement_libraries: requirementLibraries.value,
      requirements: requirements.value,
      risks: risks.value,
      breach_incidents: breachIncidents.value
    }
  }

  async function replaceWorkspaceFromObject(obj) {
    if (!db.value) return false
    busy.value = true
    try {
      const stores = [
        'ropa_entries',
        'operation_steps',
        'operation_step_versions',
        'operation_chains',
        'operation_chain_versions',
        'system_assets',
        'parties',
        'transfer_catalog',
        'retention_catalog',
        'controls_catalog',
        'taxonomy',
        'dpia_register',
        'review_tasks',
        'audit_log',
        'requirement_libraries',
        'requirements',
        'risks',
        'breach_incidents'
      ]
      for (const s of stores) await clearStore(db.value, s)

      settings.value = obj?.settings || makeDefaultSettings()
      await writeSettings()

      await putManySafe('ropa_entries', obj?.ropa_entries || [])
      await putManySafe('operation_steps', obj?.operation_steps || [])
      await putManySafe('operation_step_versions', obj?.operation_step_versions || [])
      await putManySafe('operation_chains', obj?.operation_chains || [])
      await putManySafe('operation_chain_versions', obj?.operation_chain_versions || [])
      await putManySafe('system_assets', obj?.system_assets || [])
      await putManySafe('parties', obj?.parties || [])
      await putManySafe('transfer_catalog', obj?.transfer_catalog || [])
      await putManySafe('retention_catalog', obj?.retention_catalog || [])
      await putManySafe('controls_catalog', obj?.controls_catalog || [])
      await putManySafe('taxonomy', obj?.taxonomy || [])
      await putManySafe('dpia_register', obj?.dpia_register || [])
      await putManySafe('review_tasks', obj?.review_tasks || [])
      await putManySafe('audit_log', obj?.audit_log || [])
      await putManySafe('requirement_libraries', obj?.requirement_libraries || [])
      await putManySafe('requirements', obj?.requirements || [])
      await putManySafe('risks', obj?.risks || [])
      await putManySafe('breach_incidents', obj?.breach_incidents || [])

      await loadAll()
      await backfillOperationsOwnership()
      await ensureSeedData()
      await appendAudit({ action_type: 'import', object_type: 'workspace', object_id: 'workspace', change_summary: 'Workspace replaced via import' })
      return true
    } finally {
      busy.value = false
    }
  }

  return {
    ready,
    busy,
    lastError,
    settings,
    ui,
    actor,
    actorRole,
    ropaEntries,
    operationSteps,
    operationStepVersions,
    operationChains,
    operationChainVersions,
    systemAssets,
    parties,
    transferCatalog,
    retentionCatalog,
    controlsCatalog,
    taxonomy,
    dpiaRegister,
    reviewTasks,
    auditLog,
    risks,
    breachIncidents,
    activeRopaId,
    activeRisks,
    activeBreachIncidents,
    requirementLibraries,
    requirements,
    ropaById,
    chainById,
    chainVersionById,
    stepById,
    stepVersionById,
    systemById,
    partyById,
    transferById,
    retentionById,
    controlById,
    derivedByRopaId,
    init,
    hardResetWorkspace,
    updateSettings,
    setActiveArea,
    select,
    requestAddOperation,
    setActiveRequirementLibrary,
    importRequirementLibraryFromText,
    createRopa,
    updateRopa,
    setRopaStatus,
    createSystemAsset,
    updateSystemAsset,
    createParty,
    updateParty,
    createTransfer,
    updateTransfer,
    createRetentionRule,
    updateRetentionRule,
    createControl,
    updateControl,
    createTaxonomyNode,
    updateTaxonomyNode,
    createDpiaRef,
    updateDpiaRef,
    createOperationStep,
    updateOperationStep,
    createStepDraftVersion,
    updateStepVersion,
    approveStepVersion,
    activateStepVersion,
    deprecateOperationStep,
    deleteDraftStepVersion,
    createOperationChain,
    updateOperationChain,
    createChainDraftVersion,
    updateChainVersion,
    approveChainVersion,
    activateChainVersion,
    deprecateOperationChain,
    deleteDraftChainVersion,
    closeReviewTask,
    addRisk,
    updateRisk,
    removeRisk,
    addBreachIncident,
    removeBreachIncident,
    createChainForActiveRopa,
    createStepAndOpen,
    ensureFlowForRopa,
    ensureEditableFlowVersion,
    exportWorkspaceObject,
    replaceWorkspaceFromObject
  }
})
