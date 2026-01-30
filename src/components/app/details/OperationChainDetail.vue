<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { useAppStore } from '../../../stores/appStore'
import TooltipIcon from '../TooltipIcon.vue'

const store = useAppStore()

const banner = ref(null)
const activateOnApprove = ref(true)

const selectedChainId = computed(() => store.ui.selected.operation_chain_id)
const chain = computed(() => (selectedChainId.value ? store.chainById[selectedChainId.value] : null))

const chainsForActiveRopa = computed(() => {
  if (!store.activeRopaId) return []
  return store.operationChains.filter(c => c.ropa_id === store.activeRopaId)
})

async function createNewFlow() {
  if (!store.activeRopaId) {
    banner.value = 'Select an active processing activity (RoPA) to create a flow.'
    return
  }
  const c = await store.createOperationChain()
  store.setActiveArea('operations')
  store.ui.activeOperations = 'chains'
  if (c) store.select('operation_chain_id', c.operation_chain_id)
}

watch(
  () => [store.activeRopaId, chainsForActiveRopa.value.length],
  () => {
    if (!store.activeRopaId) return
    const selected = store.ui.selected.operation_chain_id
    if (selected) {
      const c = store.chainById[selected]
      if (c && c.ropa_id && c.ropa_id !== store.activeRopaId) {
        store.select('operation_chain_id', null)
      }
    }
    if (!store.ui.selected.operation_chain_id && chainsForActiveRopa.value.length > 0) {
      store.select('operation_chain_id', chainsForActiveRopa.value[0].operation_chain_id)
    }
  },
  { immediate: true }
)

const versions = computed(() => {
  if (!chain.value) return []
  return store.operationChainVersions
    .filter(v => v.parent_object_id === chain.value.operation_chain_id)
    .slice()
    .sort((a, b) => (b.version_number || 0) - (a.version_number || 0))
})

const selectedVersionId = ref(null)

watch(
  () => chain.value?.current_version_id,
  () => {
    if (!chain.value) return
    selectedVersionId.value = chain.value.current_version_id || chain.value.active_version_id || versions.value[0]?.version_id || null
  },
  { immediate: true }
)

const selectedVersion = computed(() => {
  if (!selectedVersionId.value) return null
  return store.chainVersionById[selectedVersionId.value] || null
})

const canEditFlow = computed(() => selectedVersion.value?.approval_state === 'draft')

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
    if (edit.payload && !Array.isArray(edit.payload.steps)) edit.payload.steps = []
  },
  { immediate: true }
)

function setChainName(name) {
  if (!chain.value) return
  store.updateOperationChain(chain.value.operation_chain_id, { name }, { summary: 'Updated chain name' })
}

function setChainDescription(description) {
  if (!chain.value) return
  store.updateOperationChain(chain.value.operation_chain_id, { description }, { summary: 'Updated chain description' })
}

async function createDraft() {
  if (!chain.value) return
  banner.value = null
  const from = chain.value.active_version_id || chain.value.current_version_id || versions.value[0]?.version_id
  if (!from) {
    banner.value = 'No base version available'
    return
  }
  const v = await store.createChainDraftVersion(chain.value.operation_chain_id, from)
  if (!v) banner.value = 'Could not create draft version'
  else selectedVersionId.value = v.version_id
}

async function saveDraft() {
  if (!selectedVersion.value || selectedVersion.value.approval_state !== 'draft') return
  banner.value = null
  const ok = await store.updateChainVersion(selectedVersion.value.version_id, {
    change_summary: edit.change_summary,
    payload: edit.payload
  })
  if (!ok) banner.value = 'Could not save draft (is it approved already?)'
}

async function approveSelected() {
  if (!selectedVersion.value) return
  banner.value = null
  const res = await store.approveChainVersion(selectedVersion.value.version_id, { activateNow: activateOnApprove.value })
  if (!res.ok) banner.value = res.errors.join('\n')
  else if (Array.isArray(res.warnings) && res.warnings.length > 0) banner.value = res.warnings.join('\n')
}

