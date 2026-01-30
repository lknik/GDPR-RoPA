<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { useAppStore } from '../../../stores/appStore'
import TooltipIcon from '../TooltipIcon.vue'
import { normalizeFlowPayload } from '../../../lib/domain/flowPayload'

const store = useAppStore()

const banner = ref(null)

const ropa = computed(() => (store.activeRopaId ? store.ropaById[store.activeRopaId] : null))

const flowChainId = ref(null)
const flowVersionId = ref(null)

const flowEdit = reactive({
  change_summary: '',
  payload: null
})

const selectedOperationId = ref(null)

const addExistingByLane = reactive({})

function asArray(v) {
  return Array.isArray(v) ? v : []
}

function allOperationIds(payload) {
  const lanes = asArray(payload?.lanes)
  const out = []
  for (const lane of lanes) {
    for (const op of asArray(lane?.operations)) if (typeof op === 'string') out.push(op)
  }
  return out
}

const selectedOperation = computed(() => {
  if (!selectedOperationId.value) return null
  return store.stepById[selectedOperationId.value] || null
})

const selectedOperationVersion = computed(() => {
  if (!selectedOperationId.value) return null
  const op = store.stepById[selectedOperationId.value]
  const vId = op?.current_version_id || op?.active_version_id
  return vId ? store.stepVersionById[vId] : null
})

const canEditFlow = computed(() => {
  const v = flowVersionId.value ? store.chainVersionById[flowVersionId.value] : null
  return v?.approval_state === 'draft'
})

const flowVersion = computed(() => {
  return flowVersionId.value ? store.chainVersionById[flowVersionId.value] : null
})

const flowChain = computed(() => {
  return flowChainId.value ? store.chainById[flowChainId.value] : null
})

async function ensureFlow() {
  banner.value = null
  if (!store.activeRopaId) return

  const chainId = await store.ensureFlowForRopa(store.activeRopaId)
  flowChainId.value = chainId
  if (!chainId) return

  const v = await store.ensureEditableFlowVersion(chainId)
  if (!v) return
  flowVersionId.value = v.version_id
  flowEdit.change_summary = v.change_summary || ''
  flowEdit.payload = normalizeFlowPayload(v.payload)

  
  const ids = allOperationIds(flowEdit.payload)
  if (!selectedOperationId.value && ids.length > 0) selectedOperationId.value = ids[0]
}

async function newMapDraft() {
  if (!flowChainId.value || !flowChain.value) return
  const base = flowChain.value.active_version_id || flowChain.value.current_version_id
  if (!base) return
  const v = await store.createChainDraftVersion(flowChainId.value, base)
  if (!v) return
  flowVersionId.value = v.version_id
  flowEdit.change_summary = v.change_summary || ''
  flowEdit.payload = normalizeFlowPayload(v.payload)
  banner.value = 'Created a new draft map version.'
}

async function approveMap() {
  if (!flowVersionId.value) return
  banner.value = null
  const res = await store.approveChainVersion(flowVersionId.value, { activateNow: true })
  if (!res.ok) banner.value = res.errors.join('\n')
  else if (Array.isArray(res.warnings) && res.warnings.length) banner.value = res.warnings.join('\n')
  else banner.value = 'Map version approved.'
}

async function activateMap() {
  if (!flowChainId.value || !flowVersionId.value) return
  const ok = await store.activateChainVersion(flowChainId.value, flowVersionId.value)
  if (!ok) banner.value = 'Activation blocked (check review tasks policy or approval state).'
  else banner.value = 'Map version activated.'
}

watch(
  () => store.activeRopaId,
  () => {
    selectedOperationId.value = null
    ensureFlow()
  },
  { immediate: true }
)

function laneById(id) {
  return asArray(flowEdit.payload?.lanes).find(l => l.lane_id === id) || null
}

function isInMap(opId) {
  return allOperationIds(flowEdit.payload).includes(opId)
}

const lanes = computed(() => {
  return asArray(flowEdit.payload?.lanes)
})

