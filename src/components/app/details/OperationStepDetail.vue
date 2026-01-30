<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { useAppStore } from '../../../stores/appStore'
import TooltipIcon from '../TooltipIcon.vue'

const store = useAppStore()

const activateOnApprove = ref(true)
const banner = ref(null)

function backToFlows() {
  store.setActiveArea('operations')
  store.ui.activeOperations = 'chains'
}

const selectedStepId = computed(() => store.ui.selected.operation_step_id)
const step = computed(() => (selectedStepId.value ? store.stepById[selectedStepId.value] : null))

const stepsForActiveRopa = computed(() => {
  if (!store.activeRopaId) return []
  return store.operationSteps.filter(s => s.ropa_id === store.activeRopaId)
})

async function createNewStep() {
  if (!store.activeRopaId) {
    banner.value = 'Select an active processing activity (RoPA) to create a step.'
    return
  }
  const s = await store.createOperationStep()
  store.setActiveArea('operations')
  store.ui.activeOperations = 'steps'
  if (s) store.select('operation_step_id', s.operation_step_id)
}

watch(
  () => [store.activeRopaId, stepsForActiveRopa.value.length],
  () => {
    if (!store.activeRopaId) return
    const selected = store.ui.selected.operation_step_id
    if (selected) {
      const s = store.stepById[selected]
      if (s && s.ropa_id && s.ropa_id !== store.activeRopaId) {
        store.select('operation_step_id', null)
      }
    }
    if (!store.ui.selected.operation_step_id && stepsForActiveRopa.value.length > 0) {
      store.select('operation_step_id', stepsForActiveRopa.value[0].operation_step_id)
    }
  },
  { immediate: true }
)

const versions = computed(() => {
  if (!step.value) return []
  return store.operationStepVersions
    .filter(v => v.parent_object_id === step.value.operation_step_id)
    .slice()
    .sort((a, b) => (b.version_number || 0) - (a.version_number || 0))
})

const selectedVersionId = ref(null)

watch(
  () => step.value?.current_version_id,
  () => {
    if (!step.value) return
    selectedVersionId.value = step.value.current_version_id || step.value.active_version_id || versions.value[0]?.version_id || null
  },
  { immediate: true }
)

const selectedVersion = computed(() => {
  if (!selectedVersionId.value) return null
  return store.stepVersionById[selectedVersionId.value] || null
})

const edit = reactive({
  change_summary: '',
  payload: null
})

watch(
  () => selectedVersionId.value,
  () => {
    banner.value = null
    const v = selectedVersion.value
    edit.change_summary = v?.change_summary || ''
    edit.payload = v ? JSON.parse(JSON.stringify(v.payload || {})) : null
  },
  { immediate: true }
)

function splitLines(text) {
  return String(text || '')
    .split('\n')
    .map(s => s.trim())
    .filter(Boolean)
}

function joinLines(items) {
  return Array.isArray(items) ? items.join('\n') : ''
}

const inputCats = computed({
  get() {
    return joinLines(edit.payload?.input_data_categories)
  },
  set(v) {
    if (!edit.payload) return
    edit.payload.input_data_categories = splitLines(v)
  }
})

const outputCats = computed({
  get() {
    return joinLines(edit.payload?.output_data_categories)
  },
  set(v) {
    if (!edit.payload) return
    edit.payload.output_data_categories = splitLines(v)
  }
})

function toggleMulti(field, id) {
  if (!edit.payload) return
  const cur = Array.isArray(edit.payload[field]) ? edit.payload[field] : []
  edit.payload[field] = cur.includes(id) ? cur.filter(x => x !== id) : [...cur, id]
}

async function saveDraft() {
  if (!selectedVersion.value || selectedVersion.value.approval_state !== 'draft') return
  banner.value = null
  const ok = await store.updateStepVersion(selectedVersion.value.version_id, {
    change_summary: edit.change_summary,
    payload: edit.payload
  })
  if (!ok) banner.value = 'Could not save draft (is it approved already?)'
}

async function createDraft() {
  if (!step.value) return
  banner.value = null
  const from = step.value.active_version_id || step.value.current_version_id || versions.value[0]?.version_id
  if (!from) {
    banner.value = 'No base version available'
    return
  }
  const v = await store.createStepDraftVersion(step.value.operation_step_id, from)
  if (!v) banner.value = 'Could not create draft version'
  else selectedVersionId.value = v.version_id
}

