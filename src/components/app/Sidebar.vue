<script setup>
import { computed, ref } from 'vue'
import { useAppStore } from '../../stores/appStore'
import TooltipIcon from './TooltipIcon.vue'
import { calculateRopaCompletion } from '../../lib/domain/ropaCompletion'

const store = useAppStore()

const query = ref('')
const statusFilter = ref('all')
const onlyDue = ref(false)
const onlyTransfers = ref(false)
const showTools = ref(false)

const navSections = computed(() => [
  {
    title: 'Register',
    kicker: 'core records',
    items: [
      { id: 'ropa', label: 'Processing Activities', icon: '📋' },
      { id: 'operations', label: 'Operations', icon: '⚙️' },
      { id: 'requirements', label: 'Requirements', icon: '📜' }
    ]
  },
  {
    title: 'Risk & Compliance',
    kicker: 'monitoring',
    items: [
      { id: 'risks', label: 'Risk Register', icon: '⚠️' },
      { id: 'breach', label: 'Breach Log', icon: '🚨' },
      { id: 'review', label: 'Review Queue', icon: '✓' }
    ]
  },
  {
    title: 'Reference Data',
    kicker: 'catalogs',
    items: [
      { id: 'systems', label: 'Systems/Assets', icon: '🖥️' },
      { id: 'catalogs', label: 'Catalogs', icon: '📁' }
    ]
  }
])

const toolAreas = computed(() => [
  { id: 'reports', label: 'Reports', icon: '📊' },
  { id: 'audit', label: 'Audit Log', icon: '📝' },
  { id: 'settings', label: 'Settings', icon: '⚙️' }
])

const areas = computed(() => [
  { id: 'ropa', label: 'Processing Activities' },
  { id: 'operations', label: 'Operations' },
  { id: 'requirements', label: 'Requirements' },
  { id: 'risks', label: 'Risk Register' },
  { id: 'breach', label: 'Breach Log' },
  { id: 'systems', label: 'Systems/Assets' },
  { id: 'catalogs', label: 'Catalogs' },
  { id: 'review', label: 'Review Queue' },
  { id: 'reports', label: 'Reports' }
])

const openTaskCount = computed(() => store.reviewTasks.filter(t => t.status === 'open').length)

const ropaList = computed(() => {
  const q = query.value.trim().toLowerCase()
  const f = statusFilter.value
  const now = new Date()
  return store.ropaEntries
    .filter(r => (f === 'all' ? true : r.status === f))
    .filter(r => {
      if (!onlyDue.value) return true
      if (r.status !== 'active') return false
      const d = r.next_review_due_at ? new Date(r.next_review_due_at) : null
      if (!d || Number.isNaN(d.getTime())) return false
      return d.getTime() <= now.getTime()
    })
    .filter(r => {
      if (!onlyTransfers.value) return true
      return r.international_transfers?.flag === 'yes'
    })
    .filter(r => {
      if (!q) return true
      return (r.name || '').toLowerCase().includes(q) || (r.ropa_id || '').toLowerCase().includes(q)
    })
    .map(r => ({
      ...r,
      completion: calculateRopaCompletion(r)
    }))
})

const stepList = computed(() => {
  const q = query.value.trim().toLowerCase()
  const ropaId = store.activeRopaId
  return store.operationSteps.filter(s => {
    if (!ropaId) return false
    if (s.ropa_id && s.ropa_id !== ropaId) return false
    if (!q) return true
    return (s.title || '').toLowerCase().includes(q) || (s.operation_step_id || '').toLowerCase().includes(q)
  })
})

const chainList = computed(() => {
  const q = query.value.trim().toLowerCase()
  const ropaId = store.activeRopaId
  return store.operationChains.filter(c => {
    if (!ropaId) return false
    if (c.ropa_id && c.ropa_id !== ropaId) return false
    if (!q) return true
    return (c.name || '').toLowerCase().includes(q) || (c.operation_chain_id || '').toLowerCase().includes(q)
  })
})

const systemList = computed(() => {
  const q = query.value.trim().toLowerCase()
  return store.systemAssets.filter(s => {
    if (!q) return true
    return (s.name || '').toLowerCase().includes(q) || (s.system_asset_id || '').toLowerCase().includes(q)
  })
})

const catalogOptions = [
  { id: 'parties', label: 'Parties', icon: '👥' },
  { id: 'transfers', label: 'Transfers', icon: '🌍' },
  { id: 'retention', label: 'Retention', icon: '📅' },
  { id: 'controls', label: 'Controls', icon: '🛡️' },
  { id: 'taxonomy', label: 'Taxonomy', icon: '🏷️' },
  { id: 'dpia', label: 'DPIA', icon: '📋' }
]

