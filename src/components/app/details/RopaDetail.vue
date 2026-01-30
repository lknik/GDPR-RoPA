<script setup>
import { computed, ref, watch } from 'vue'
import { useAppStore } from '../../../stores/appStore'
import { addYearsIso, nowIso } from '../../../lib/domain/time'
import TooltipIcon from '../TooltipIcon.vue'

const store = useAppStore()

const errorBanner = ref(null)

const selectedId = computed(() => store.ui.selected.ropa_id)
const ropa = computed(() => (selectedId.value ? store.ropaById[selectedId.value] : null))

watch(
  () => store.ropaEntries.length,
  () => {
    if (!store.ui.selected.ropa_id && store.ropaEntries.length > 0) {
      store.select('ropa_id', store.ropaEntries[0].ropa_id)
    }
  },
  { immediate: true }
)

const derived = computed(() => {
  if (!ropa.value) return null
  return store.derivedByRopaId[ropa.value.ropa_id]
})

function splitLines(text) {
  return String(text || '')
    .split('\n')
    .map(s => s.trim())
    .filter(Boolean)
}

function joinLines(items) {
  return Array.isArray(items) ? items.join('\n') : ''
}

const purposesText = computed({
  get() {
    return joinLines(ropa.value?.purposes?.items)
  },
  set(v) {
    const items = splitLines(v)
    updateRopa({ purposes: { status: items.length ? 'some' : 'unknown', items } }, 'Updated purposes')
  }
})

const dsText = computed({
  get() {
    return joinLines(ropa.value?.data_subject_categories?.items)
  },
  set(v) {
    const items = splitLines(v)
    updateRopa({ data_subject_categories: { status: items.length ? 'some' : 'unknown', items } }, 'Updated data subject categories')
  }
})

const pdText = computed({
  get() {
    return joinLines(ropa.value?.personal_data_categories?.items)
  },
  set(v) {
    const items = splitLines(v)
    updateRopa({ personal_data_categories: { status: items.length ? 'some' : 'unknown', items } }, 'Updated personal data categories')
  }
})

const recipientRows = computed(() => {
  const items = Array.isArray(ropa.value?.recipients?.items) ? ropa.value.recipients.items : []
  return items.map(it => {
    if (typeof it === 'string') return { ref_type: 'text', label: it, recipient_type: 'recipient', party_id: null }
    if (it && typeof it === 'object') {
      if (it.ref_type === 'party') {
        return {
          ref_type: 'party',
          party_id: typeof it.party_id === 'string' ? it.party_id : null,
          label: '',
          recipient_type: typeof it.recipient_type === 'string' ? it.recipient_type : 'recipient'
        }
      }
      return {
        ref_type: 'text',
        label: typeof it.label === 'string' ? it.label : '',
        party_id: null,
        recipient_type: typeof it.recipient_type === 'string' ? it.recipient_type : 'recipient'
      }
    }
    return { ref_type: 'text', label: '', recipient_type: 'recipient', party_id: null }
  })
})

function updateRecipientRow(idx, patch) {
  const rows = recipientRows.value.map(r => ({ ...r }))
  rows[idx] = { ...rows[idx], ...patch }
  commitRecipientRows(rows)
}

function addRecipientRow() {
  const rows = recipientRows.value.map(r => ({ ...r }))
  rows.push({ ref_type: 'text', label: '', recipient_type: 'recipient', party_id: null })
  commitRecipientRows(rows)
}

function removeRecipientRow(idx) {
  const rows = recipientRows.value.map(r => ({ ...r }))
  rows.splice(idx, 1)
  commitRecipientRows(rows)
}

function commitRecipientRows(rows) {
  const items = []
  for (const r of rows) {
    if (r.ref_type === 'party') {
      if (!r.party_id) continue
      items.push({ ref_type: 'party', party_id: r.party_id, recipient_type: r.recipient_type })
      continue
    }
    const label = String(r.label || '').trim()
    if (!label) continue
    items.push({ ref_type: 'text', label, recipient_type: r.recipient_type })
  }
  updateRopa(
    {
      recipients: {
        status: ropa.value?.recipients?.status === 'none' ? 'none' : (items.length ? 'some' : 'unknown'),
        items
      }
    },
    'Updated recipients'
  )
}

