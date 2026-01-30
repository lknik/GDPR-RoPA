<script setup>
import { ref, computed } from 'vue'
import { useAppStore } from '../../../stores/appStore'
import RiskRegisterView from './RiskRegisterView.vue'

const props = defineProps({
  ropa: { type: Object, required: true }
})

const emit = defineEmits(['switch-mode'])

const store = useAppStore()
const activeTab = ref('basics')

const tabs = [
  { id: 'basics', label: 'Basics' },
  { id: 'flow', label: 'Flow' },
  { id: 'people', label: 'People' },
  { id: 'data', label: 'Data' },
  { id: 'safeguards', label: 'Safeguards' },
  { id: 'risks', label: 'Risks' },
  { id: 'review', label: 'Review' }
]

function updateRopa(patch, summary) {
  store.updateRopa(props.ropa.ropa_id, patch, { summary })
}

function updateBasics(field, value) {
  updateRopa({ [field]: value }, `Updated ${field}`)
}

function updateOwner(field, value) {
  updateRopa({
    [field]: {
      status: value.trim() ? 'some' : 'unknown',
      value: value
    }
  }, `Updated ${field}`)
}

const purposesText = computed({
  get: () => (props.ropa.purposes?.items || []).join('\n'),
  set: (v) => {
    const items = v.split('\n').map(s => s.trim()).filter(Boolean)
    updateRopa({ purposes: { status: items.length ? 'some' : 'unknown', items } }, 'Updated purposes')
  }
})

const dataSubjectsText = computed({
  get: () => (props.ropa.data_subject_categories?.items || []).join('\n'),
  set: (v) => {
    const items = v.split('\n').map(s => s.trim()).filter(Boolean)
    updateRopa({ data_subject_categories: { status: items.length ? 'some' : 'unknown', items } }, 'Updated data subject categories')
  }
})

const dataCategoriesText = computed({
  get: () => (props.ropa.personal_data_categories?.items || []).join('\n'),
  set: (v) => {
    const items = v.split('\n').map(s => s.trim()).filter(Boolean)
    updateRopa({ personal_data_categories: { status: items.length ? 'some' : 'unknown', items } }, 'Updated data categories')
  }
})

function toggleRetention(id) {
  const current = props.ropa.retention_refs || []
  const next = current.includes(id)
    ? current.filter(x => x !== id)
    : [...current, id]
  updateRopa({ retention_refs: next }, 'Updated retention refs')
}

function toggleControl(id) {
  const current = props.ropa.security_controls_refs || []
  const next = current.includes(id)
    ? current.filter(x => x !== id)
    : [...current, id]
  updateRopa({ security_controls_refs: next }, 'Updated security controls')
}

function updateTransfersFlag(flag) {
  updateRopa({
    international_transfers: {
      ...props.ropa.international_transfers,
      flag
    }
  }, 'Updated transfers flag')
}

function scheduleAnnualReview() {
  const now = new Date().toISOString()
  const nextYear = new Date()
  nextYear.setFullYear(nextYear.getFullYear() + 1)

  updateRopa({
    last_reviewed_at: now,
    next_review_due_at: nextYear.toISOString()
  }, 'Scheduled annual review')
}

async function setStatus(status) {
  await store.setRopaStatus(props.ropa.ropa_id, status)
}

function openFlowEditor() {
  store.setActiveArea('operations')
  store.ui.activeOperations = 'map'
}
</script>

