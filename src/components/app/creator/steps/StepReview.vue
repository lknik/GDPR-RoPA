<script setup>
import { inject, computed } from 'vue'

const activity = inject('creatorActivity')

const completeness = computed(() => {
  const items = []

  
  if (activity.name.trim()) {
    items.push({ label: 'Activity name', status: 'complete' })
  } else {
    items.push({ label: 'Activity name', status: 'missing', required: true })
  }

  if (activity.description.trim()) {
    items.push({ label: 'Description', status: 'complete' })
  }

  items.push({ label: `Role: ${activity.role}`, status: 'complete' })

  
  if (activity.flow.steps.length > 0) {
    items.push({ label: `${activity.flow.steps.length} processing steps defined`, status: 'complete' })
  } else {
    items.push({ label: 'Data flow not defined', status: 'optional' })
  }

  
  if (activity.dataSubjects.length > 0) {
    items.push({ label: `${activity.dataSubjects.length} data subject categories`, status: 'complete' })
  } else {
    items.push({ label: 'Data subjects not specified', status: 'warning' })
  }

  if (activity.recipients.length > 0) {
    items.push({ label: `${activity.recipients.length} recipients identified`, status: 'complete' })
  } else {
    items.push({ label: 'No external recipients', status: 'info' })
  }

  
  if (activity.dataCategories.length > 0) {
    items.push({ label: `${activity.dataCategories.length} data categories`, status: 'complete' })
  } else {
    items.push({ label: 'Personal data types not specified', status: 'warning' })
  }

  if (activity.sensitiveData.flag === 'yes') {
    items.push({ label: 'Sensitive data flagged', status: 'warning' })
  } else if (activity.sensitiveData.flag === 'no') {
    items.push({ label: 'No sensitive data', status: 'complete' })
  }

  
  if (activity.retention.refs.length > 0) {
    items.push({ label: 'Retention period set', status: 'complete' })
  } else {
    items.push({ label: 'Retention period not set', status: 'warning' })
  }

  if (activity.security.refs.length > 0) {
    items.push({ label: `${activity.security.refs.length} security measures`, status: 'complete' })
  } else {
    items.push({ label: 'Security measures not specified', status: 'warning' })
  }

  if (activity.transfers.flag === 'yes') {
    items.push({ label: 'International transfers', status: activity.transfers.refs.length > 0 ? 'complete' : 'warning' })
  } else if (activity.transfers.flag === 'no') {
    items.push({ label: 'No international transfers', status: 'complete' })
  }

  
  if (activity.businessOwner.trim()) {
    items.push({ label: 'Business owner assigned', status: 'complete' })
  }

  return items
})

const completeCount = computed(() => completeness.value.filter(i => i.status === 'complete').length)
const totalCount = computed(() => completeness.value.length)
const warningCount = computed(() => completeness.value.filter(i => i.status === 'warning').length)

function getStatusIcon(status) {
  switch (status) {
    case 'complete': return '✓'
    case 'missing': return '!'
    case 'warning': return '⚠'
    case 'info': return 'ℹ'
    case 'optional': return '○'
    default: return '·'
  }
}
</script>

<template>
  <div class="step-review">
    <div class="step-intro">
      <h2 class="step-title">Review your activity</h2>
      <p class="step-description">
        Here's a summary of what you've captured. You can edit any of these after creating the activity.
      </p>
    </div>

    <div class="summary-card">
      <h3 class="summary-title">{{ activity.name || 'Untitled Activity' }}</h3>
      <p v-if="activity.description" class="summary-description">{{ activity.description }}</p>
      <p v-else class="summary-description summary-description--empty">No description provided</p>
    </div>

    <div class="completeness-section">
      <div class="completeness-header">
        <span class="completeness-label">Completeness</span>
        <span class="completeness-count">{{ completeCount }} / {{ totalCount }}</span>
      </div>

      <div class="completeness-bar">
        <div
          class="completeness-fill"
          :style="{ width: `${(completeCount / totalCount) * 100}%` }"
        ></div>
      </div>

      <p v-if="warningCount > 0" class="completeness-note">
        {{ warningCount }} item{{ warningCount > 1 ? 's' : '' }} may need attention - you can complete these later.
      </p>
    </div>

    <div class="checklist">
      <div
        v-for="(item, index) in completeness"
        :key="index"
        class="checklist-item"
        :class="`checklist-item--${item.status}`"
      >
        <span class="checklist-icon">{{ getStatusIcon(item.status) }}</span>
        <span class="checklist-label">{{ item.label }}</span>
        <span v-if="item.required" class="checklist-required">Required</span>
      </div>
    </div>

    <div class="owner-section">
      <label class="field-label">Activity owner</label>
      <p class="field-help">Who should be responsible for this processing activity?</p>

      <div class="field-row">
        <input
          v-model="activity.businessOwner"
          type="text"
          class="c-input"
          placeholder="Business owner (person or team)"
        />
        <input
          v-model="activity.processOwner"
          type="text"
          class="c-input"
          placeholder="Process owner (optional)"
        />
      </div>
    </div>

    <div class="create-note">
      <p>
        Click <strong>Create Activity</strong> to save this processing activity.
        It will be created as a <strong>draft</strong> that you can continue editing.
      </p>
    </div>
  </div>
