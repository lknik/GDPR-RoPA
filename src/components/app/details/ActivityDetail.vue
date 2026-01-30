<script setup>
import { computed, ref, watch } from 'vue'
import { useAppStore } from '../../../stores/appStore'
import FlowEditor from '../flow/FlowEditor.vue'
import QuickEditTabs from './QuickEditTabs.vue'

const store = useAppStore()

const editMode = ref('guided') // 'guided' or 'quick'
const activeSection = ref(null)

const selectedId = computed(() => store.ui.selected.ropa_id)
const ropa = computed(() => selectedId.value ? store.ropaById[selectedId.value] : null)

watch(
  () => [store.ropaEntries.length, selectedId.value],
  ([count, selected]) => {
    if (count > 0 && !selected && store.ropaEntries[0]) {
      store.select('ropa_id', store.ropaEntries[0].ropa_id)
    }
  },
  { immediate: true }
)

const derived = computed(() => {
  if (!ropa.value) return null
  return store.derivedByRopaId[ropa.value.ropa_id]
})

const flowData = computed(() => {
  if (!ropa.value) return { lanes: [], steps: [], connections: [] }

  const chainIds = ropa.value.linked_operation_chain_refs || []
  if (chainIds.length === 0) return { lanes: [], steps: [], connections: [] }

  const chain = store.chainById[chainIds[0]]
  if (!chain) return { lanes: [], steps: [], connections: [] }

  const version = chain.current_version_id
    ? store.chainVersionById[chain.current_version_id]
    : null

  if (!version?.payload?.lanes) return { lanes: [], steps: [], connections: [] }

  
  const lanes = []
  const steps = []

  for (const lane of version.payload.lanes || []) {
    lanes.push({
      id: lane.lane_id,
      label: lane.name || lane.label || 'Untitled'
    })

    for (const opId of lane.operations || []) {
      const step = store.stepById[opId]
      if (!step) continue

      const stepVersion = step.current_version_id
        ? store.stepVersionById[step.current_version_id]
        : null

      steps.push({
        id: step.operation_step_id,
        laneId: lane.lane_id,
        type: stepVersion?.payload?.step_type || 'process',
        label: step.title || 'Untitled',
        description: stepVersion?.payload?.description || ''
      })
    }
  }

  return { lanes, steps, connections: [] }
})

const completeness = computed(() => {
  if (!ropa.value) return { percent: 0, items: [] }

  const items = []
  let complete = 0
  let total = 0

  
  const checks = [
    { label: 'Name', ok: Boolean(ropa.value.name?.trim()) },
    { label: 'Role', ok: Boolean(ropa.value.role) },
    { label: 'Data subjects', ok: ropa.value.data_subject_categories?.items?.length > 0 },
    { label: 'Data categories', ok: ropa.value.personal_data_categories?.items?.length > 0 },
    { label: 'Purposes', ok: ropa.value.purposes?.items?.length > 0 },
    { label: 'Recipients', ok: ropa.value.recipients?.status === 'some' || ropa.value.recipients?.status === 'none' },
    { label: 'Retention', ok: ropa.value.retention_refs?.length > 0 },
    { label: 'Security', ok: ropa.value.security_controls_refs?.length > 0 },
    { label: 'Transfers', ok: ropa.value.international_transfers?.flag === 'yes' || ropa.value.international_transfers?.flag === 'no' }
  ]

  for (const check of checks) {
    total++
    if (check.ok) complete++
    items.push(check)
  }

  return {
    percent: Math.round((complete / total) * 100),
    complete,
    total,
    items
  }
})

const issues = computed(() => {
  if (!ropa.value) return []

  const list = []

  if (ropa.value.retention_refs?.length === 0) {
    list.push({ type: 'warning', message: 'Retention period not set' })
  }

  if (ropa.value.security_controls_refs?.length === 0) {
    list.push({ type: 'warning', message: 'Security measures not specified' })
  }

  if (!ropa.value.next_review_due_at) {
    list.push({ type: 'info', message: 'Annual review not scheduled' })
  } else {
    const due = new Date(ropa.value.next_review_due_at)
    const now = new Date()
    if (due < now) {
      list.push({ type: 'error', message: 'Review overdue' })
    }
  }

  if (ropa.value.special_categories?.flag === 'yes' && ropa.value.governance?.dpia_required?.flag === 'unknown') {
    list.push({ type: 'warning', message: 'DPIA assessment needed (sensitive data)' })
  }

  return list
})