async function activateSelected() {
  if (!chain.value || !selectedVersion.value) return
  banner.value = null
  const ok = await store.activateChainVersion(chain.value.operation_chain_id, selectedVersion.value.version_id)
  if (!ok) banner.value = 'Could not activate version'
}

async function deprecateChain() {
  if (!chain.value) return
  banner.value = null
  const res = await store.deprecateOperationChain(chain.value.operation_chain_id)
  if (!res.ok) banner.value = res.errors.join('\n')
}

function moveStep(idx, dir) {
  if (!edit.payload || !Array.isArray(edit.payload.steps)) return
  const nextIdx = idx + dir
  if (nextIdx < 0 || nextIdx >= edit.payload.steps.length) return
  const copy = edit.payload.steps.slice()
  const tmp = copy[idx]
  copy[idx] = copy[nextIdx]
  copy[nextIdx] = tmp
  edit.payload.steps = copy
}

function removeStep(idx) {
  if (!edit.payload || !Array.isArray(edit.payload.steps)) return
  const copy = edit.payload.steps.slice()
  copy.splice(idx, 1)
  edit.payload.steps = copy
}

function addStep(stepId) {
  if (!edit.payload || !Array.isArray(edit.payload.steps)) return
  if (!stepId) return
  edit.payload.steps = [...edit.payload.steps, stepId]
}

async function createStepAndAdd({ openAfter = false } = {}) {
  if (!canEditFlow.value) {
    banner.value = 'Create a draft flow version to add steps.'
    return
  }

  const s = await store.createOperationStep()
  if (!s) return

  
  store.setActiveArea('operations')
  store.ui.activeOperations = openAfter ? 'steps' : 'chains'

  if (openAfter) {
    store.select('operation_step_id', s.operation_step_id)
    return
  }

  if (!edit.payload || !Array.isArray(edit.payload.steps)) return
  edit.payload.steps = [...edit.payload.steps, s.operation_step_id]
  store.select('operation_chain_id', chain.value.operation_chain_id)
  banner.value = 'New step created and added to this draft flow. Save draft to persist the change.'
}

const isAdmin = computed(() => store.actorRole === 'admin')

const impactedRopas = computed(() => {
  if (!chain.value) return []
  const id = chain.value.operation_chain_id
  return store.ropaEntries.filter(r => (r.linked_operation_chain_refs || []).includes(id))
})

async function assignChainToActiveRopa() {
  if (!chain.value) return
  const ropaId = store.activeRopaId
  if (!ropaId) return
  if (chain.value.ropa_id && chain.value.ropa_id !== ropaId) {
    banner.value = `Blocked: flow belongs to another processing activity (${chain.value.ropa_id}).`
    return
  }
  await store.updateOperationChain(chain.value.operation_chain_id, { ropa_id: ropaId }, { summary: 'Assigned flow owner RoPA' })
  banner.value = 'Flow assigned to active processing activity.'
}

async function linkToActiveRopa() {
  if (!chain.value) return
  const ropaId = store.activeRopaId
  if (!ropaId) return

  
  if (chain.value.ropa_id && chain.value.ropa_id !== ropaId) {
    banner.value = `This flow belongs to another processing activity (${chain.value.ropa_id}).`
    return
  }

  if (!chain.value.ropa_id) {
    await store.updateOperationChain(chain.value.operation_chain_id, { ropa_id: ropaId }, { summary: 'Assigned flow owner RoPA' })
  }

  const ropa = store.ropaById[ropaId]
  const current = Array.isArray(ropa?.linked_operation_chain_refs) ? ropa.linked_operation_chain_refs : []
  if (current.includes(chain.value.operation_chain_id)) return
  await store.updateRopa(ropaId, { linked_operation_chain_refs: [...current, chain.value.operation_chain_id] }, { summary: 'Linked chain to RoPA' })
}