async function approveSelected() {
  if (!selectedVersion.value) return
  banner.value = null
  const res = await store.approveStepVersion(selectedVersion.value.version_id, { activateNow: activateOnApprove.value })
  if (!res.ok) banner.value = res.errors.join('\n')
  else if (Array.isArray(res.warnings) && res.warnings.length > 0) banner.value = res.warnings.join('\n')
}

async function activateSelected() {
  if (!selectedVersion.value || !step.value) return
  banner.value = null
  const ok = await store.activateStepVersion(step.value.operation_step_id, selectedVersion.value.version_id)
  if (!ok) banner.value = 'Could not activate version'
}

async function deprecateStep() {
  if (!step.value) return
  banner.value = null
  const res = await store.deprecateOperationStep(step.value.operation_step_id)
  if (!res.ok) banner.value = res.errors.join('\n')
}

async function hardDeleteDraft() {
  if (!selectedVersion.value) return
  if (selectedVersion.value.approval_state !== 'draft') return
  banner.value = null
  const res = await store.deleteDraftStepVersion(selectedVersion.value.version_id, { rationale: 'Mistaken draft' })
  if (!res.ok) banner.value = res.errors.join('\n')
  else selectedVersionId.value = step.value?.current_version_id || step.value?.active_version_id || versions.value[0]?.version_id || null
}

function setStepTitle(title) {
  if (!step.value) return
  store.updateOperationStep(step.value.operation_step_id, { title }, { summary: 'Updated step title' })
}

const isAdmin = computed(() => store.actorRole === 'admin')

const impactedRopas = computed(() => {
  if (!step.value) return []
  const stepId = step.value.operation_step_id
  const out = []
  for (const ropa of store.ropaEntries) {
    const chainIds = Array.isArray(ropa.linked_operation_chain_refs) ? ropa.linked_operation_chain_refs : []
    let hit = false
    for (const chainId of chainIds) {
      const chain = store.chainById[chainId]
      const v = chain?.active_version_id ? store.chainVersionById[chain.active_version_id] : null
      const steps = Array.isArray(v?.payload?.steps) ? v.payload.steps : []
      if (steps.includes(stepId)) {
        hit = true
        break
      }
    }
    if (hit) out.push(ropa)
  }
  return out
})

async function assignStepToActiveRopa() {
  if (!step.value) return
  const ropaId = store.activeRopaId
  if (!ropaId) return
  if (step.value.ropa_id && step.value.ropa_id !== ropaId) {
    banner.value = `Blocked: step belongs to another processing activity (${step.value.ropa_id}).`
    return
  }
  await store.updateOperationStep(step.value.operation_step_id, { ropa_id: ropaId }, { summary: 'Assigned step owner RoPA' })
  banner.value = 'Step assigned to active processing activity.'
}
</script>