</template>

<style scoped>
.step-review {
  max-width: 640px;
  margin: 0 auto;
}

.step-intro {
  margin-bottom: 24px;
}

.step-title {
  font-family: var(--font-serif);
  font-size: 1.25rem;
  font-weight: 500;
  color: rgb(var(--ink) / 1);
  margin: 0 0 8px;
}

.step-description {
  font-size: 0.9375rem;
  color: rgb(var(--muted) / 1);
  margin: 0;
  line-height: 1.5;
}

.summary-card {
  padding: 20px;
  background: rgb(var(--panel) / 1);
  border: 1px solid rgb(var(--border) / 1);
  border-radius: 14px;
  margin-bottom: 24px;
}

.summary-title {
  font-family: var(--font-serif);
  font-size: 1.125rem;
  font-weight: 500;
  color: rgb(var(--ink) / 1);
  margin: 0 0 8px;
}

.summary-description {
  font-size: 0.875rem;
  color: rgb(var(--muted) / 1);
  margin: 0;
  line-height: 1.5;
}

.summary-description--empty {
  font-style: italic;
  opacity: 0.6;
}

.completeness-section {
  margin-bottom: 24px;
}

.completeness-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.completeness-label {
  font-size: 0.875rem;
  font-weight: 500;
  color: rgb(var(--ink) / 1);
}

.completeness-count {
  font-size: 0.875rem;
  color: rgb(var(--muted) / 1);
}

.completeness-bar {
  height: 8px;
  background: rgb(var(--panel-2) / 1);
  border-radius: 4px;
  overflow: hidden;
}

.completeness-fill {
  height: 100%;
  background: rgb(var(--primary) / 1);
  border-radius: 4px;
  transition: width 0.3s ease;
}

.completeness-note {
  font-size: 0.8125rem;
  color: rgb(var(--warn) / 1);
  margin: 8px 0 0;
}

.checklist {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-bottom: 24px;
}

.checklist-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  border-radius: 8px;
  font-size: 0.875rem;
}

.checklist-item--complete {
  color: rgb(var(--primary) / 1);
}

.checklist-item--warning {
  color: rgb(var(--warn) / 1);
  background: rgb(var(--warn) / 0.05);
}

.checklist-item--missing {
  color: rgb(220 38 38 / 1);
  background: rgb(220 38 38 / 0.05);
}

.checklist-item--info,
.checklist-item--optional {
  color: rgb(var(--muted) / 1);
}

.checklist-icon {
  width: 18px;
  height: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.75rem;
  font-weight: 600;
}

.checklist-label {
  flex: 1;
}

.checklist-required {
  font-size: 0.75rem;
  font-weight: 500;
  padding: 2px 6px;
  background: rgb(220 38 38 / 0.1);
  border-radius: 4px;
  color: rgb(220 38 38 / 1);
}

.owner-section {
  padding: 20px;
  background: rgb(var(--panel) / 0.5);
  border: 1px dashed rgb(var(--border) / 1);
  border-radius: 14px;
  margin-bottom: 24px;
}

.field-label {
  display: block;
  font-size: 0.9375rem;
  font-weight: 500;
  color: rgb(var(--ink) / 1);
  margin-bottom: 4px;
}

.field-help {
  font-size: 0.8125rem;
  color: rgb(var(--muted) / 1);
  margin: 0 0 12px;
  line-height: 1.4;
}

.field-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.create-note {
  padding: 16px;
  background: rgb(var(--primary) / 0.05);
  border: 1px solid rgb(var(--primary) / 0.2);
  border-radius: 10px;
  text-align: center;
}

.create-note p {
  margin: 0;
  font-size: 0.875rem;
  color: rgb(var(--ink) / 1);
  line-height: 1.5;
}

.create-note strong {
  color: rgb(var(--primary) / 1);
}
</style>