async function hardDeleteDraft() {
  if (!selectedVersion.value) return
  if (selectedVersion.value.approval_state !== 'draft') return
  banner.value = null
  const res = await store.deleteDraftChainVersion(selectedVersion.value.version_id, { rationale: 'Mistaken draft' })
  if (!res.ok) banner.value = res.errors.join('\n')
  else selectedVersionId.value = chain.value?.current_version_id || chain.value?.active_version_id || versions.value[0]?.version_id || null
}
</script>

<template>
  <div v-if="!chain" class="c-card">
    <div class="c-card-head">
      <h3 class="c-card-title">Operation flows</h3>
      <span class="c-kicker">ordered steps</span>
    </div>
    <div class="c-empty">No flow selected. Create one to start mapping operations.</div>
    <div class="c-row" style="margin-top: 12px">
      <button class="c-btn c-btn-primary" @click="createNewFlow">New operation flow</button>
      <TooltipIcon text="A flow is an ordered set of steps. Flows are reusable and versioned for auditability." />
      <button class="c-btn c-btn-secondary" :disabled="!store.activeRopaId" @click="store.createChainForActiveRopa">New flow for active RoPA</button>
    </div>
  </div>

  <div v-else>
    <div v-if="banner" class="c-card" style="border-color: rgb(var(--warn) / 1)">
      <pre style="margin: 0"><code>{{ banner }}</code></pre>
    </div>

    <div class="c-card">
      <div class="c-card-head">
        <h3 class="c-card-title">Operation flow</h3>
        <span class="c-badge">{{ chain.status }}</span>
      </div>

      <div class="c-row" style="margin-bottom: 12px">
        <button class="c-btn c-btn-secondary" :disabled="!store.activeRopaId" @click="linkToActiveRopa">
          Link flow to active RoPA
        </button>
        <TooltipIcon text="Links this flow to the RoPA selected in the left Context panel. RoPA approval requires at least one linked flow with an approved active version." />
        <span v-if="!store.activeRopaId" class="c-help">Select an active RoPA in the left Context panel.</span>
      </div>

      <div class="c-grid-2">
        <div class="c-field">
          <label class="c-label">Flow ID <TooltipIcon text="Stable identifier for the operation flow. Versions are tracked separately." /></label>
          <input class="c-input" :value="chain.operation_chain_id" type="text" disabled />
        </div>
        <div class="c-field">
          <label class="c-label">Name</label>
          <input class="c-input" :value="chain.name" type="text" @input="setChainName($event.target.value)" />
        </div>
      </div>

      <div class="c-field">
        <label class="c-label">Description</label>
        <textarea class="c-textarea" :value="chain.description" rows="3" @input="setChainDescription($event.target.value)"></textarea>
      </div>

      <div class="c-row" style="margin-top: 12px">
        <span class="c-badge">active: <code>{{ chain.active_version_id || 'none' }}</code></span>
        <span class="c-badge">current: <code>{{ chain.current_version_id || 'none' }}</code></span>
      </div>
    </div>

    <div v-if="!chain.ropa_id" class="c-card" style="border-color: rgb(var(--warn) / 1)">
      <div class="c-card-head">
        <h3 class="c-card-title">Ownership</h3>
        <span class="c-kicker">required</span>
      </div>
      <div class="c-empty" style="text-align: left">
        This flow is unassigned. Assign it to the active processing activity so it is not orphaned.
      </div>
      <div class="c-row" style="margin-top: 12px">
        <button class="c-btn c-btn-primary" :disabled="!store.activeRopaId" @click="assignChainToActiveRopa">Assign to active processing activity</button>
      </div>
    </div>

    <div class="c-card">
      <div class="c-card-head">
        <h3 class="c-card-title">Versions</h3>
        <div class="c-row">
          <button class="c-btn c-btn-secondary" @click="createNewFlow">New flow</button>
          <TooltipIcon text="Creates a new flow object (not just a new version). Use this for a different lifecycle or data flow." />
          <button class="c-btn c-btn-secondary" @click="createDraft">New draft</button>
          <TooltipIcon text="Creates a new draft version from the current active/current version. Approved versions are immutable." />
          <button class="c-btn c-btn-quiet" @click="deprecateChain">Deprecate</button>
          <TooltipIcon text="Deprecation keeps it available for historical reporting. It does not delete data." />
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
          <label class="c-label">Version description</label>
          <input class="c-input" v-model="edit.payload.description" type="text" :disabled="selectedVersion.approval_state !== 'draft'" />
        </div>
      </div>

      <div class="c-card" style="background-color: rgb(var(--bg) / 0.6)">
        <div class="c-card-head">
          <h4 class="c-card-title">Steps (ordered)</h4>
          <span class="c-kicker">builder</span>
        </div>

        <div class="c-row" style="gap: 8px; margin-bottom: 10px">
          <select class="c-select" :disabled="selectedVersion.approval_state !== 'draft'" @change="addStep($event.target.value)">
            <option value="">Add step</option>
            <option v-for="s in store.operationSteps" :key="s.operation_step_id" :value="s.operation_step_id">
              {{ s.title || s.operation_step_id }}
            </option>
          </select>
          <button class="c-btn c-btn-secondary" :disabled="!canEditFlow" @click="createStepAndAdd({ openAfter: false })">
            Create step and add
          </button>
          <TooltipIcon text="Creates a new step (draft v1) and adds it to this draft flow immediately. Use this to map operations quickly without leaving the flow." />
          <button class="c-btn c-btn-secondary" :disabled="!canEditFlow" @click="createStepAndAdd({ openAfter: true })">
            Create step (open)
          </button>
          <TooltipIcon text="Creates a new step (draft v1) and opens it so you can edit details before returning to the flow." />
          <p class="c-help">Flows reference step IDs. Each step resolves to its active approved version.</p>
        </div>

        <div v-if="edit.payload.steps.length === 0" class="c-empty">No steps in this chain version.</div>

        <table v-else class="c-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Step</th>
              <th>Active version</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(stepId, idx) in edit.payload.steps" :key="`${stepId}_${idx}`">
              <td>{{ idx + 1 }}</td>
              <td>
                <div style="font-weight: 650">{{ store.stepById[stepId]?.title || stepId }}</div>
                <div class="c-kicker" style="margin-top: 2px">{{ stepId }}</div>
              </td>
              <td><code>{{ store.stepById[stepId]?.active_version_id || 'none' }}</code></td>
              <td style="text-align: right">
                <div class="c-row" style="justify-content: flex-end">
                  <button class="c-btn c-btn-quiet" :disabled="selectedVersion.approval_state !== 'draft'" @click="moveStep(idx, -1)">Up</button>
                  <button class="c-btn c-btn-quiet" :disabled="selectedVersion.approval_state !== 'draft'" @click="moveStep(idx, 1)">Down</button>
                  <button class="c-btn c-btn-quiet" :disabled="selectedVersion.approval_state !== 'draft'" @click="removeStep(idx)">Remove</button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="c-row" style="margin-top: 12px">
        <button class="c-btn c-btn-primary" :disabled="selectedVersion.approval_state !== 'draft'" @click="saveDraft">Save draft</button>
        <TooltipIcon text="Saves changes to the draft version. Approved versions cannot be edited." />
        <label class="c-row" style="gap: 8px">
          <input v-model="activateOnApprove" type="checkbox" />
          <span class="c-help">Activate on approve</span>
        </label>
        <button class="c-btn c-btn-secondary" :disabled="selectedVersion.approval_state !== 'draft'" @click="approveSelected">Approve</button>
        <TooltipIcon text="Approves this version for use. Approval triggers impact analysis and may create review tasks." />
        <button class="c-btn c-btn-secondary" :disabled="selectedVersion.approval_state !== 'approved'" @click="activateSelected">Activate</button>
        <TooltipIcon text="Sets this approved version as the active version used by linked RoPAs (subject to impact review policy)." />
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
      <div v-if="impactedRopas.length === 0" class="c-empty">No RoPAs currently link to this chain.</div>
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