const catalogList = computed(() => {
  const q = query.value.trim().toLowerCase()
  const type = store.ui.activeCatalog
  let list = []
  if (type === 'parties') list = store.parties
  if (type === 'transfers') list = store.transferCatalog
  if (type === 'retention') list = store.retentionCatalog
  if (type === 'controls') list = store.controlsCatalog
  if (type === 'taxonomy') list = store.taxonomy
  if (type === 'dpia') list = store.dpiaRegister

  return list.filter(x => {
    if (!q) return true
    const text = (x.name || x.label || '').toLowerCase()
    const id = String(
      x.party_id || x.transfer_id || x.retention_id || x.control_id || x.taxonomy_id || x.dpia_id || ''
    ).toLowerCase()
    return text.includes(q) || id.includes(q)
  })
})

const taskList = computed(() => {
  const q = query.value.trim().toLowerCase()
  return store.reviewTasks
    .filter(t => t.status === 'open')
    .filter(t => (!q ? true : (t.summary || '').toLowerCase().includes(q) || (t.task_id || '').toLowerCase().includes(q)))
})

function selectArea(id) {
  store.setActiveArea(id)
  query.value = ''
}

function badgeForArea(id) {
  if (id === 'ropa') return store.ropaEntries.length
  if (id === 'operations') return store.operationChains.length + store.operationSteps.length
  if (id === 'risks') return store.activeRisks.length
  if (id === 'breach') return store.activeBreachIncidents.length
  if (id === 'systems') return store.systemAssets.length
  if (id === 'catalogs') return store.parties.length + store.transferCatalog.length + store.retentionCatalog.length + store.controlsCatalog.length
  if (id === 'review') return openTaskCount.value
  if (id === 'requirements') return store.requirementLibraries.length
  if (id === 'audit') return store.auditLog.length
  return null
}

const newLabel = computed(() => {
  const a = store.ui.activeArea
  if (a === 'ropa') return 'New RoPA'
  if (a === 'operations') {
    if (store.ui.activeOperations === 'steps') return 'New step'
    if (store.ui.activeOperations === 'chains') return 'New flow'
    return 'Add operation'
  }
  if (a === 'systems') return 'New system'
  if (a === 'catalogs') return 'New item'
  if (a === 'risks') return 'Add risk'
  if (a === 'breach') return 'Add incident'
  return 'New'
})

async function createNew() {
  const a = store.ui.activeArea
  if (a === 'ropa') return store.createRopa()
  if (a === 'operations') {
    if (!store.activeRopaId) return null
    if (store.ui.activeOperations === 'steps') {
      const s = await store.createOperationStep()
      store.setActiveArea('operations')
      store.ui.activeOperations = 'steps'
      if (s) store.select('operation_step_id', s.operation_step_id)
      return s
    }
    if (store.ui.activeOperations === 'chains') {
      const c = await store.createOperationChain()
      store.setActiveArea('operations')
      store.ui.activeOperations = 'chains'
      if (c) store.select('operation_chain_id', c.operation_chain_id)
      return c
    }
    return store.requestAddOperation({ connectFromSelected: false })
  }
  if (a === 'risks') {
    store.setActiveArea('risks')
    return null
  }
  if (a === 'breach') {
    store.setActiveArea('breach')
    return null
  }
  if (a === 'systems') return store.createSystemAsset()
  if (a === 'catalogs') {
    if (store.ui.activeCatalog === 'parties') return store.createParty()
    if (store.ui.activeCatalog === 'transfers') return store.createTransfer()
    if (store.ui.activeCatalog === 'retention') return store.createRetentionRule()
    if (store.ui.activeCatalog === 'controls') return store.createControl()
    if (store.ui.activeCatalog === 'taxonomy') return store.createTaxonomyNode()
    if (store.ui.activeCatalog === 'dpia') return store.createDpiaRef()
  }
}

function openOperationsMap() {
  store.setActiveArea('operations')
  store.ui.activeOperations = 'map'
}

function openOperationsSteps() {
  store.setActiveArea('operations')
  store.ui.activeOperations = 'steps'
}

function openOperationsFlows() {
  store.setActiveArea('operations')
  store.ui.activeOperations = 'chains'
}

const newDisabled = computed(() => {
  const a = store.ui.activeArea
  if ((a === 'operations' || a === 'risks' || a === 'breach') && !store.activeRopaId) return true
  return false
})

function setActiveRopa(id) {
  store.select('ropa_id', id)
}