<template>
  <div class="quick-edit">
    <div class="tabs-header">
      <div class="tabs">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          class="tab"
          :class="{ 'tab--active': activeTab === tab.id }"
          @click="activeTab = tab.id"
        >
          {{ tab.label }}
        </button>
      </div>
      <button class="c-btn c-btn-quiet c-btn-sm" @click="$emit('switch-mode')">
        Switch to Guided View
      </button>
    </div>

    <div class="tab-content">
      <!-- Basics Tab -->
      <div v-if="activeTab === 'basics'" class="tab-panel">
        <div class="field-group">
          <div class="field">
            <label class="field-label">Activity Name</label>
            <input
              :value="ropa.name"
              @input="updateBasics('name', $event.target.value)"
              type="text"
              class="c-input"
              placeholder="Name this processing activity"
            />
          </div>

          <div class="field">
            <label class="field-label">Description</label>
            <textarea
              :value="ropa.description"
              @input="updateBasics('description', $event.target.value)"
              class="c-textarea"
              rows="2"
              placeholder="Brief description"
            ></textarea>
          </div>

          <div class="field">
            <label class="field-label">Role</label>
            <select
              :value="ropa.role"
              @change="updateBasics('role', $event.target.value)"
              class="c-select"
            >
              <option value="controller">Controller</option>
              <option value="processor">Processor</option>
              <option value="joint">Joint Controller</option>
            </select>
          </div>

          <div class="field-row">
            <div class="field">
              <label class="field-label">Business Owner</label>
              <input
                :value="ropa.business_owner?.value"
                @input="updateOwner('business_owner', $event.target.value)"
                type="text"
                class="c-input"
                placeholder="Person or team"
              />
            </div>
            <div class="field">
              <label class="field-label">Process Owner</label>
              <input
                :value="ropa.process_owner?.value"
                @input="updateOwner('process_owner', $event.target.value)"
                type="text"
                class="c-input"
                placeholder="Person or team"
              />
            </div>
          </div>
        </div>
      </div>

      <!-- Flow Tab -->
      <div v-if="activeTab === 'flow'" class="tab-panel">
        <div class="flow-tab-content">
          <p class="tab-description">
            Use the visual flow editor to define how data moves through this processing activity.
          </p>
          <button class="c-btn c-btn-primary" @click="openFlowEditor">
            Open Flow Editor
          </button>
        </div>
      </div>

      <!-- People Tab -->
      <div v-if="activeTab === 'people'" class="tab-panel">
        <div class="field-group">
          <div class="field">
            <label class="field-label">Purposes of Processing</label>
            <textarea
              v-model="purposesText"
              class="c-textarea"
              rows="3"
              placeholder="One purpose per line"
            ></textarea>
            <p class="field-help">Why are you processing this data?</p>
          </div>

          <div class="field">
            <label class="field-label">Data Subject Categories</label>
            <textarea
              v-model="dataSubjectsText"
              class="c-textarea"
              rows="3"
              placeholder="One category per line (e.g., Customers, Employees)"
            ></textarea>
            <p class="field-help">Whose data are you processing?</p>
          </div>

          <div class="field">
            <label class="field-label">Recipients Status</label>
            <select
              :value="ropa.recipients?.status"
              @change="updateRopa({ recipients: { ...ropa.recipients, status: $event.target.value } }, 'Updated recipients status')"
              class="c-select"
            >
              <option value="unknown">Not yet assessed</option>
              <option value="some">Has recipients</option>
              <option value="none">No external recipients</option>
            </select>
          </div>
        </div>
      </div>

      <!-- Data Tab -->
      <div v-if="activeTab === 'data'" class="tab-panel">
        <div class="field-group">
          <div class="field">
            <label class="field-label">Personal Data Categories</label>
            <textarea
              v-model="dataCategoriesText"
              class="c-textarea"
              rows="4"
              placeholder="One category per line (e.g., Names, Email addresses, IP addresses)"
            ></textarea>
          </div>

          <div class="field-row">
            <div class="field">
              <label class="field-label">Special Categories (Art 9)?</label>
              <select
                :value="ropa.special_categories?.flag"
                @change="updateRopa({ special_categories: { ...ropa.special_categories, flag: $event.target.value } }, 'Updated special categories')"
                class="c-select"
              >
                <option value="unknown">Not assessed</option>
                <option value="no">No</option>
                <option value="yes">Yes</option>
              </select>
            </div>
            <div class="field">
              <label class="field-label">Criminal Data (Art 10)?</label>
              <select
                :value="ropa.criminal_data?.flag"
                @change="updateRopa({ criminal_data: { ...ropa.criminal_data, flag: $event.target.value } }, 'Updated criminal data')"
                class="c-select"
              >
                <option value="unknown">Not assessed</option>
                <option value="no">No</option>
                <option value="yes">Yes</option>
              </select>
            </div>
          </div>

          <div class="field-row">
            <div class="field">
              <label class="field-label">Data Volume</label>
              <select
                :value="ropa.governance?.data_volume_scale"
                @change="updateRopa({ governance: { ...ropa.governance, data_volume_scale: $event.target.value } }, 'Updated data volume')"
                class="c-select"
              >
                <option value="unknown">Not assessed</option>
                <option value="low">Low</option>
                <option value="med">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
            <div class="field">
              <label class="field-label">Frequency</label>
              <select
                :value="ropa.governance?.frequency"
                @change="updateRopa({ governance: { ...ropa.governance, frequency: $event.target.value } }, 'Updated frequency')"
                class="c-select"
              >
                <option value="unknown">Not assessed</option>
                <option value="continuous">Continuous</option>
                <option value="daily">Daily</option>
                <option value="ad_hoc">Ad hoc</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <!-- Safeguards Tab -->
      <div v-if="activeTab === 'safeguards'" class="tab-panel">
        <div class="field-group">
          <div class="field">
            <label class="field-label">Retention Rules</label>
            <div class="checkbox-list">
              <label
                v-for="rule in store.retentionCatalog"
                :key="rule.retention_id"
                class="checkbox-item"
              >
                <input
                  type="checkbox"
                  :checked="ropa.retention_refs?.includes(rule.retention_id)"
                  @change="toggleRetention(rule.retention_id)"
                />
                <span>{{ rule.name || rule.retention_id }}</span>
              </label>
            </div>
            <p v-if="store.retentionCatalog.length === 0" class="field-help">
              No retention rules in catalog. Add them from the Catalogs section.
            </p>
          </div>

          <div class="field">
            <label class="field-label">Security Controls</label>
            <div class="checkbox-list">
              <label
                v-for="control in store.controlsCatalog"
                :key="control.control_id"
                class="checkbox-item"
              >
                <input
                  type="checkbox"
                  :checked="ropa.security_controls_refs?.includes(control.control_id)"
                  @change="toggleControl(control.control_id)"
                />
                <span>{{ control.name || control.control_id }}</span>
              </label>
            </div>
          </div>

          <div class="field">
            <label class="field-label">International Transfers</label>
            <select
              :value="ropa.international_transfers?.flag"
              @change="updateTransfersFlag($event.target.value)"
              class="c-select"
            >
              <option value="unknown">Not assessed</option>
              <option value="no">No transfers</option>
              <option value="yes">Yes, transfers occur</option>
            </select>
          </div>

          <div class="field">
            <label class="field-label">DPIA Required?</label>
            <select
              :value="ropa.governance?.dpia_required?.flag"
              @change="updateRopa({ governance: { ...ropa.governance, dpia_required: { flag: $event.target.value } } }, 'Updated DPIA required')"
              class="c-select"
            >
              <option value="unknown">Not assessed</option>
              <option value="no">No</option>
              <option value="yes">Yes</option>
            </select>
          </div>
        </div>
      </div>

      <!-- Risks Tab -->
      <div v-if="activeTab === 'risks'" class="tab-panel">
        <RiskRegisterView />
      </div>

      <!-- Review Tab -->
      <div v-if="activeTab === 'review'" class="tab-panel">
        <div class="field-group">
          <div class="field-row">
            <div class="field">
              <label class="field-label">Last Reviewed</label>
              <input
                :value="ropa.last_reviewed_at || ''"
                @input="updateRopa({ last_reviewed_at: $event.target.value }, 'Updated last reviewed')"
                type="text"
                class="c-input"
                placeholder="ISO date"
              />
            </div>
            <div class="field">
              <label class="field-label">Next Review Due</label>
              <input
                :value="ropa.next_review_due_at || ''"
                @input="updateRopa({ next_review_due_at: $event.target.value }, 'Updated next review due')"
                type="text"
                class="c-input"
                placeholder="ISO date"
              />
            </div>
          </div>

          <div class="field">
            <button class="c-btn c-btn-secondary" @click="scheduleAnnualReview">
              Schedule Annual Review
            </button>
          </div>

          <div class="field">
            <label class="field-label">Status</label>
            <div class="status-actions">
              <button
                class="c-btn"
                :class="ropa.status === 'draft' ? 'c-btn-primary' : 'c-btn-secondary'"
                @click="setStatus('draft')"
              >
                Draft
              </button>
              <button
                class="c-btn"
                :class="ropa.status === 'in_review' ? 'c-btn-primary' : 'c-btn-secondary'"
                @click="setStatus('in_review')"
              >
                In Review
              </button>
              <button
                class="c-btn"
                :class="ropa.status === 'active' ? 'c-btn-primary' : 'c-btn-secondary'"
                @click="setStatus('active')"
              >
                Active
              </button>
              <button
                class="c-btn c-btn-quiet"
                @click="setStatus('archived')"
              >
                Archive
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.quick-edit {
  background: rgb(var(--panel) / 1);
  border: 1px solid rgb(var(--border) / 1);
  border-radius: 14px;
  overflow: hidden;
}