const statusConfig = {
  draft: { label: 'Draft', class: 'badge--muted' },
  in_review: { label: 'In Review', class: 'badge--warn' },
  active: { label: 'Active', class: 'badge--success' },
  deprecated: { label: 'Deprecated', class: 'badge--muted' },
  archived: { label: 'Archived', class: 'badge--muted' }
}

const statusBadge = computed(() => {
  return statusConfig[ropa.value?.status] || statusConfig.draft
})

const sections = [
  { id: 'people', label: 'People & Recipients', description: "Who's involved in this processing" },
  { id: 'data', label: 'Data Categories', description: 'What personal data is processed' },
  { id: 'safeguards', label: 'Safeguards', description: 'Retention, security, transfers' },
  { id: 'risks', label: 'Risks', description: 'Identified risks and treatments' },
  { id: 'compliance', label: 'Compliance Notes', description: 'Lawful basis, DPIA, policies' },
  { id: 'history', label: 'Review History', description: 'Audit trail and approvals' }
]

function toggleSection(id) {
  activeSection.value = activeSection.value === id ? null : id
}

function openFlowEditor() {
  store.setActiveArea('operations')
  store.ui.activeOperations = 'map'
}

async function requestReview() {
  await store.setRopaStatus(ropa.value.ropa_id, 'in_review')
}

async function approveActivity() {
  const result = await store.setRopaStatus(ropa.value.ropa_id, 'active')
  if (!result.ok) {
    alert(result.errors.join('\n'))
  }
}

function fixIssues() {
  editMode.value = 'quick'
}

const summaryItems = computed(() => {
  if (!ropa.value) return []

  return [
    {
      label: 'Data subjects',
      value: ropa.value.data_subject_categories?.items?.join(', ') || 'Not specified'
    },
    {
      label: 'Data types',
      value: ropa.value.personal_data_categories?.items?.slice(0, 3).join(', ') +
        (ropa.value.personal_data_categories?.items?.length > 3 ? '...' : '') || 'Not specified'
    },
    {
      label: 'Recipients',
      value: ropa.value.recipients?.status === 'none'
        ? 'None'
        : ropa.value.recipients?.items?.map(r => r.label || r.party_id).slice(0, 2).join(', ') || 'Not specified'
    },
    {
      label: 'Transfers',
      value: ropa.value.international_transfers?.flag === 'yes'
        ? 'Yes'
        : ropa.value.international_transfers?.flag === 'no'
          ? 'None'
          : 'Not assessed'
    }
  ]
})
</script>

