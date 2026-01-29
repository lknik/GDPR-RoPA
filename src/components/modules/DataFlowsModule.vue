<script setup>
import { ref } from 'vue'
import { useStore } from '../../stores/store'
import { useToastStore } from '../../stores/toastStore'

const props = defineProps({
  moduleId: {
    type: String,
    required: true
  }
})

const emit = defineEmits(['update'])

const store = useStore()
const toast = useToastStore()

const formData = ref({
  source: '',
  destination: '',
  dataCategories: []
})

const dataCategoryOptions = [
  'Contact information',
  'Financial information',
  'Health data',
  'Location data',
  'Biometric data',
  'Professional information',
  'Social media data',
  'Educational data',
  'Legal data',
  'Other'
]

const dataFlows = ref([...store.processingActivity.dataFlows])

function handleFieldChange(field, value) {
  formData.value[field] = value
  store.setModuleState(props.moduleId, formData.value)
}

function handleDataCategoryToggle(category) {
  const index = formData.value.dataCategories.indexOf(category)
  if (index > -1) {
    formData.value.dataCategories.splice(index, 1)
  } else {
    formData.value.dataCategories.push(category)
  }
  store.setModuleState(props.moduleId, formData.value)
}

function handleAddFlow() {
  if (!formData.value.source || !formData.value.destination) {
    toast.warning('Please enter both source and destination')
    return
  }

  const flow = {
    id: Date.now(),
    source: formData.value.source,
    destination: formData.value.destination,
    dataCategories: [...formData.value.dataCategories]
  }

  dataFlows.value.push(flow)
  store.addDataFlow(flow)

  formData.value.source = ''
  formData.value.destination = ''
  formData.value.dataCategories = []
  store.setModuleState(props.moduleId, formData.value)
}

function handleRemoveFlow(index) {
  dataFlows.value.splice(index, 1)
  store.removeDataFlow(index)
}

function handleSave() {
  emit('update')
}
</script>