.tabs-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 16px;
  border-bottom: 1px solid rgb(var(--border) / 1);
}

.tabs {
  display: flex;
  gap: 0;
}

.tab {
  padding: 14px 16px;
  border: none;
  background: transparent;
  font-size: 0.875rem;
  font-weight: 500;
  color: rgb(var(--muted) / 1);
  cursor: pointer;
  border-bottom: 2px solid transparent;
  transition: all 0.16s ease;
}

.tab:hover {
  color: rgb(var(--ink) / 1);
}

.tab--active {
  color: rgb(var(--primary) / 1);
  border-bottom-color: rgb(var(--primary) / 1);
}

.tab-content {
  padding: 20px;
}

.tab-panel {
  animation: fadeIn 0.2s ease;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.tab-description {
  font-size: 0.9375rem;
  color: rgb(var(--muted) / 1);
  margin: 0 0 16px;
}

.flow-tab-content {
  text-align: center;
  padding: 40px 20px;
}

.field-group {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.field {
  
}

.field-label {
  display: block;
  font-size: 0.8125rem;
  font-weight: 600;
  color: rgb(var(--ink) / 1);
  margin-bottom: 6px;
}

.field-help {
  font-size: 0.75rem;
  color: rgb(var(--muted) / 1);
  margin: 6px 0 0;
}

.field-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.checkbox-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.checkbox-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.875rem;
  color: rgb(var(--ink) / 1);
  cursor: pointer;
}

.checkbox-item input {
  width: 16px;
  height: 16px;
  accent-color: rgb(var(--primary) / 1);
}

.status-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.c-btn-sm {
  padding: 6px 12px;
  font-size: 0.8125rem;
}
</style>