<template>
  <div v-if="!ropa" class="empty-state">
    <div class="empty-content">
      <h2 class="empty-title">{{ store.ropaEntries.length === 0 ? 'No processing activities yet' : 'Select an activity' }}</h2>
      <p class="empty-text">
        {{ store.ropaEntries.length === 0
          ? 'Create your first processing activity to start documenting your data processing.'
          : 'Select a processing activity from the sidebar to view and edit details.'
        }}
      </p>
      <button v-if="store.ropaEntries.length === 0" class="c-btn c-btn-primary" @click="store.setActiveArea('creator')">
        Create Activity
      </button>
    </div>
  </div>

  <div v-else class="activity-detail">
    <div class="detail-header">
      <div class="header-main">
        <h1 class="activity-name">{{ ropa.name || 'Untitled Activity' }}</h1>
        <p v-if="ropa.description" class="activity-description">{{ ropa.description }}</p>
      </div>

      <div class="header-meta">
        <span class="status-badge" :class="statusBadge.class">{{ statusBadge.label }}</span>
        <div class="edit-mode-toggle">
          <button
            class="mode-btn"
            :class="{ 'mode-btn--active': editMode === 'guided' }"
            @click="editMode = 'guided'"
          >
            Guided
          </button>
          <button
            class="mode-btn"
            :class="{ 'mode-btn--active': editMode === 'quick' }"
            @click="editMode = 'quick'"
          >
            Quick Edit
          </button>
        </div>
      </div>
    </div>

    <!-- Guided Mode -->
    <template v-if="editMode === 'guided'">
      <!-- Flow Section -->
      <section class="detail-section flow-section">
        <div class="section-header">
          <h2 class="section-title">Data Flow</h2>
          <button class="c-btn c-btn-secondary c-btn-sm" @click="openFlowEditor">
            Edit Flow
          </button>
        </div>

        <div class="flow-preview">
          <div v-if="flowData.steps.length === 0" class="flow-empty">
            <p>No data flow defined yet.</p>
            <button class="c-btn c-btn-primary" @click="openFlowEditor">
              Build Flow
            </button>
          </div>

          <div v-else class="flow-mini">
            <div
              v-for="step in flowData.steps.slice(0, 6)"
              :key="step.id"
              class="flow-mini-step"
            >
              <span class="flow-mini-label">{{ step.label }}</span>
            </div>
            <span v-if="flowData.steps.length > 6" class="flow-mini-more">
              +{{ flowData.steps.length - 6 }} more
            </span>
          </div>

          <p class="flow-hint">Click any step to see details</p>
        </div>
      </section>

      <!-- Summary and Status Row -->
      <div class="summary-row">
        <section class="detail-section summary-section">
          <h2 class="section-title">Summary</h2>
          <div class="summary-grid">
            <div v-for="item in summaryItems" :key="item.label" class="summary-item">
              <span class="summary-label">{{ item.label }}</span>
              <span class="summary-value">{{ item.value }}</span>
            </div>
          </div>
        </section>

        <section class="detail-section status-section">
          <h2 class="section-title">Status</h2>

          <div class="completeness">
            <div class="completeness-header">
              <span>Completeness</span>
              <span>{{ completeness.percent }}%</span>
            </div>
            <div class="completeness-bar">
              <div class="completeness-fill" :style="{ width: completeness.percent + '%' }"></div>
            </div>
          </div>

          <div v-if="issues.length > 0" class="issues">
            <div
              v-for="(issue, index) in issues"
              :key="index"
              class="issue"
              :class="`issue--${issue.type}`"
            >
              <span class="issue-icon">{{ issue.type === 'error' ? '!' : issue.type === 'warning' ? '⚠' : 'ℹ' }}</span>
              <span class="issue-message">{{ issue.message }}</span>
            </div>
            <button class="c-btn c-btn-secondary c-btn-sm" @click="fixIssues">Fix issues</button>
          </div>

          <div v-else class="status-ok">
            <span class="status-ok-icon">✓</span>
            <span>All required fields complete</span>
          </div>
        </section>
      </div>

      <!-- Collapsible Sections -->
      <section class="detail-section sections-list">
        <div
          v-for="section in sections"
          :key="section.id"
          class="collapsible-section"
          :class="{ 'collapsible-section--open': activeSection === section.id }"
        >
          <button class="section-trigger" @click="toggleSection(section.id)">
            <span class="section-arrow">▸</span>
            <span class="section-label">{{ section.label }}</span>
            <span class="section-description">{{ section.description }}</span>
          </button>

          <div v-if="activeSection === section.id" class="section-content">
            <!-- Content rendered based on section.id -->
            <p class="section-placeholder">Section content - edit in Quick Edit mode</p>
          </div>
        </div>
      </section>

      <!-- Actions -->
      <div class="detail-actions">
        <button
          v-if="ropa.status === 'draft'"
          class="c-btn c-btn-secondary"
          @click="requestReview"
        >
          Request Review
        </button>
        <button
          v-if="ropa.status === 'draft' || ropa.status === 'in_review'"
          class="c-btn c-btn-primary"
          @click="approveActivity"
          :disabled="completeness.percent < 100"
        >
          Approve Activity
        </button>
      </div>
    </template>

    <!-- Quick Edit Mode -->
    <template v-else>
      <QuickEditTabs :ropa="ropa" @switch-mode="editMode = 'guided'" />
    </template>
  </div>
</template>

<style scoped>
.empty-state {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
}

.empty-content {
  text-align: center;
  max-width: 400px;
  padding: 40px;
}

.empty-title {
  font-family: var(--font-serif);
  font-size: 1.25rem;
  font-weight: 500;
  color: rgb(var(--ink) / 1);
  margin: 0 0 12px;
}

.empty-text {
  font-size: 0.9375rem;
  color: rgb(var(--muted) / 1);
  margin: 0 0 20px;
  line-height: 1.5;
}

.activity-detail {
  padding: 24px;
  max-width: 1000px;
}

.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 20px;
  margin-bottom: 24px;
}

.header-main {
  flex: 1;
}

.activity-name {
  font-family: var(--font-serif);
  font-size: 1.5rem;
  font-weight: 500;
  color: rgb(var(--ink) / 1);
  margin: 0 0 8px;
}

.activity-description {
  font-size: 0.9375rem;
  color: rgb(var(--muted) / 1);
  margin: 0;
  line-height: 1.5;
}

.header-meta {
  display: flex;
  align-items: center;
  gap: 12px;
}