<template>
  <div v-if="!step" class="c-card">
    <div class="c-card-head">
      <h3 class="c-card-title">Operation steps</h3>
      <span class="c-kicker">reusable</span>
    </div>
    <div class="c-empty">No step selected. Create one to add to a flow.</div>
    <div class="c-row" style="margin-top: 12px">
      <button class="c-btn c-btn-primary" @click="createNewStep">New step</button>
    </div>
  </div>

  <div v-else>
    <div v-if="banner" class="c-card" style="border-color: rgb(var(--warn) / 1)">
      <pre style="margin: 0"><code>{{ banner }}</code></pre>
    </div>

    <div class="c-card">
      <div class="c-card-head">
        <h3 class="c-card-title">Step</h3>
        <span class="c-badge">{{ step.status }}</span>
      </div>

      <div class="c-row" style="margin-bottom: 12px">
        <button class="c-btn c-btn-secondary" @click="backToFlows">Back to flows</button>
        <TooltipIcon text="Returns to operation flows. Add this step to a flow in the flow builder." />
      </div>

      <div class="c-grid-2">
        <div class="c-field">
          <label class="c-label">Step ID</label>
          <input class="c-input" :value="step.operation_step_id" type="text" disabled />
        </div>
        <div class="c-field">
          <label class="c-label">Title</label>
          <input class="c-input" :value="step.title" type="text" @input="setStepTitle($event.target.value)" />
        </div>
      </div>

      <div class="c-row" style="margin-top: 12px">
        <span class="c-badge">active: <code>{{ step.active_version_id || 'none' }}</code></span>
        <span class="c-badge">current: <code>{{ step.current_version_id || 'none' }}</code></span>
      </div>
    </div>

    <div v-if="!step.ropa_id" class="c-card" style="border-color: rgb(var(--warn) / 1)">
      <div class="c-card-head">
        <h3 class="c-card-title">Ownership</h3>
        <span class="c-kicker">required</span>
      </div>
      <div class="c-empty" style="text-align: left">
        This step is unassigned. Assign it to the active processing activity so it is not orphaned.
      </div>
      <div class="c-row" style="margin-top: 12px">
        <button class="c-btn c-btn-primary" :disabled="!store.activeRopaId" @click="assignStepToActiveRopa">Assign to active processing activity</button>
      </div>
    </div>

    <div class="c-card">
      <div class="c-card-head">
        <h3 class="c-card-title">Versions</h3>
        <div class="c-row">
          <button class="c-btn c-btn-secondary" @click="createNewStep">New step</button>
          <TooltipIcon text="Creates another step (draft v1). Use this when you want a separate operation, not a new version of the same step." />
          <button class="c-btn c-btn-secondary" @click="createDraft">New draft</button>
          <button class="c-btn c-btn-quiet" @click="deprecateStep">Deprecate</button>
        </div>
      </div>

      <div class="c-row" style="gap: 8px">
        <button
          v-for="v in versions"
          :key="v.version_id"
          class="c-btn c-btn-secondary"
          :style="selectedVersionId === v.version_id ? 'border-color: rgb(var(--primary) / 1)' : ''"
          @click="selectedVersionId = v.version_id"
        >
          v{{ v.version_number }}
          <span class="c-badge">{{ v.approval_state }}</span>
        </button>
      </div>
    </div>

    <div v-if="!selectedVersion || !edit.payload" class="c-empty">Select a version to view/edit.</div>

    <div v-else class="c-card">
      <div class="c-card-head">
        <h3 class="c-card-title">Version detail</h3>
        <span class="c-badge">{{ selectedVersion.approval_state }}</span>
      </div>

      <div class="c-grid-2">
        <div class="c-field">
          <label class="c-label">Change summary</label>
          <input class="c-input" v-model="edit.change_summary" type="text" placeholder="What changed and why" :disabled="selectedVersion.approval_state !== 'draft'" />
        </div>

        <div class="c-field">
          <label class="c-label">Step type</label>
          <select class="c-select" v-model="edit.payload.step_type" :disabled="selectedVersion.approval_state !== 'draft'">
            <option value="collect">collect</option>
            <option value="ingest">ingest</option>
            <option value="store">store</option>
            <option value="access">access</option>
            <option value="transform">transform</option>
            <option value="analyze">analyze</option>
            <option value="disclose">disclose</option>
            <option value="export">export</option>
            <option value="delete">delete</option>
            <option value="anonymize">anonymize</option>
            <option value="pseudonymize">pseudonymize</option>
            <option value="backup">backup</option>
            <option value="restore">restore</option>
          </select>
        </div>
      </div>

      <div class="c-field">
        <label class="c-label">Description</label>
        <textarea class="c-textarea" v-model="edit.payload.description" rows="4" :disabled="selectedVersion.approval_state !== 'draft'"></textarea>
      </div>

      <div class="c-grid-2">
        <div class="c-field">
          <label class="c-label">Executing system</label>
          <select class="c-select" v-model="edit.payload.executing_system_ref" :disabled="selectedVersion.approval_state !== 'draft'">
            <option :value="null">None</option>
            <option v-for="s in store.systemAssets" :key="s.system_asset_id" :value="s.system_asset_id">{{ s.name || s.system_asset_id }}</option>
          </select>
        </div>
        <div class="c-field">
          <label class="c-label">Executing party</label>
          <select class="c-select" v-model="edit.payload.executing_party_ref" :disabled="selectedVersion.approval_state !== 'draft'">
            <option :value="null">None</option>
            <option v-for="p in store.parties" :key="p.party_id" :value="p.party_id">{{ p.name || p.party_id }}</option>
          </select>
        </div>
      </div>

      <div class="c-grid-2">
        <div class="c-field">
          <label class="c-label">Disclosure recipients</label>
          <div class="c-row" style="gap: 8px">
            <button
              v-for="p in store.parties"
              :key="p.party_id"
              class="c-btn c-btn-secondary"
              :disabled="selectedVersion.approval_state !== 'draft'"
              :style="(edit.payload.disclosure_recipient_refs || []).includes(p.party_id) ? 'border-color: rgb(var(--primary) / 1)' : ''"
              @click="toggleMulti('disclosure_recipient_refs', p.party_id)"
            >
              {{ p.name || p.party_id }}
            </button>
          </div>
        </div>

        <div class="c-field">
          <label class="c-label">Transfer</label>
          <select class="c-select" v-model="edit.payload.transfer_ref" :disabled="selectedVersion.approval_state !== 'draft'">
            <option :value="null">None</option>
            <option v-for="t in store.transferCatalog" :key="t.transfer_id" :value="t.transfer_id">{{ t.name || t.transfer_id }}</option>
          </select>
        </div>
      </div>

      <div class="c-grid-2">
        <div class="c-field">
          <label class="c-label">Retention effect</label>
          <select class="c-select" v-model="edit.payload.retention_effect_ref" :disabled="selectedVersion.approval_state !== 'draft'">
            <option :value="null">None</option>
            <option v-for="r in store.retentionCatalog" :key="r.retention_id" :value="r.retention_id">{{ r.name || r.retention_id }}</option>
          </select>
        </div>
        <div class="c-field">
          <label class="c-label">Controls applied</label>
          <div class="c-row" style="gap: 8px">
            <button
              v-for="c in store.controlsCatalog"
              :key="c.control_id"
              class="c-btn c-btn-secondary"
              :disabled="selectedVersion.approval_state !== 'draft'"
              :style="(edit.payload.security_controls_refs || []).includes(c.control_id) ? 'border-color: rgb(var(--primary) / 1)' : ''"
              @click="toggleMulti('security_controls_refs', c.control_id)"
            >
              {{ c.name || c.control_id }}
            </button>
          </div>
        </div>
      </div>

      <div class="c-grid-2">
        <div class="c-field">
          <label class="c-label">Input data categories (one per line)</label>
          <textarea class="c-textarea" v-model="inputCats" rows="4" :disabled="selectedVersion.approval_state !== 'draft'"></textarea>
        </div>
        <div class="c-field">
          <label class="c-label">Output data categories (one per line)</label>
          <textarea class="c-textarea" v-model="outputCats" rows="4" :disabled="selectedVersion.approval_state !== 'draft'"></textarea>
        </div>
      </div>

      <div class="c-row" style="margin-top: 12px">
        <button class="c-btn c-btn-primary" :disabled="selectedVersion.approval_state !== 'draft'" @click="saveDraft">Save draft</button>
        <TooltipIcon text="Saves changes to this draft version. Approved versions cannot be edited in place." />
        <label class="c-row" style="gap: 8px">
          <input v-model="activateOnApprove" type="checkbox" />
          <span class="c-help">Activate on approve</span>
        </label>
        <button class="c-btn c-btn-secondary" :disabled="selectedVersion.approval_state !== 'draft'" @click="approveSelected">Approve</button>
        <TooltipIcon text="Approves this version. Approval triggers impact analysis and may create review tasks." />
        <button class="c-btn c-btn-secondary" :disabled="selectedVersion.approval_state !== 'approved'" @click="activateSelected">Activate</button>
        <TooltipIcon text="Marks this approved version as active for all flows referencing this step (subject to impact review policy)." />
        <button
          class="c-btn c-btn-quiet"
          :disabled="!isAdmin || selectedVersion.approval_state !== 'draft'"
          @click="hardDeleteDraft"
        >
          Hard delete draft
        </button>
      </div>
    </div>

    <div class="c-card">
      <div class="c-card-head">
        <h3 class="c-card-title">Impact preview</h3>
        <span class="c-badge">{{ impactedRopas.length }}</span>
      </div>
      <div v-if="impactedRopas.length === 0" class="c-empty">No linked RoPAs currently use this operation in their active flows.</div>
      <table v-else class="c-table">
        <thead>
          <tr>
            <th>RoPA</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="r in impactedRopas" :key="r.ropa_id" style="cursor: pointer" @click="store.setActiveArea('ropa'); store.select('ropa_id', r.ropa_id)">
            <td>{{ r.name || r.ropa_id }}</td>
            <td><span class="c-badge">{{ r.status }}</span></td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
