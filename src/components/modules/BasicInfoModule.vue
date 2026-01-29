<script setup>
import { ref } from 'vue'
import { useStore } from '../../stores/store'

const props = defineProps({
  moduleId: {
    type: String,
    required: true
  }
})

const emit = defineEmits(['update'])

const store = useStore()

const formData = ref({
  name: store.processingActivity.name || '',
  role: store.processingActivity.role || 'controller',
  purpose: store.processingActivity.purpose || '',
  dataCategories: store.processingActivity.dataCategories || [],
  specialCategories: store.processingActivity.specialCategories || [],
  scaleIndicators: store.processingActivity.scaleIndicators || []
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

const specialCategoryOptions = [
  'Health data',
  'Biometric data',
  'Racial or ethnic origin',
  'Political opinions',
  'Religious or philosophical beliefs',
  'Trade union membership',
  'Genetic data',
  'Data concerning health',
  'Data concerning sex life or sexual orientation'
]

const scaleIndicatorOptions = [
  'Low',
  'Medium',
  'High'
]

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

function handleSpecialCategoryToggle(category) {
  const index = formData.value.specialCategories.indexOf(category)
  if (index > -1) {
    formData.value.specialCategories.splice(index, 1)
  } else {
    formData.value.specialCategories.push(category)
  }
  store.setModuleState(props.moduleId, formData.value)
}

function handleScaleToggle(indicator) {
  const index = formData.value.scaleIndicators.indexOf(indicator)
  if (index > -1) {
    formData.value.scaleIndicators.splice(index, 1)
  } else {
    formData.value.scaleIndicators.push(indicator)
  }
  store.setModuleState(props.moduleId, formData.value)
}

function handleSave() {
  store.setProcessingActivity({
    name: formData.value.name,
    role: formData.value.role,
    purpose: formData.value.purpose,
    dataCategories: formData.value.dataCategories,
    specialCategories: formData.value.specialCategories,
    scaleIndicators: formData.value.scaleIndicators
  })
  emit('update')
}
</script>

<template>
  <div class="module-content">
    <div class="section">
      <h3 class="section-title">Basic Information</h3>
      <p class="section-description">Enter the basic details about the processing activity</p>
    </div>

    <div class="form-group">
      <label class="form-label">Processing Activity Name *</label>
      <input
        v-model="formData.name"
        type="text"
        class="form-input"
        placeholder="Enter processing activity name"
        @blur="handleSave"
      />
    </div>

    <div class="form-group">
      <label class="form-label">Role *</label>
      <select
        v-model="formData.role"
        class="form-select"
        @change="handleSave"
      >
        <option value="controller">Controller</option>
        <option value="processor">Processor</option>
        <option value="joint">Joint Controller</option>
      </select>
    </div>

    <div class="form-group">
      <label class="form-label">Purpose *</label>
      <textarea
        v-model="formData.purpose"
        class="form-textarea"
        placeholder="Describe the purpose of processing"
        rows="4"
        @blur="handleSave"
      ></textarea>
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

    <div class="form-group">
      <label class="form-label">Special Categories of Data</label>
      <div class="checkbox-group">
        <button
          v-for="category in specialCategoryOptions"
          :key="category"
          class="checkbox-btn"
          :class="{ active: formData.specialCategories.includes(category) }"
          @click="handleSpecialCategoryToggle(category)"
        >
          {{ category }}
        </button>
      </div>
    </div>

    <div class="form-group">
      <label class="form-label">Scale Indicators</label>
      <div class="checkbox-group">
        <button
          v-for="indicator in scaleIndicatorOptions"
          :key="indicator"
          class="checkbox-btn"
          :class="{ active: formData.scaleIndicators.includes(indicator) }"
          @click="handleScaleToggle(indicator)"
        >
          {{ indicator }}
        </button>
      </div>
    </div>

    <div class="form-actions">
      <button class="btn btn-primary" @click="handleSave">
        Save Changes
      </button>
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
  border-top: 1px solid rgb(var(--border) / 1);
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
</style>