<template>
  <div class="module-content">
    <div class="section">
      <h3 class="section-title">Data Flows</h3>
      <p class="section-description">Define data flows between systems and recipients</p>
    </div>

    <div class="flow-form">
      <div class="form-group">
        <label class="form-label">Source System *</label>
        <input
          v-model="formData.source"
          type="text"
          class="form-input"
          placeholder="e.g., Customer Database"
          @input="handleFieldChange('source', formData.source)"
        />
      </div>

      <div class="form-group">
        <label class="form-label">Destination System *</label>
        <input
          v-model="formData.destination"
          type="text"
          class="form-input"
          placeholder="e.g., Analytics Platform"
          @input="handleFieldChange('destination', formData.destination)"
        />
      </div>

      <div class="form-group">
        <label class="form-label">Data Categories</label>
        <div class="checkbox-group">
          <button
            v-for="category in dataCategoryOptions"
            :key="category"
            class="checkbox-btn"
            :class="{ active: formData.dataCategories.includes(category) }"
            @click="handleDataCategoryToggle(category)"
          >
            {{ category }}
          </button>
        </div>
      </div>

      <div class="form-actions">
        <button class="btn btn-primary" @click="handleAddFlow">
          Add Data Flow
        </button>
      </div>
    </div>

    <div class="flow-list">
      <h4 class="flow-list-title">Data Flows</h4>

      <div v-if="dataFlows.length === 0" class="empty-state">
        <p class="empty-state-text">No data flows defined yet</p>
      </div>

      <div v-for="(flow, index) in dataFlows" :key="flow.id" class="flow-item">
        <div class="flow-info">
          <div class="flow-source">
            <span class="flow-label">Source:</span>
            <span class="flow-value">{{ flow.source }}</span>
          </div>
          <div class="flow-destination">
            <span class="flow-label">Destination:</span>
            <span class="flow-value">{{ flow.destination }}</span>
          </div>
          <div v-if="flow.dataCategories.length > 0" class="flow-categories">
            <span class="flow-label">Categories:</span>
            <div class="flow-category-tags">
              <span
                v-for="category in flow.dataCategories"
                :key="category"
                class="flow-category-tag"
              >
                {{ category }}
              </span>
            </div>
          </div>
        </div>
        <button class="btn btn-secondary" @click="handleRemoveFlow(index)">
          Remove
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.module-content {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.section {
  padding-bottom: 16px;
  border-bottom: 1px solid rgb(var(--border) / 1);
}

.section-title {
  font-family: 'Fraunces', serif;
  font-size: 1.125rem;
  font-weight: 600;
  color: rgb(var(--ink) / 1);
  margin: 0 0 8px 0;
}

.section-description {
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.875rem;
  color: rgb(var(--muted) / 1);
  margin: 0;
}

.flow-form {
  padding: 16px;
  background-color: rgb(var(--panel) / 1);
  border-radius: 16px;
  border: 1px solid rgb(var(--border) / 1);
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-label {
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.875rem;
  font-weight: 500;
  color: rgb(var(--ink) / 1);
}

.form-input {
  padding: 12px 16px;
  border-radius: 8px;
  border: 1px solid rgb(var(--border) / 1);
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.875rem;
  color: rgb(var(--ink) / 1);
  background-color: rgb(var(--bg) / 1);
  transition: border-color 0.2s ease;
}

.form-input:focus {
  outline: none;
  border-color: rgb(var(--primary) / 1);
}

.checkbox-group {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.checkbox-btn {
  padding: 8px 16px;
  border-radius: 8px;
  border: 1px solid rgb(var(--border) / 1);
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.875rem;
  color: rgb(var(--ink) / 1);
  background-color: rgb(var(--bg) / 1);
  cursor: pointer;
  transition: all 0.2s ease;
}

.checkbox-btn:hover {
  background-color: rgb(var(--panel-2) / 1);
}

.checkbox-btn.active {
  background-color: rgb(var(--primary) / 1);
  color: rgb(var(--primary-ink) / 1);
  border-color: rgb(var(--primary) / 1);
}

.form-actions {
  padding-top: 16px;
}

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px 24px;
  border-radius: 12px;
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  border: none;
}

.btn-primary {
  background-color: rgb(var(--primary) / 1);
  color: rgb(var(--primary-ink) / 1);
}

.btn-primary:hover {
  background-color: rgb(var(--primary-hover) / 1);
}

.btn-secondary {
  background-color: transparent;
  border: 1px solid rgb(var(--border) / 1);
  color: rgb(var(--ink) / 1);
  padding: 8px 16px;
}

.btn-secondary:hover {
  background-color: rgb(var(--panel-2) / 1);
}

.flow-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.flow-list-title {
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 1rem;
  font-weight: 600;
  color: rgb(var(--ink) / 1);
  margin: 0;
}

.empty-state {
  padding: 24px;
  text-align: center;
  background-color: rgb(var(--panel) / 1);
  border-radius: 12px;
  border: 1px dashed rgb(var(--border) / 1);
}

.empty-state-text {
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.875rem;
  color: rgb(var(--muted) / 1);
  margin: 0;
}

.flow-item {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
  padding: 16px;
  background-color: rgb(var(--panel) / 1);
  border-radius: 12px;
  border: 1px solid rgb(var(--border) / 1);
}

.flow-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.flow-source,
.flow-destination {
  display: flex;
  align-items: center;
  gap: 8px;
}

.flow-label {
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.875rem;
  font-weight: 500;
  color: rgb(var(--muted) / 1);
}

.flow-value {
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.875rem;
  color: rgb(var(--ink) / 1);
}

.flow-categories {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.flow-category-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.flow-category-tag {
  padding: 4px 12px;
  background-color: rgb(var(--panel-2) / 1);
  border-radius: 6px;
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.75rem;
  color: rgb(var(--ink) / 1);
}
</style>