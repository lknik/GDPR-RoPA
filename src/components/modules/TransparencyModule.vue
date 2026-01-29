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
  artifactName: '',
  artifactType: 'privacy-notice',
  url: ''
})

const artifactTypeOptions = [
  'privacy-notice',
  'data-subject-rights',
  'contact-information',
  'dsar-process'
]

const transparencyArtifacts = ref([...store.processingActivity.transparencyArtifacts])

function handleFieldChange(field, value) {
  formData.value[field] = value
  store.setModuleState(props.moduleId, formData.value)
}

function handleAddArtifact() {
  if (!formData.value.artifactName) {
    toast.warning('Please enter artifact name')
    return
  }

  const artifact = {
    id: Date.now(),
    name: formData.value.artifactName,
    type: formData.value.artifactType,
    url: formData.value.url
  }

  transparencyArtifacts.value.push(artifact)
  store.addTransparencyArtifact(artifact)

  formData.value.artifactName = ''
  formData.value.artifactType = 'privacy-notice'
  formData.value.url = ''
  store.setModuleState(props.moduleId, formData.value)
}

function handleRemoveArtifact(index) {
  transparencyArtifacts.value.splice(index, 1)
  store.removeTransparencyArtifact(index)
}

function handleSave() {
  emit('update')
}
</script>

<template>
  <div class="module-content">
    <div class="section">
      <h3 class="section-title">Transparency Artifacts</h3>
      <p class="section-description">Document transparency and data subject rights information</p>
    </div>

    <div class="transparency-form">
      <div class="form-group">
        <label class="form-label">Artifact Name *</label>
        <input
          v-model="formData.artifactName"
          type="text"
          class="form-input"
          placeholder="e.g., Privacy Policy"
          @input="handleFieldChange('artifactName', formData.artifactName)"
        />
      </div>

      <div class="form-group">
        <label class="form-label">Artifact Type</label>
        <select
          v-model="formData.artifactType"
          class="form-select"
          @change="handleFieldChange('artifactType', formData.artifactType)"
        >
          <option v-for="type in artifactTypeOptions" :key="type" :value="type">
            {{ type.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase()) }}
          </option>
        </select>
      </div>

      <div class="form-group">
        <label class="form-label">URL</label>
        <input
          v-model="formData.url"
          type="url"
          class="form-input"
          placeholder="https://example.com/privacy"
          @input="handleFieldChange('url', formData.url)"
        />
      </div>

      <div class="form-actions">
        <button class="btn btn-primary" @click="handleAddArtifact">
          Add Artifact
        </button>
      </div>
    </div>

    <div class="transparency-list">
      <h4 class="transparency-list-title">Transparency Artifacts</h4>

      <div v-if="transparencyArtifacts.length === 0" class="empty-state">
        <p class="empty-state-text">No transparency artifacts defined yet</p>
      </div>

      <div v-for="(artifact, index) in transparencyArtifacts" :key="artifact.id" class="transparency-item">
        <div class="transparency-info">
          <div class="transparency-name">
            <span class="transparency-name-text">{{ artifact.name }}</span>
            <span class="transparency-type-badge">{{ artifact.type }}</span>
          </div>
          <div v-if="artifact.url" class="transparency-url">
            <a :href="artifact.url" target="_blank" class="transparency-url-link">
              {{ artifact.url }}
            </a>
          </div>
        </div>
        <button class="btn btn-secondary" @click="handleRemoveArtifact(index)">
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

.transparency-form {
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

.transparency-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.transparency-list-title {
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

.transparency-item {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
  padding: 16px;
  background-color: rgb(var(--panel) / 1);
  border-radius: 12px;
  border: 1px solid rgb(var(--border) / 1);
}

.transparency-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.transparency-name {
  display: flex;
  align-items: center;
  gap: 12px;
}

.transparency-name-text {
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.875rem;
  font-weight: 600;
  color: rgb(var(--ink) / 1);
}

.transparency-type-badge {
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

.transparency-url {
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.875rem;
  color: rgb(var(--primary) / 1);
}

.transparency-url-link {
  color: rgb(var(--primary) / 1);
  text-decoration: none;
}

.transparency-url-link:hover {
  text-decoration: underline;
}
</style>