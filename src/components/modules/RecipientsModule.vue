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
  name: '',
  role: 'processor',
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

const recipients = ref([...store.processingActivity.recipients])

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

function handleAddRecipient() {
  if (!formData.value.name) {
    toast.warning('Please enter recipient name')
    return
  }

  const recipient = {
    id: Date.now(),
    name: formData.value.name,
    role: formData.value.role,
    dataCategories: [...formData.value.dataCategories]
  }

  recipients.value.push(recipient)
  store.addRecipient(recipient)

  formData.value.name = ''
  formData.value.role = 'processor'
  formData.value.dataCategories = []
  store.setModuleState(props.moduleId, formData.value)
}

function handleRemoveRecipient(index) {
  recipients.value.splice(index, 1)
  store.removeRecipient(index)
}

function handleSave() {
  emit('update')
}
</script>

<template>
  <div class="module-content">
    <div class="section">
      <h3 class="section-title">Recipients</h3>
      <p class="section-description">Define data recipients and their roles</p>
    </div>

    <div class="recipient-form">
      <div class="form-group">
        <label class="form-label">Recipient Name *</label>
        <input
          v-model="formData.name"
          type="text"
          class="form-input"
          placeholder="e.g., Third-party Analytics Provider"
          @input="handleFieldChange('name', formData.name)"
        />
      </div>

      <div class="form-group">
        <label class="form-label">Role *</label>
        <select
          v-model="formData.role"
          class="form-select"
          @change="handleFieldChange('role', formData.role)"
        >
          <option value="processor">Processor</option>
          <option value="controller">Controller</option>
          <option value="joint">Joint Controller</option>
        </select>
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
        <button class="btn btn-primary" @click="handleAddRecipient">
          Add Recipient
        </button>
      </div>
    </div>

    <div class="recipient-list">
      <h4 class="recipient-list-title">Recipients</h4>

      <div v-if="recipients.length === 0" class="empty-state">
        <p class="empty-state-text">No recipients defined yet</p>
      </div>

      <div v-for="(recipient, index) in recipients" :key="recipient.id" class="recipient-item">
        <div class="recipient-info">
          <div class="recipient-name">
            <span class="recipient-name-text">{{ recipient.name }}</span>
            <span class="recipient-role-badge">{{ recipient.role }}</span>
          </div>
          <div v-if="recipient.dataCategories.length > 0" class="recipient-categories">
            <span class="recipient-label">Categories:</span>
            <div class="recipient-category-tags">
              <span
                v-for="category in recipient.dataCategories"
                :key="category"
                class="recipient-category-tag"
              >
                {{ category }}
              </span>
            </div>
          </div>
        </div>
        <button class="btn btn-secondary" @click="handleRemoveRecipient(index)">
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

.recipient-form {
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
.form-select {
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
.form-select:focus {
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

.recipient-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.recipient-list-title {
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

.recipient-item {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
  padding: 16px;
  background-color: rgb(var(--panel) / 1);
  border-radius: 12px;
  border: 1px solid rgb(var(--border) / 1);
}

.recipient-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.recipient-name {
  display: flex;
  align-items: center;
  gap: 12px;
}

.recipient-name-text {
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.875rem;
  font-weight: 600;
  color: rgb(var(--ink) / 1);
}

.recipient-role-badge {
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

.recipient-categories {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.recipient-label {
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.875rem;
  font-weight: 500;
  color: rgb(var(--muted) / 1);
}

.recipient-category-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.recipient-category-tag {
  padding: 4px 12px;
  background-color: rgb(var(--panel-2) / 1);
  border-radius: 6px;
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.75rem;
  color: rgb(var(--ink) / 1);
}
</style>