const operationsInMap = computed(() => {
  return allOperationIds(flowEdit.payload)
})

function operationLabel(opId) {
  const op = store.stepById[opId]
  return op?.title || opId
}

function addLane() {
  if (!flowEdit.payload) return
  const n = lanes.value.length + 1
  flowEdit.payload.lanes = [...lanes.value, { lane_id: `lane_${Date.now()}`, name: `Lane ${n}`, operations: [] }]
}

function addExistingOperationToLane(opId, laneId) {
  if (!flowEdit.payload) return
  const lane = laneById(laneId)
  if (!lane) return
  if (lane.operations.includes(opId)) return
  lane.operations = [...lane.operations, opId]
  selectedOperationId.value = opId
}

const ownedOperationSteps = computed(() => {
  if (!store.activeRopaId) return []
  return store.operationSteps.filter(s => !s.ropa_id || s.ropa_id === store.activeRopaId)
})

const availableExistingOperations = computed(() => {
  const inMap = new Set(operationsInMap.value)
  return ownedOperationSteps.value.filter(s => !inMap.has(s.operation_step_id))
})

async function addExistingFromLanePicker(laneId) {
  if (!canEditFlow.value) return
  const opId = addExistingByLane[laneId]
  if (!opId) return
  const step = store.stepById[opId]
  if (step && !step.ropa_id && store.activeRopaId) {
    
    await store.updateOperationStep(opId, { ropa_id: store.activeRopaId }, { summary: 'Assigned operation owner RoPA' })
  }
  addExistingOperationToLane(opId, laneId)
  addExistingByLane[laneId] = null
}

function removeOperationFromMap(opId) {
  if (!flowEdit.payload) return
  for (const lane of asArray(flowEdit.payload.lanes)) {
    const ops = asArray(lane?.operations)
    if (ops.includes(opId)) lane.operations = ops.filter(x => x !== opId)
  }

  normalizeConnections()
  flowEdit.payload.connections = asArray(flowEdit.payload.connections).filter(c => c?.from !== opId && c?.to !== opId)

  if (selectedOperationId.value === opId) {
    const ids = allOperationIds(flowEdit.payload)
    selectedOperationId.value = ids.length > 0 ? ids[0] : null
  }
}

async function addOperation({ linkFromSelected = false } = {}) {
  banner.value = null
  if (!store.activeRopaId) return
  if (!canEditFlow.value) {
    banner.value = 'Create a draft version of the operations map to add operations.'
    return
  }

  const op = await store.createOperationStep()
  if (!op) return

  const laneId = lanes.value[0]?.lane_id
  if (laneId) addExistingOperationToLane(op.operation_step_id, laneId)

  if (linkFromSelected && selectedOperationId.value) {
    addConnection(selectedOperationId.value, op.operation_step_id)
  }

  selectedOperationId.value = op.operation_step_id
  banner.value = 'Operation created. Fill details, save draft, then add another operation.'
}

function clearPending() {
  store.ui.pending.addOperation = null
}

watch(
  () => store.ui.pending.addOperation,
  async v => {
    if (!v) return
    await ensureFlow()
    await addOperation({ linkFromSelected: Boolean(v.connectFromSelected) })
    clearPending()
  }
)

function normalizeConnections() {
  if (!flowEdit.payload) return
  if (!Array.isArray(flowEdit.payload.connections)) flowEdit.payload.connections = []
}

function addConnection(fromId, toId) {
  if (!flowEdit.payload) return
  if (!fromId || !toId || fromId === toId) return
  normalizeConnections()
  const exists = flowEdit.payload.connections.some(c => c.from === fromId && c.to === toId)
  if (exists) return
  flowEdit.payload.connections.push({ from: fromId, to: toId, kind: 'data_flow' })
}

function removeConnection(idx) {
  if (!flowEdit.payload) return
  normalizeConnections()
  flowEdit.payload.connections.splice(idx, 1)
}