function updateRopa(patch, summary) {
  if (!ropa.value) return
  store.updateRopa(ropa.value.ropa_id, patch, { summary }).catch(e => {
    errorBanner.value = String(e?.message || e)
  })
}

function toggleArrayRef(field, id) {
  if (!ropa.value) return
  const current = Array.isArray(ropa.value[field]) ? ropa.value[field] : []
  const next = current.includes(id) ? current.filter(x => x !== id) : [...current, id]
  updateRopa({ [field]: next }, `Updated ${field}`)
}

function toggleDpiaRef(id) {
  if (!ropa.value) return
  const current = Array.isArray(ropa.value.governance?.dpia_refs) ? ropa.value.governance.dpia_refs : []
  const next = current.includes(id) ? current.filter(x => x !== id) : [...current, id]
  updateRopa({ governance: { ...ropa.value.governance, dpia_refs: next } }, 'Updated DPIA refs')
}

async function toggleChain(chainId) {
  if (!ropa.value) return
  errorBanner.value = null

  const chain = store.chainById[chainId]
  if (!chain) return

  
  if (chain.ropa_id && chain.ropa_id !== ropa.value.ropa_id) {
    errorBanner.value = `Blocked: this flow belongs to another processing activity (${chain.ropa_id}).`
    return
  }

  const current = Array.isArray(ropa.value.linked_operation_chain_refs) ? ropa.value.linked_operation_chain_refs : []
  const isLinked = current.includes(chainId)

  if (!isLinked && !chain.ropa_id) {
    await store.updateOperationChain(chainId, { ropa_id: ropa.value.ropa_id }, { summary: 'Assigned flow owner RoPA' })
  }

  const next = isLinked ? current.filter(x => x !== chainId) : [...current, chainId]
  updateRopa({ linked_operation_chain_refs: next }, 'Updated linked operation chains')
}

async function setStatus(nextStatus) {
  if (!ropa.value) return
  errorBanner.value = null
  const res = await store.setRopaStatus(ropa.value.ropa_id, nextStatus)
  if (!res.ok) {
    errorBanner.value = res.errors.join('\n')
  }
}

function scheduleAnnualReview() {
  if (!ropa.value) return
  const base = ropa.value.last_reviewed_at || nowIso()
  updateRopa(
    { last_reviewed_at: base, next_review_due_at: addYearsIso(base, 1) },
    'Scheduled annual review'
  )
}

function labelForSystem(id) {
  const s = store.systemById[id]
  return s ? s.name || id : id
}

function labelForParty(id) {
  const p = store.partyById[id]
  return p ? p.name || id : id
}

function labelForTransfer(id) {
  const t = store.transferById[id]
  return t ? t.name || id : id
}

function labelForRetention(id) {
  const r = store.retentionById[id]
  return r ? r.name || id : id
}

function labelForControl(id) {
  const c = store.controlById[id]
  return c ? c.name || id : id
}

const activeChainStates = computed(() => {
  const list = []
  if (!ropa.value) return list
  for (const chainId of ropa.value.linked_operation_chain_refs || []) {
    const chain = store.chainById[chainId]
    const v = chain?.active_version_id ? store.chainVersionById[chain.active_version_id] : null
    list.push({
      chainId,
      name: chain?.name || chainId,
      activeVersionId: chain?.active_version_id || null,
      approved: Boolean(v && v.approval_state === 'approved')
    })
  }
  return list
})

const availableChains = computed(() => {
  if (!ropa.value) return []
  const linked = new Set(Array.isArray(ropa.value.linked_operation_chain_refs) ? ropa.value.linked_operation_chain_refs : [])
  return store.operationChains.filter(c => {
    if (!c) return false
    if (linked.has(c.operation_chain_id)) return true
    return !c.ropa_id || c.ropa_id === ropa.value.ropa_id
  })
})

function openRisks() {
  store.setActiveArea('risks')
}

function openOperations() {
  if (!ropa.value) return
  store.select('ropa_id', ropa.value.ropa_id)
  store.setActiveArea('operations')
  store.ui.activeOperations = 'map'
}

function addOperation() {
  if (!ropa.value) return
  store.select('ropa_id', ropa.value.ropa_id)
  store.requestAddOperation({ connectFromSelected: false })
}
</script>