.status-badge {
  padding: 6px 12px;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.badge--muted {
  background: rgb(var(--panel-2) / 1);
  color: rgb(var(--muted) / 1);
}

.badge--warn {
  background: rgb(var(--warn) / 0.15);
  color: rgb(var(--warn) / 1);
}

.badge--success {
  background: rgb(var(--primary) / 0.15);
  color: rgb(var(--primary) / 1);
}

.edit-mode-toggle {
  display: flex;
  border: 1px solid rgb(var(--border) / 1);
  border-radius: 8px;
  overflow: hidden;
}

.mode-btn {
  padding: 6px 12px;
  border: none;
  background: transparent;
  font-size: 0.8125rem;
  color: rgb(var(--muted) / 1);
  cursor: pointer;
  transition: all 0.16s ease;
}

.mode-btn:hover {
  background: rgb(var(--panel) / 1);
}

.mode-btn--active {
  background: rgb(var(--primary) / 0.1);
  color: rgb(var(--primary) / 1);
}

.detail-section {
  background: rgb(var(--panel) / 1);
  border: 1px solid rgb(var(--border) / 1);
  border-radius: 14px;
  padding: 20px;
  margin-bottom: 16px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.section-title {
  font-family: var(--font-serif);
  font-size: 1rem;
  font-weight: 500;
  color: rgb(var(--ink) / 1);
  margin: 0;
}

.flow-preview {
  min-height: 100px;
}

.flow-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 24px;
  text-align: center;
}

.flow-empty p {
  margin: 0 0 12px;
  color: rgb(var(--muted) / 1);
}

.flow-mini {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}

.flow-mini-step {
  padding: 8px 14px;
  background: rgb(var(--bg) / 1);
  border: 1px solid rgb(var(--border) / 1);
  border-radius: 8px;
}

.flow-mini-label {
  font-size: 0.8125rem;
  color: rgb(var(--ink) / 1);
}

.flow-mini-more {
  font-size: 0.8125rem;
  color: rgb(var(--muted) / 1);
}

.flow-hint {
  font-size: 0.75rem;
  color: rgb(var(--muted) / 1);
  margin: 12px 0 0;
}

.summary-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.summary-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.summary-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.summary-label {
  font-size: 0.75rem;
  color: rgb(var(--muted) / 1);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.summary-value {
  font-size: 0.875rem;
  color: rgb(var(--ink) / 1);
}

.completeness {
  margin-bottom: 16px;
}

.completeness-header {
  display: flex;
  justify-content: space-between;
  font-size: 0.8125rem;
  margin-bottom: 6px;
}

.completeness-bar {
  height: 6px;
  background: rgb(var(--panel-2) / 1);
  border-radius: 3px;
  overflow: hidden;
}

.completeness-fill {
  height: 100%;
  background: rgb(var(--primary) / 1);
  border-radius: 3px;
  transition: width 0.3s ease;
}

.issues {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.issue {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border-radius: 8px;
  font-size: 0.8125rem;
}

.issue--error {
  background: rgb(220 38 38 / 0.1);
  color: rgb(220 38 38 / 1);
}

.issue--warning {
  background: rgb(var(--warn) / 0.1);
  color: rgb(var(--warn) / 1);
}

.issue--info {
  background: rgb(var(--panel-2) / 1);
  color: rgb(var(--muted) / 1);
}

.issue-icon {
  font-weight: 600;
}

.status-ok {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px;
  background: rgb(var(--primary) / 0.05);
  border-radius: 8px;
  font-size: 0.875rem;
  color: rgb(var(--primary) / 1);
}

.status-ok-icon {
  font-weight: 600;
}

.sections-list {
  padding: 0;
  overflow: hidden;
}

.collapsible-section {
  border-bottom: 1px solid rgb(var(--border) / 1);
}

.collapsible-section:last-child {
  border-bottom: none;
}

.section-trigger {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 16px 20px;
  border: none;
  background: transparent;
  text-align: left;
  cursor: pointer;
  transition: background 0.16s ease;
}

.section-trigger:hover {
  background: rgb(var(--panel-2) / 0.5);
}

.section-arrow {
  font-size: 0.75rem;
  color: rgb(var(--muted) / 1);
  transition: transform 0.2s ease;
}

.collapsible-section--open .section-arrow {
  transform: rotate(90deg);
}

.section-label {
  font-size: 0.9375rem;
  font-weight: 500;
  color: rgb(var(--ink) / 1);
}

.section-description {
  flex: 1;
  font-size: 0.8125rem;
  color: rgb(var(--muted) / 1);
  text-align: right;
}

.section-content {
  padding: 0 20px 20px;
}

.section-placeholder {
  font-size: 0.875rem;
  color: rgb(var(--muted) / 1);
  font-style: italic;
}

.detail-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 24px;
}

.c-btn-sm {
  padding: 6px 12px;
  font-size: 0.8125rem;
}
</style>