const selectedConnectionsOut = computed(() => {
  normalizeConnections()
  const id = selectedOperationId.value
  if (!id) return []
  return flowEdit.payload.connections
    .map((c, idx) => ({ ...c, idx }))
    .filter(c => c.from === id)
})

const selectedConnectionsIn = computed(() => {
  normalizeConnections()
  const id = selectedOperationId.value
  if (!id) return []
  return flowEdit.payload.connections
    .map((c, idx) => ({ ...c, idx }))
    .filter(c => c.to === id)
})

const addLinkTarget = ref(null)

async function saveMapDraft() {
  if (!flowVersionId.value) return
  banner.value = null
  const ok = await store.updateChainVersion(flowVersionId.value, {
    change_summary: flowEdit.change_summary || 'Updated operations map',
    payload: flowEdit.payload
  })
  if (!ok) banner.value = 'Could not save operations map draft.'
  else banner.value = 'Operations map draft saved.'
}

async function saveOperationDraft() {
  banner.value = null
  const v = selectedOperationVersion.value
  if (!v || v.approval_state !== 'draft') {
    banner.value = 'Create a draft version of this operation to edit it.'
    return
  }
  
  banner.value = 'Draft saved.'
}

async function ensureOperationDraft() {
  const op = selectedOperation.value
  if (!op) return
  const vId = op.current_version_id || op.active_version_id
  const v = vId ? store.stepVersionById[vId] : null
  if (!v) return
  if (v.approval_state === 'draft') return
  await store.createStepDraftVersion(op.operation_step_id, v.version_id)
}

const opEdit = reactive({
  title: '',
  step_type: 'collect',
  description: ''
})

watch(
  () => selectedOperationId.value,
  async () => {
    banner.value = null
    if (!selectedOperation.value) return
    await ensureOperationDraft()
    const op = selectedOperation.value
    const v = selectedOperationVersion.value
    opEdit.title = op.title || ''
    opEdit.step_type = v?.payload?.step_type || 'collect'
    opEdit.description = v?.payload?.description || ''
  },
  { immediate: true }
)

async function updateOpTitle() {
  if (!selectedOperation.value) return
  await store.updateOperationStep(selectedOperation.value.operation_step_id, { title: opEdit.title }, { summary: 'Updated operation title' })
}

async function updateOpPayload() {
  const v = selectedOperationVersion.value
  if (!v || v.approval_state !== 'draft') return
  await store.updateStepVersion(v.version_id, {
    payload: { ...v.payload, step_type: opEdit.step_type, description: opEdit.description },
    change_summary: v.change_summary || 'Edited operation'
  })
}

async function addAnother({ connect = false } = {}) {
  await saveMapDraft()
  await addOperation({ linkFromSelected: connect })
}
</script>