<template>
  <div v-if="!ropa" class="c-empty">Select a RoPA entry.</div>

  <div v-else>
    <div class="c-card">
      <div class="c-card-head">
        <h3 class="c-card-title">Quick actions</h3>
        <span class="c-kicker">workflow</span>
      </div>
      <div class="c-row">
        <button class="c-btn c-btn-primary" @click="addOperation">Add operation</button>
        <TooltipIcon text="Creates an operation and adds it to this RoPA's operations map. No links are added by default (parallel-friendly)." />
        <button class="c-btn c-btn-secondary" @click="openOperations">Open operations</button>
        <TooltipIcon text="Opens the operations map for this RoPA." />
        <button class="c-btn c-btn-secondary" @click="openRisks">Open risk register</button>
        <TooltipIcon text="Record risks for this RoPA and link them to incidents or requirement IDs." />
      </div>
      <p class="c-help" style="margin-top: 10px">Build operations first. Add links only where you want to express a data flow. Approve and activate the operations map before approving the RoPA.</p>
    </div>

    <div v-if="errorBanner" class="c-card" style="border-color: rgb(var(--warn) / 1)">
      <div class="c-kicker" style="margin-bottom: 6px">Blocked</div>
      <pre style="margin: 0"><code>{{ errorBanner }}</code></pre>
    </div>

    <div class="c-card">
      <div class="c-card-head">
        <h3 class="c-card-title">Summary</h3>
        <div class="c-card-meta">
          <span class="c-kicker">Art 30.1.a</span>
          <span class="c-badge">{{ ropa.status }}</span>
        </div>
      </div>

      <div class="c-grid-2">
        <div class="c-field">
          <label class="c-label">RoPA ID (immutable)</label>
          <input class="c-input" :value="ropa.ropa_id" type="text" disabled />
        </div>

        <div class="c-field">
          <label class="c-label">Role</label>
          <select class="c-select" :value="ropa.role" @change="updateRopa({ role: $event.target.value }, 'Updated role')">
            <option value="controller">Controller</option>
            <option value="processor">Processor</option>
            <option value="joint">Joint controller</option>
          </select>
        </div>

        <div class="c-field">
          <label class="c-label">Name</label>
          <input class="c-input" :value="ropa.name" type="text" @input="updateRopa({ name: $event.target.value }, 'Updated name')" />
        </div>

        <div class="c-field">
          <label class="c-label">Description</label>
          <input
            class="c-input"
            :value="ropa.description"
            type="text"
            placeholder="Plain description of the activity"
            @input="updateRopa({ description: $event.target.value }, 'Updated description')"
          />
        </div>
      </div>
    </div>

    <div class="c-card">
      <div class="c-card-head">
        <h3 class="c-card-title">Ownership</h3>
        <span class="c-kicker">governance</span>
      </div>

      <div class="c-grid-2">
        <div class="c-field">
          <label class="c-label">Business owner</label>
          <input
            class="c-input"
            :value="ropa.business_owner.value"
            type="text"
            placeholder="Person or team"
            @input="updateRopa({ business_owner: { status: $event.target.value.trim() ? 'some' : 'unknown', value: $event.target.value } }, 'Updated business owner')"
          />
        </div>
        <div class="c-field">
          <label class="c-label">Process owner</label>
          <input
            class="c-input"
            :value="ropa.process_owner.value"
            type="text"
            placeholder="Person or team"
            @input="updateRopa({ process_owner: { status: $event.target.value.trim() ? 'some' : 'unknown', value: $event.target.value } }, 'Updated process owner')"
          />
        </div>
      </div>
    </div>

    <div class="c-card">
      <div class="c-card-head">
        <h3 class="c-card-title">Purposes of processing</h3>
        <span class="c-kicker c-kicker-ref">Art 30.1.b</span>
      </div>
      <div class="c-field">
        <label class="c-label">Purposes (one per line)</label>
        <textarea class="c-textarea" v-model="purposesText" rows="4" placeholder="Eg. Customer support; billing"></textarea>
      </div>
    </div>

    <div class="c-card">
      <div class="c-card-head">
        <h3 class="c-card-title">Data categories</h3>
        <span class="c-kicker c-kicker-ref">Art 30.1.c</span>
      </div>
      <div class="c-grid-2">
        <div class="c-field">
          <label class="c-label">Data subject categories (one per line)</label>
          <textarea class="c-textarea" v-model="dsText" rows="4" placeholder="Eg. Customers; employees"></textarea>
        </div>
        <div class="c-field">
          <label class="c-label">Personal data categories (one per line)</label>
          <textarea class="c-textarea" v-model="pdText" rows="4" placeholder="Eg. Contact details; identifiers"></textarea>
        </div>
      </div>
    </div>

    <div class="c-card">
      <div class="c-card-head">
        <h3 class="c-card-title">Sensitive data & risk indicators</h3>
        <span class="c-kicker c-kicker-ref">Art 9, Art 10</span>
      </div>

      <div class="c-grid-2">
        <div class="c-field">
          <label class="c-label">Special categories involved?</label>
          <select
            class="c-select"
            :value="ropa.special_categories.flag"
            @change="updateRopa({ special_categories: { ...ropa.special_categories, flag: $event.target.value } }, 'Updated special categories flag')"
          >
            <option value="unknown">Unknown</option>
            <option value="no">No</option>
            <option value="yes">Yes</option>
          </select>
          <textarea
            class="c-textarea"
            :value="ropa.special_categories.details"
            rows="2"
            placeholder="Details (optional)"
            @input="updateRopa({ special_categories: { ...ropa.special_categories, details: $event.target.value } }, 'Updated special categories details')"
          ></textarea>
        </div>

        <div class="c-field">
          <label class="c-label">Criminal data involved?</label>
          <select
            class="c-select"
            :value="ropa.criminal_data.flag"
            @change="updateRopa({ criminal_data: { ...ropa.criminal_data, flag: $event.target.value } }, 'Updated criminal data flag')"
          >
            <option value="unknown">Unknown</option>
            <option value="no">No</option>
            <option value="yes">Yes</option>
          </select>
          <textarea
            class="c-textarea"
            :value="ropa.criminal_data.details"
            rows="2"
            placeholder="Details (optional)"
            @input="updateRopa({ criminal_data: { ...ropa.criminal_data, details: $event.target.value } }, 'Updated criminal data details')"
          ></textarea>
        </div>
      </div>

      <div class="c-grid-2" style="margin-top: 12px">
        <div class="c-field">
          <label class="c-label">Data volume scale</label>
          <select
            class="c-select"
            :value="ropa.governance.data_volume_scale"
            @change="updateRopa({ governance: { ...ropa.governance, data_volume_scale: $event.target.value } }, 'Updated data volume scale')"
          >
            <option value="unknown">Unknown</option>
            <option value="low">Low</option>
            <option value="med">Medium</option>
            <option value="high">High</option>
          </select>
        </div>
        <div class="c-field">
          <label class="c-label">Frequency</label>
          <select
            class="c-select"
            :value="ropa.governance.frequency"
            @change="updateRopa({ governance: { ...ropa.governance, frequency: $event.target.value } }, 'Updated frequency')"
          >
            <option value="unknown">Unknown</option>
            <option value="continuous">Continuous</option>
            <option value="daily">Daily</option>
            <option value="ad_hoc">Ad hoc</option>
          </select>
        </div>
      </div>

      <div class="c-grid-2" style="margin-top: 12px">
        <div class="c-field">
          <label class="c-label">Automated decision-making?</label>
          <select
            class="c-select"
            :value="ropa.governance.automated_decision_making.flag"
            @change="updateRopa({ governance: { ...ropa.governance, automated_decision_making: { ...ropa.governance.automated_decision_making, flag: $event.target.value } } }, 'Updated ADM flag')"
          >
            <option value="unknown">Unknown</option>
            <option value="no">No</option>
            <option value="yes">Yes</option>
          </select>
          <textarea
            class="c-textarea"
            :value="ropa.governance.automated_decision_making.description"
            rows="2"
            placeholder="Description (optional)"
            @input="updateRopa({ governance: { ...ropa.governance, automated_decision_making: { ...ropa.governance.automated_decision_making, description: $event.target.value } } }, 'Updated ADM description')"
          ></textarea>
        </div>

        <div class="c-field">
          <label class="c-label">Profiling?</label>
          <select
            class="c-select"
            :value="ropa.governance.profiling.flag"
            @change="updateRopa({ governance: { ...ropa.governance, profiling: { ...ropa.governance.profiling, flag: $event.target.value } } }, 'Updated profiling flag')"
          >
            <option value="unknown">Unknown</option>
            <option value="no">No</option>
            <option value="yes">Yes</option>
          </select>
          <textarea
            class="c-textarea"
            :value="ropa.governance.profiling.description"
            rows="2"
            placeholder="Description (optional)"
            @input="updateRopa({ governance: { ...ropa.governance, profiling: { ...ropa.governance.profiling, description: $event.target.value } } }, 'Updated profiling description')"
          ></textarea>
        </div>
      </div>

      <div class="c-field" style="margin-top: 12px">
        <label class="c-label">DPIA required?</label>
        <select
          class="c-select"
          :value="ropa.governance.dpia_required.flag"
          @change="updateRopa({ governance: { ...ropa.governance, dpia_required: { flag: $event.target.value } } }, 'Updated DPIA required flag')"
        >
          <option value="unknown">Unknown</option>
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </select>
        <div class="c-row" style="gap: 8px; margin-top: 10px">
          <button
            v-for="d in store.dpiaRegister"
            :key="d.dpia_id"
            class="c-btn c-btn-secondary"
            :style="(ropa.governance.dpia_refs || []).includes(d.dpia_id) ? 'border-color: rgb(var(--primary) / 1)' : ''"
            @click="toggleDpiaRef(d.dpia_id)"
          >
            {{ d.name || d.dpia_id }}
          </button>
        </div>
      </div>
    </div>

    <div class="c-card">
      <div class="c-card-head">
        <h3 class="c-card-title">Recipients</h3>
        <span class="c-kicker c-kicker-ref">Art 30.1.d</span>
      </div>

      <div class="c-grid-2">
        <div class="c-field">
          <label class="c-label">Status</label>
          <select
            class="c-select"
            :value="ropa.recipients.status"
            @change="updateRopa({ recipients: { ...ropa.recipients, status: $event.target.value } }, 'Updated recipients status')"
          >
            <option value="unknown">Unknown</option>
            <option value="some">Present</option>
            <option value="none">None</option>
          </select>
          <p class="c-help">Set to None if there are no external recipients.</p>
        </div>
        <div class="c-field">
          <label class="c-label">Add recipient</label>
          <button class="c-btn c-btn-secondary" @click="addRecipientRow">Add row</button>
        </div>
      </div>

      <table class="c-table">
        <thead>
          <tr>
            <th>Ref</th>
            <th>Recipient type</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, idx) in recipientRows" :key="idx">
            <td>
              <div class="c-row" style="gap: 8px">
                <select
                  class="c-select"
                  :value="row.ref_type"
                  @change="updateRecipientRow(idx, { ref_type: $event.target.value, party_id: null, label: '' })"
                >
                  <option value="text">Text</option>
                  <option value="party">Party</option>
                </select>

                <template v-if="row.ref_type === 'party'">
                  <select class="c-select" :value="row.party_id" @change="updateRecipientRow(idx, { party_id: $event.target.value })">
                    <option :value="null">Select party</option>
                    <option v-for="p in store.parties" :key="p.party_id" :value="p.party_id">{{ p.name || p.party_id }}</option>
                  </select>
                </template>
                <template v-else>
                  <input
                    class="c-input"
                    style="min-width: 240px"
                    :value="row.label"
                    placeholder="Eg. Payroll provider"
                    type="text"
                    @input="updateRecipientRow(idx, { label: $event.target.value })"
                  />
                </template>
              </div>
            </td>
            <td>
              <select class="c-select" :value="row.recipient_type" @change="updateRecipientRow(idx, { recipient_type: $event.target.value })">
                <option value="processor">Processor</option>
                <option value="joint_controller">Joint controller</option>
                <option value="independent_recipient">Independent recipient</option>
                <option value="public_authority">Public authority</option>
                <option value="recipient">Recipient</option>
              </select>
            </td>
            <td style="text-align: right">
              <button class="c-btn c-btn-quiet" @click="removeRecipientRow(idx)">Remove</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="c-card">
      <div class="c-card-head">
        <h3 class="c-card-title">International transfers</h3>
        <span class="c-kicker c-kicker-ref">Art 30.1.e</span>
      </div>

      <div class="c-grid-2">
        <div class="c-field">
          <label class="c-label">International transfers occur?</label>
          <select
            class="c-select"
            :value="ropa.international_transfers.flag"
            @change="updateRopa({ international_transfers: { ...ropa.international_transfers, flag: $event.target.value } }, 'Updated transfers flag')"
          >
            <option value="unknown">Unknown</option>
            <option value="no">No</option>
            <option value="yes">Yes</option>
          </select>
        </div>

        <div class="c-field">
          <label class="c-label">Transfer records</label>
          <p class="c-help">Use the Transfers catalog to create transfer records.</p>
        </div>
      </div>

      <div class="c-row" style="gap: 8px; margin-top: 10px">
        <button
          v-for="t in store.transferCatalog"
          :key="t.transfer_id"
          class="c-btn c-btn-secondary"
          :style="ropa.international_transfers.transfer_refs.includes(t.transfer_id) ? 'border-color: rgb(var(--primary) / 1)' : ''"
          @click="updateRopa({ international_transfers: { ...ropa.international_transfers, transfer_refs: ropa.international_transfers.transfer_refs.includes(t.transfer_id)
            ? ropa.international_transfers.transfer_refs.filter(x => x !== t.transfer_id)
            : [...ropa.international_transfers.transfer_refs, t.transfer_id]
          } }, 'Updated transfer refs')"
        >
          {{ t.name || t.transfer_id }}
        </button>
      </div>
    </div>

    <div class="c-card">
      <div class="c-card-head">
        <h3 class="c-card-title">Retention & Security</h3>
        <span class="c-kicker c-kicker-ref">Art 30.1.f-g</span>
      </div>

      <div class="c-grid-2">
        <div class="c-field">
          <label class="c-label">Retention rules</label>
          <div class="c-row" style="gap: 8px">
            <button
              v-for="r in store.retentionCatalog"
              :key="r.retention_id"
              class="c-btn c-btn-secondary"
              :style="ropa.retention_refs.includes(r.retention_id) ? 'border-color: rgb(var(--primary) / 1)' : ''"
              @click="toggleArrayRef('retention_refs', r.retention_id)"
            >
              {{ r.name || r.retention_id }}
            </button>
          </div>
          <p class="c-help">Empty means approval will be blocked.</p>
        </div>

        <div class="c-field">
          <label class="c-label">Security controls</label>
          <div class="c-row" style="gap: 8px">
            <button
              v-for="c in store.controlsCatalog"
              :key="c.control_id"
              class="c-btn c-btn-secondary"
              :style="ropa.security_controls_refs.includes(c.control_id) ? 'border-color: rgb(var(--primary) / 1)' : ''"
              @click="toggleArrayRef('security_controls_refs', c.control_id)"
            >
              {{ c.name || c.control_id }}
            </button>
          </div>
          <p class="c-help">Empty means approval will be blocked.</p>
        </div>
      </div>
    </div>

    <div class="c-card">
      <div class="c-card-head">
        <h3 class="c-card-title">Linkage</h3>
        <span class="c-kicker">traceability</span>
      </div>

      <div class="c-grid-2">
        <div class="c-field">
          <label class="c-label">Linked systems</label>
          <div class="c-row" style="gap: 8px">
            <button
              v-for="s in store.systemAssets"
              :key="s.system_asset_id"
              class="c-btn c-btn-secondary"
              :style="ropa.linked_system_refs.includes(s.system_asset_id) ? 'border-color: rgb(var(--primary) / 1)' : ''"
              @click="toggleArrayRef('linked_system_refs', s.system_asset_id)"
            >
              {{ s.name || s.system_asset_id }}
            </button>
          </div>
        </div>

        <div class="c-field">
          <label class="c-label">Linked operation chains</label>
          <div class="c-row" style="gap: 8px">
            <button
              v-for="c in availableChains"
              :key="c.operation_chain_id"
              class="c-btn c-btn-secondary"
              :style="ropa.linked_operation_chain_refs.includes(c.operation_chain_id) ? 'border-color: rgb(var(--primary) / 1)' : ''"
              @click="toggleChain(c.operation_chain_id)"
            >
              {{ c.name || c.operation_chain_id }}
            </button>
          </div>
          <p class="c-help">Approval requires each linked chain to have an approved active version.</p>
        </div>
      </div>

      <table class="c-table" style="margin-top: 12px">
        <thead>
          <tr>
            <th>Chain</th>
            <th>Active version</th>
            <th>Approved</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="x in activeChainStates" :key="x.chainId">
            <td>{{ x.name }}</td>
            <td><code>{{ x.activeVersionId || 'none' }}</code></td>
            <td>
              <span class="c-badge" :class="x.approved ? 'c-badge-ok' : 'c-badge-warn'">{{ x.approved ? 'yes' : 'no' }}</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="c-card">
      <div class="c-card-head">
        <h3 class="c-card-title">Derived from operations</h3>
        <span class="c-kicker">read-only</span>
      </div>

      <div v-if="!derived" class="c-empty">No derived data yet.</div>

      <div v-else class="c-grid-2">
        <div class="c-field">
          <label class="c-label">Systems</label>
          <div class="c-row" style="gap: 8px">
            <span v-for="id in derived.systems" :key="id" class="c-badge">{{ labelForSystem(id) }}</span>
          </div>
        </div>
        <div class="c-field">
          <label class="c-label">Recipients (from disclosures)</label>
          <div class="c-row" style="gap: 8px">
            <span v-for="id in derived.recipients" :key="id" class="c-badge">{{ labelForParty(id) }}</span>
          </div>
        </div>
        <div class="c-field">
          <label class="c-label">Transfers</label>
          <div class="c-row" style="gap: 8px">
            <span v-for="id in derived.transfers" :key="id" class="c-badge">{{ labelForTransfer(id) }}</span>
          </div>
        </div>
        <div class="c-field">
          <label class="c-label">Retention effects</label>
          <div class="c-row" style="gap: 8px">
            <span v-for="id in derived.retentions" :key="id" class="c-badge">{{ labelForRetention(id) }}</span>
          </div>
        </div>
        <div class="c-field">
          <label class="c-label">Controls</label>
          <div class="c-row" style="gap: 8px">
            <span v-for="id in derived.controls" :key="id" class="c-badge">{{ labelForControl(id) }}</span>
          </div>
        </div>
        <div class="c-field">
          <label class="c-label">Data categories (step I/O)</label>
          <div class="c-row" style="gap: 8px">
            <span v-for="id in derived.data_categories" :key="id" class="c-badge">{{ id }}</span>
          </div>
        </div>
      </div>
    </div>

    <div class="c-card">
      <div class="c-card-head">
        <h3 class="c-card-title">Review and approvals</h3>
        <span class="c-kicker">workflow</span>
      </div>

      <div class="c-grid-2">
        <div class="c-field">
          <label class="c-label">Last reviewed</label>
          <input
            class="c-input"
            :value="ropa.last_reviewed_at || ''"
            type="text"
            placeholder="ISO timestamp"
            @input="updateRopa({ last_reviewed_at: $event.target.value }, 'Updated last reviewed')"
          />
        </div>
        <div class="c-field">
          <label class="c-label">Next review due</label>
          <input
            class="c-input"
            :value="ropa.next_review_due_at || ''"
            type="text"
            placeholder="ISO timestamp"
            @input="updateRopa({ next_review_due_at: $event.target.value }, 'Updated next review due')"
          />
        </div>
      </div>

      <div class="c-row" style="margin-top: 12px">
        <button class="c-btn c-btn-secondary" @click="scheduleAnnualReview">Schedule annual review</button>
        <button class="c-btn c-btn-secondary" @click="setStatus('draft')">Set draft</button>
        <button class="c-btn c-btn-secondary" @click="setStatus('in_review')">Set in review</button>
        <button class="c-btn c-btn-primary" @click="setStatus('active')">Approve and set active</button>
        <button class="c-btn c-btn-quiet" @click="setStatus('archived')">Archive</button>
      </div>

      <div v-if="ropa.approval_snapshot" class="c-help" style="margin-top: 10px">
        Last approved: {{ ropa.approval_snapshot.approved_at }}
      </div>
    </div>
  </div>
</template>