const riskList = computed(() => {
  const q = query.value.trim().toLowerCase()
  return store.activeRisks.filter(r => {
    if (!q) return true
    return (r.title || '').toLowerCase().includes(q) || (r.risk_id || '').toLowerCase().includes(q)
  })
})

const incidentList = computed(() => {
  const q = query.value.trim().toLowerCase()
  return store.activeBreachIncidents.filter(i => {
    if (!q) return true
    return (i.title || '').toLowerCase().includes(q) || (i.incident_id || '').toLowerCase().includes(q)
  })
})

function selectItem(kind, id) {
  store.select(kind, id)
}
</script>

<template>
  <aside class="c-sidebar">
    <div class="c-sidebar-head">
      <h2 class="c-sidebar-title">Workspace</h2>
      <p class="c-sidebar-subtitle">Pick an area, then select a record</p>
    </div>

    <div class="c-sidebar-body">
      <!-- Navigation sections -->
      <template v-for="section in navSections" :key="section.title">
        <div class="c-card c-card-nav">
          <div class="c-card-head">
            <h3 class="c-card-title">{{ section.title }}</h3>
            <span class="c-kicker">{{ section.kicker }}</span>
          </div>

          <div class="c-nav-items">
            <button
              v-for="item in section.items"
              :key="item.id"
              class="c-nav-item"
              :class="{ 'c-nav-item-active': store.ui.activeArea === item.id }"
              @click="selectArea(item.id)"
            >
              <span class="c-nav-icon">{{ item.icon }}</span>
              <span class="c-nav-label">{{ item.label }}</span>
              <span v-if="badgeForArea(item.id) !== null" class="c-badge c-badge-sm">{{ badgeForArea(item.id) }}</span>
            </button>
          </div>
        </div>
      </template>

      <!-- Tools section (collapsible) -->
      <div class="c-card c-card-nav">
        <button class="c-card-head c-card-head-toggle" @click="showTools = !showTools">
          <h3 class="c-card-title">Tools</h3>
          <span class="c-badge">{{ showTools ? '−' : '+' }}</span>
        </button>

        <div v-if="showTools" class="c-nav-items">
          <button
            v-for="item in toolAreas"
            :key="item.id"
            class="c-nav-item"
            :class="{ 'c-nav-item-active': store.ui.activeArea === item.id }"
            @click="selectArea(item.id)"
          >
            <span class="c-nav-icon">{{ item.icon }}</span>
            <span class="c-nav-label">{{ item.label }}</span>
            <span v-if="badgeForArea(item.id) !== null" class="c-badge c-badge-sm">{{ badgeForArea(item.id) }}</span>
          </button>
        </div>
      </div>

      <div class="c-card">
        <div class="c-card-head">
          <h3 class="c-card-title">Context</h3>
          <span class="c-kicker">active RoPA</span>
        </div>

        <div class="c-field">
          <label class="c-label">
            Processing activity
            <TooltipIcon text="Select the RoPA you are currently working on. Risks and incidents are scoped to this RoPA. Flows can be linked to it." />
          </label>
          <select class="c-select" :value="store.ui.selected.ropa_id" @change="setActiveRopa($event.target.value)">
            <option :value="null">Select...</option>
            <option v-for="r in store.ropaEntries" :key="r.ropa_id" :value="r.ropa_id">{{ r.name || 'Untitled' }}</option>
          </select>
          <p class="c-help">Risks and incidents are scoped to the selected RoPA.</p>
        </div>

        <div class="c-row">
          <button class="c-btn c-btn-secondary" @click="store.setActiveArea('ropa')">Open RoPA</button>
          <button class="c-btn c-btn-secondary" @click="store.setActiveArea('operations')">Open operations</button>
        </div>
      </div>

      <div class="c-card">
        <div class="c-card-head">
          <h3 class="c-card-title">Browse</h3>
          <button class="c-btn c-btn-primary" :disabled="newDisabled" @click="createNew">{{ newLabel }}</button>
        </div>

        <div class="c-field">
          <label class="c-label">Search</label>
          <input v-model="query" class="c-input" type="text" placeholder="Filter by name or ID" />
        </div>

        <div v-if="store.ui.activeArea === 'ropa'" class="c-row">
          <div class="c-field c-flex-1">
            <label class="c-label">Status</label>
            <select v-model="statusFilter" class="c-select">
              <option value="all">All</option>
              <option value="draft">Draft</option>
              <option value="in_review">In review</option>
              <option value="active">Active</option>
              <option value="deprecated">Deprecated</option>
              <option value="archived">Archived</option>
            </select>
          </div>
          <div class="c-field c-flex-1">
            <label class="c-label">Quick filters</label>
            <label class="c-row c-gap-8">
              <input v-model="onlyDue" type="checkbox" />
              <span class="c-help">Due</span>
            </label>
            <label class="c-row c-gap-8">
              <input v-model="onlyTransfers" type="checkbox" />
              <span class="c-help">Transfers</span>
            </label>
          </div>
        </div>

        <div v-if="store.ui.activeArea === 'operations'" class="c-row c-gap-8">
          <button
            class="c-btn c-btn-secondary"
            :class="{ 'c-btn-tab-active': store.ui.activeOperations === 'map' }"
            @click="openOperationsMap"
          >
            Map
          </button>
          <button
            class="c-btn c-btn-secondary"
            :class="{ 'c-btn-tab-active': store.ui.activeOperations === 'steps' }"
            @click="openOperationsSteps"
          >
            Steps
          </button>
          <button
            class="c-btn c-btn-secondary"
            :class="{ 'c-btn-tab-active': store.ui.activeOperations === 'chains' }"
            @click="openOperationsFlows"
          >
            Flows
          </button>
          <TooltipIcon text="Map builds a RoPA-scoped operations map. Steps and flows are the underlying objects (single-owner per processing activity)." />
        </div>

        <div v-if="store.ui.activeArea === 'catalogs'" class="c-field">
          <label class="c-label">Catalog type</label>
          <div class="c-catalog-tabs">
            <button
              v-for="c in catalogOptions"
              :key="c.id"
              class="c-catalog-tab"
              :class="{ 'c-catalog-tab-active': store.ui.activeCatalog === c.id }"
              @click="store.ui.activeCatalog = c.id"
              :title="c.label"
            >
              <span>{{ c.icon }}</span>
              <span class="c-catalog-tab-label">{{ c.label }}</span>
            </button>
          </div>
        </div>

        <div v-if="store.ui.activeArea === 'ropa'" class="c-mt-10">
          <div v-if="ropaList.length === 0" class="c-empty">No RoPA entries</div>
          <table v-else class="c-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Status</th>
                <th>Complete</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="r in ropaList"
                :key="r.ropa_id"
                class="c-cursor-pointer"
                :class="{ 'c-table-row-selected': store.ui.selected.ropa_id === r.ropa_id }"
                @click="selectItem('ropa_id', r.ropa_id)"
              >
                <td>
                  <div class="c-font-semibold">{{ r.name || 'Untitled' }}</div>
                  <div class="c-kicker c-mt-2">{{ r.ropa_id }}</div>
                </td>
                <td>
                  <span class="c-badge">{{ r.status }}</span>
                </td>
                <td>
                  <div class="c-completion-bar" :title="r.completion.missing.length ? 'Missing: ' + r.completion.missing.join(', ') : 'Complete'">
                    <div class="c-completion-fill" :style="{ width: r.completion.percent + '%' }"></div>
                    <span class="c-completion-text">{{ r.completion.percent }}%</span>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-else-if="store.ui.activeArea === 'operations'" class="c-mt-10">
          <div v-if="!store.activeRopaId" class="c-empty">Select a processing activity in Context to browse operations.</div>

          <div v-else-if="store.ui.activeOperations === 'steps'">
            <div v-if="stepList.length === 0" class="c-empty">No steps for this processing activity.</div>
            <table v-else class="c-table">
              <thead>
                <tr>
                  <th>Step</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="s in stepList"
                  :key="s.operation_step_id"
                  class="c-cursor-pointer"
                  :class="{ 'c-table-row-selected': store.ui.selected.operation_step_id === s.operation_step_id }"
                  @click="selectItem('operation_step_id', s.operation_step_id)"
                >
                  <td>
                    <div class="c-font-semibold">{{ s.title || 'Untitled step' }}</div>
                    <div class="c-kicker c-mt-2">{{ s.operation_step_id }}</div>
                  </td>
                  <td>
                    <span class="c-badge" :class="!s.ropa_id ? 'c-badge-warn' : ''">{{ !s.ropa_id ? 'unassigned' : s.status }}</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div v-else-if="store.ui.activeOperations === 'chains'">
            <div v-if="chainList.length === 0" class="c-empty">No flows for this processing activity.</div>
            <table v-else class="c-table">
              <thead>
                <tr>
                  <th>Flow</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="c in chainList"
                  :key="c.operation_chain_id"
                  class="c-cursor-pointer"
                  :class="{ 'c-table-row-selected': store.ui.selected.operation_chain_id === c.operation_chain_id }"
                  @click="selectItem('operation_chain_id', c.operation_chain_id)"
                >
                  <td>
                    <div class="c-font-semibold">{{ c.name || 'Untitled flow' }}</div>
                    <div class="c-kicker c-mt-2">{{ c.operation_chain_id }}</div>
                  </td>
                  <td>
                    <span class="c-badge" :class="!c.ropa_id ? 'c-badge-warn' : ''">{{ !c.ropa_id ? 'unassigned' : c.status }}</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div v-else class="c-empty">Use the main pane to edit the operations map.</div>
        </div>

        <div v-else-if="store.ui.activeArea === 'systems'" class="c-mt-10">
          <div v-if="systemList.length === 0" class="c-empty">No systems/assets</div>
          <table v-else class="c-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Type</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="s in systemList"
                :key="s.system_asset_id"
                class="c-cursor-pointer"
                @click="selectItem('system_asset_id', s.system_asset_id)"
              >
                <td>
                  <div class="c-font-semibold">{{ s.name || 'Untitled system' }}</div>
                  <div class="c-kicker c-mt-2">{{ s.system_asset_id }}</div>
                </td>
                <td><span class="c-badge">{{ s.asset_type }}</span></td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-else-if="store.ui.activeArea === 'catalogs'" class="c-mt-10">
          <div v-if="catalogList.length === 0" class="c-empty">No catalog items</div>
          <table v-else class="c-table">
            <thead>
              <tr>
                <th>Item</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="x in catalogList"
                :key="x.party_id || x.transfer_id || x.retention_id || x.control_id || x.taxonomy_id || x.dpia_id"
                class="c-cursor-pointer"
                @click="selectItem(
                  store.ui.activeCatalog === 'parties'
                    ? 'party_id'
                    : store.ui.activeCatalog === 'transfers'
                      ? 'transfer_id'
                      : store.ui.activeCatalog === 'retention'
                        ? 'retention_id'
                        : store.ui.activeCatalog === 'controls'
                          ? 'control_id'
                          : store.ui.activeCatalog === 'taxonomy'
                            ? 'taxonomy_id'
                            : 'dpia_id',
                  x.party_id || x.transfer_id || x.retention_id || x.control_id || x.taxonomy_id || x.dpia_id
                )"
              >
                <td>
                  <div class="c-font-semibold">{{ x.name || x.label || 'Untitled' }}</div>
                </td>
                <td><span class="c-badge">{{ x.status || 'active' }}</span></td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-else-if="store.ui.activeArea === 'review'" class="c-mt-10">
          <div v-if="taskList.length === 0" class="c-empty">No open review tasks</div>
          <table v-else class="c-table">
            <thead>
              <tr>
                <th>Task</th>
                <th>Type</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="t in taskList" :key="t.task_id" class="c-cursor-pointer" @click="selectItem('review_task_id', t.task_id)">
                <td>
                  <div class="c-font-semibold">{{ t.summary || 'Review task' }}</div>
                  <div class="c-kicker c-mt-2">{{ t.task_id }}</div>
                </td>
                <td><span class="c-badge">{{ t.task_type }}</span></td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-else-if="store.ui.activeArea === 'risks'" class="c-mt-10">
          <div v-if="!store.activeRopaId" class="c-empty">Select a RoPA to view risks.</div>
          <div v-else-if="riskList.length === 0" class="c-empty">No risks for this RoPA.</div>
          <table v-else class="c-table">
            <thead>
              <tr>
                <th>Risk</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="r in riskList" :key="r.risk_id" class="c-cursor-pointer" @click="store.setActiveArea('risks')">
                <td>
                  <div class="c-font-semibold">{{ r.title }}</div>
                  <div class="c-kicker c-mt-2">{{ r.risk_id }}</div>
                </td>
                <td><span class="c-badge">{{ r.impact }} / {{ r.likelihood }}</span></td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-else-if="store.ui.activeArea === 'breach'" class="c-mt-10">
          <div v-if="!store.activeRopaId" class="c-empty">Select a RoPA to view incidents.</div>
          <div v-else-if="incidentList.length === 0" class="c-empty">No incidents for this RoPA.</div>
          <table v-else class="c-table">
            <thead>
              <tr>
                <th>Incident</th>
                <th>Severity</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="i in incidentList" :key="i.incident_id" class="c-cursor-pointer" @click="store.setActiveArea('breach')">
                <td>
                  <div class="c-font-semibold">{{ i.title }}</div>
                  <div class="c-kicker c-mt-2">{{ i.incident_id }}</div>
                </td>
                <td><span class="c-badge">{{ i.severity }}</span></td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-else class="c-empty c-mt-10">
          Use the main pane for this area.
        </div>
      </div>
    </div>
  </aside>
</template>
