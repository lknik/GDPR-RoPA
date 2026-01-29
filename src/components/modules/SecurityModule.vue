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
  measureName: '',
  measureType: 'technical',
  description: ''
})

const measureTypeOptions = [
  'technical',
  'administrative'
]

const securityMeasures = ref([...store.processingActivity.securityMeasures])

function handleFieldChange(field, value) {
  formData.value[field] = value
  store.setModuleState(props.moduleId, formData.value)
}

function handleAddMeasure() {
  if (!formData.value.measureName) {
    toast.warning('Please enter measure name')
    return
  }

  const measure = {
    id: Date.now(),
    name: formData.value.measureName,
    type: formData.value.measureType,
    description: formData.value.description
  }

  securityMeasures.value.push(measure)
  store.addSecurityMeasure(measure)

  formData.value.measureName = ''
  formData.value.measureType = 'technical'
  formData.value.description = ''
  store.setModuleState(props.moduleId, formData.value)
}

function handleRemoveMeasure(index) {
  securityMeasures.value.splice(index, 1)
  store.removeSecurityMeasure(index)
}

function handleSave() {
  emit('update')
}
</script>

<template>
  <div class="module-content">
    <div class="section">
      <h3 class="section-title">Security Measures</h3>
      <p class="section-description">Document security measures implemented</p>
    </div>

    <div class="security-form">
      <div class="form-group">
        <label class="form-label">Measure Name *</label>
        <input
          v-model="formData.measureName"
          type="text"
          class="form-input"
          placeholder="e.g., Encryption at Rest"
          @input="handleFieldChange('measureName', formData.measureName)"
        />
      </div>

      <div class="form-group">
        <label class="form-label">Measure Type</label>
        <select
          v-model="formData.measureType"
          class="form-select"
          @change="handleFieldChange('measureType', formData.measureType)"
        >
          <option value="technical">Technical</option>
          <option value="administrative">Administrative</option>
        </select>
      </div>

      <div class="form-group">
        <label class="form-label">Description</label>
        <textarea
          v-model="formData.description"
          class="form-textarea"
          placeholder="Describe the security measure"
          rows="3"
          @input="handleFieldChange('description', formData.description)"
        ></textarea>
      </div>

      <div class="form-actions">
        <button class="btn btn-primary" @click="handleAddMeasure">
          Add Security Measure
        </button>
      </div>
    </div>

    <div class="security-list">
      <h4 class="security-list-title">Security Measures</h4>

      <div v-if="securityMeasures.length === 0" class="empty-state">
        <p class="empty-state-text">No security measures defined yet</p>
      </div>

      <div v-for="(measure, index) in securityMeasures" :key="measure.id" class="security-item">
        <div class="security-info">
          <div class="security-name">
            <span class="security-name-text">{{ measure.name }}</span>
            <span class="security-type-badge">{{ measure.type }}</span>
          </div>
          <div v-if="measure.description" class="security-description">
            {{ measure.description }}
          </div>
        </div>
        <button class="btn btn-secondary" @click="handleRemoveMeasure(index)">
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

.security-form {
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

.form-input,
.form-select,
.form-textarea {
  padding: 12px 16px;
  border-radius: 8px;
  border: 1px solid rgb(var(--border) / 1);
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.875rem;
  color: rgb(var(--ink) / 1);
  background-color: rgb(var(--bg) / 1);
  transition: border-color 0.2s ease;
}

.form-input:focus,
.form-select:focus,
.form-textarea:focus {
  outline: none;
  border-color: rgb(var(--primary) / 1);
}

.form-textarea {
  resize: vertical;
  min-height: 120px;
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

.security-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.security-list-title {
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

.security-item {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
  padding: 16px;
  background-color: rgb(var(--panel) / 1);
  border-radius: 12px;
  border: 1px solid rgb(var(--border) / 1);
}

.security-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.security-name {
  display: flex;
  align-items: center;
  gap: 12px;
}

.security-name-text {
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.875rem;
  font-weight: 600;
  color: rgb(var(--ink) / 1);
}

.security-type-badge {
  padding: 4px 12px;
  background-color: rgb(var(--panel-2) / 1);
  border-radius: 6px;
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.75rem;
  font-weight: 500;
  color: rgb(var(--ink) / 1);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.security-description {
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.875rem;
  color: rgb(var(--ink) / 1);
  line-height: 1.5;
}
</style>