<template>
  <div v-if="!store.activeRopaId" class="c-empty">
    Select a RoPA in the left Context panel to add operations.
  </div>

  <div v-else>
    <div v-if="banner" class="c-card" style="border-color: rgb(var(--border) / 1)">
      <pre style="margin: 0"><code>{{ banner }}</code></pre>
    </div>

    <div class="c-card">
      <div class="c-card-head">
        <h3 class="c-card-title">Operations map</h3>
        <span class="c-kicker">build operations, link if needed</span>
      </div>

      <div class="c-row" style="justify-content: space-between">
        <div>
          <div style="font-weight: 650">{{ ropa?.name || store.activeRopaId }}</div>
          <div class="c-kicker" style="margin-top: 2px">{{ store.activeRopaId }}</div>
        </div>
        <span class="c-badge">ops: {{ operationsInMap.length }}</span>
      </div>

      <div class="c-row" style="margin-top: 12px">
        <button class="c-btn c-btn-primary" :disabled="!canEditFlow" @click="addOperation({ linkFromSelected: false })">Add operation</button>
        <TooltipIcon text="Creates a new operation object and adds it to the map with no links. This supports parallel work by default." />

        <button class="c-btn c-btn-secondary" :disabled="!canEditFlow || !selectedOperationId" @click="addOperation({ linkFromSelected: true })">
          Add operation (feeds from selected)
        </button>
        <TooltipIcon text="Creates a new operation and adds a data-flow link from the currently selected operation to the new one." />

        <button class="c-btn c-btn-secondary" :disabled="!canEditFlow" @click="addLane">Add parallel lane</button>
        <TooltipIcon text="Adds a lane to group operations that run in parallel. Links are optional and can cross lanes." />

        <button class="c-btn c-btn-secondary" :disabled="!canEditFlow" @click="saveMapDraft">Save map</button>
        <TooltipIcon text="Saves the operations map draft (lanes and links)." />

        <button class="c-btn c-btn-secondary" :disabled="!flowVersion || flowVersion.approval_state !== 'draft'" @click="approveMap">Approve map</button>
        <TooltipIcon text="Approves this map version. RoPA approval requires at least one linked map/flow with an approved active version." />

        <button class="c-btn c-btn-secondary" :disabled="!flowVersion || flowVersion.approval_state !== 'approved'" @click="activateMap">Activate map</button>
        <TooltipIcon text="Sets this approved map version as active. Active version is used for derived traceability and RoPA approval gating." />
      </div>

      <div class="c-row" style="margin-top: 10px">
        <span class="c-badge">map version: {{ flowVersion?.approval_state || 'unknown' }}</span>
        <span class="c-badge">active map: <code>{{ flowChain?.active_version_id || 'none' }}</code></span>
        <button class="c-btn c-btn-quiet" :disabled="!flowChain" @click="newMapDraft">New draft version</button>
        <TooltipIcon text="Creates a new draft map version when the current is already approved." />
      </div>

      <p class="c-help" style="margin-top: 10px">
        Operations can run in parallel. Links are optional. When you add a link, you are stating a data-flow relationship.
      </p>
    </div>

    <div class="c-grid-2">
      <div class="c-card">
        <div class="c-card-head">
          <h3 class="c-card-title">Map contents</h3>
          <span class="c-kicker">lanes</span>
        </div>

        <div v-if="lanes.length === 0" class="c-empty">No lanes yet.</div>

        <div v-for="lane in lanes" :key="lane.lane_id" class="c-card" style="background-color: rgb(var(--bg) / 0.6)">
          <div class="c-card-head">
            <h4 class="c-card-title">{{ lane.name }}</h4>
            <span class="c-badge">{{ lane.operations.length }}</span>
          </div>

          <div class="c-row" style="gap: 8px; margin-bottom: 10px">
            <select class="c-select" v-model="addExistingByLane[lane.lane_id]" :disabled="!canEditFlow || availableExistingOperations.length === 0">
              <option :value="null">Add existing operation...</option>
              <option v-for="s in availableExistingOperations" :key="s.operation_step_id" :value="s.operation_step_id">
                {{ s.title || s.operation_step_id }}{{ !s.ropa_id ? ' (unassigned)' : '' }}
              </option>
            </select>
            <button class="c-btn c-btn-secondary" :disabled="!canEditFlow || !addExistingByLane[lane.lane_id]" @click="addExistingFromLanePicker(lane.lane_id)">
              Add
            </button>
            <TooltipIcon text="Adds an already-created operation (step) owned by this processing activity to the map." />
          </div>

          <div v-if="lane.operations.length === 0" class="c-empty">No operations in this lane.</div>
          <table v-else class="c-table">
            <thead>
              <tr>
                <th>Operation</th>
                <th></th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="opId in lane.operations" :key="opId" style="cursor: pointer" @click="selectedOperationId = opId">
                <td>
                  <div style="font-weight: 650">{{ operationLabel(opId) }}</div>
                  <div class="c-kicker" style="margin-top: 2px">{{ opId }}</div>
                </td>
                <td>
                  <span class="c-badge" :class="selectedOperationId === opId ? 'c-badge-ok' : ''">{{ selectedOperationId === opId ? 'selected' : '' }}</span>
                </td>
                <td style="text-align: right">
                  <button class="c-btn c-btn-quiet" :disabled="!canEditFlow" @click.stop="removeOperationFromMap(opId)">Remove</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="c-card">
        <div class="c-card-head">
          <h3 class="c-card-title">Operation editor</h3>
          <span class="c-kicker">then add another</span>
        </div>

        <div v-if="!selectedOperation" class="c-empty">Select an operation from the map.</div>

        <div v-else>
          <div class="c-field">
            <label class="c-label">Title</label>
            <input class="c-input" v-model="opEdit.title" type="text" @blur="updateOpTitle" />
          </div>

          <div class="c-grid-2">
            <div class="c-field">
              <label class="c-label">Type</label>
              <select class="c-select" v-model="opEdit.step_type" @change="updateOpPayload">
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

            <div class="c-field">
              <label class="c-label">Draft status</label>
              <span class="c-badge">{{ selectedOperationVersion?.approval_state || 'unknown' }}</span>
            </div>
          </div>

          <div class="c-field">
            <label class="c-label">Description</label>
            <textarea class="c-textarea" v-model="opEdit.description" rows="4" @blur="updateOpPayload"></textarea>
          </div>

          <div class="c-row" style="margin-top: 12px">
            <button class="c-btn c-btn-secondary" @click="saveOperationDraft">Save operation draft</button>
            <TooltipIcon text="Saves operation fields (title/type/description)." />

            <button class="c-btn c-btn-primary" :disabled="!canEditFlow" @click="addAnother({ connect: false })">Add another operation</button>
            <TooltipIcon text="Creates another operation right away (unlinked by default)." />

            <button class="c-btn c-btn-secondary" :disabled="!canEditFlow" @click="addAnother({ connect: true })">Add another and link</button>
            <TooltipIcon text="Creates another operation and links selected -> new." />
          </div>

          <div class="c-card" style="margin-top: 14px; background-color: rgb(var(--bg) / 0.6)">
            <div class="c-card-head">
              <h4 class="c-card-title">Links (optional)</h4>
              <span class="c-kicker">data flow</span>
            </div>

            <div class="c-grid-2">
              <div>
                <div class="c-kicker">Outgoing</div>
                <div v-if="selectedConnectionsOut.length === 0" class="c-empty">No outgoing links.</div>
                <table v-else class="c-table">
                  <thead>
                    <tr>
                      <th>To</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="c in selectedConnectionsOut" :key="c.idx">
                      <td>{{ operationLabel(c.to) }}</td>
                      <td style="text-align: right"><button class="c-btn c-btn-quiet" :disabled="!canEditFlow" @click="removeConnection(c.idx)">Remove</button></td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div>
                <div class="c-kicker">Incoming</div>
                <div v-if="selectedConnectionsIn.length === 0" class="c-empty">No incoming links.</div>
                <table v-else class="c-table">
                  <thead>
                    <tr>
                      <th>From</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="c in selectedConnectionsIn" :key="c.idx">
                      <td>{{ operationLabel(c.from) }}</td>
                      <td style="text-align: right"><button class="c-btn c-btn-quiet" :disabled="!canEditFlow" @click="removeConnection(c.idx)">Remove</button></td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div class="c-row" style="margin-top: 12px">
              <select class="c-select" v-model="addLinkTarget" :disabled="!canEditFlow">
                <option :value="null">Link to...</option>
                <option v-for="id in operationsInMap" :key="id" :value="id" :disabled="id === selectedOperationId">{{ operationLabel(id) }}</option>
              </select>
              <button class="c-btn c-btn-secondary" :disabled="!canEditFlow || !addLinkTarget" @click="addConnection(selectedOperationId, addLinkTarget)">
                Add link (selected -> target)
              </button>
              <TooltipIcon text="Adds a link stating that data flows from the selected operation into the target operation." />
            </div>
          </div>

          <p class="c-help" style="margin-top: 10px">
            Links are optional. Leave them empty when operations run in parallel or when data-flow direction is unknown.
          </p>
        </div>
      </div>
    </div>
  </div>
</template>
