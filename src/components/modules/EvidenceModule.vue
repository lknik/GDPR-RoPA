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

const evidenceItems = ref([...store.evidenceItems])

const addEvidenceModal = ref(false)

const newEvidence = ref({
  name: '',
  requirementId: '',
  type: 'document',
  status: 'pending',
  url: ''
})

const requirementOptions = computed(() => {
  return store.requirementLibrary.map(req => ({
    id: req.id,
    label: `Article ${req.citation.article} - ${req.requirement_text.substring(0, 50)}...`
  }))
})

function handleAddEvidence() {
  if (!newEvidence.value.name || !newEvidence.value.requirementId) {
    toast.warning('Please enter evidence name and select a requirement')
    return
  }

  const evidence = {
    id: Date.now(),
    name: newEvidence.value.name,
    requirementId: newEvidence.value.requirementId,
    type: newEvidence.value.type,
    status: newEvidence.value.status,
    url: newEvidence.value.url
  }

  evidenceItems.value.push(evidence)
  store.addEvidenceItem(evidence)

  newEvidence.value = {
    name: '',
    requirementId: '',
    type: 'document',
    status: 'pending',
    url: ''
  }

  addEvidenceModal.value = false
}

function handleRemoveEvidence(index) {
  evidenceItems.value.splice(index, 1)
  store.removeEvidenceItem(index)
}

function handleSave() {
  emit('update')
}
</script>

<template>
  <div class="module-content">
    <div class="section">
      <h3 class="section-title">Evidence</h3>
      <p class="section-description">Track evidence for GDPR requirements</p>
    </div>

    <div class="evidence-actions">
      <button class="btn btn-primary" @click="addEvidenceModal = true">
        <span class="btn-icon">+</span>
        Add Evidence
      </button>
    </div>

    <div class="evidence-list">
      <h4 class="evidence-list-title">Evidence Items</h4>

      <div v-if="evidenceItems.length === 0" class="empty-state">
        <p class="empty-state-text">No evidence items yet</p>
        <p class="empty-state-subtext">Add evidence to track compliance</p>
      </div>

      <div v-for="(evidence, index) in evidenceItems" :key="evidence.id" class="evidence-item">
        <div class="evidence-info">
          <div class="evidence-header">
            <div class="evidence-name">
              <span class="evidence-name-text">{{ evidence.name }}</span>
              <span class="evidence-type-badge">{{ evidence.type }}</span>
            </div>
            <span class="evidence-status" :class="evidence.status">
              {{ evidence.status }}
            </span>
          </div>

          <div class="evidence-requirement">
            <span class="evidence-label">Requirement:</span>
            <span class="evidence-value">{{ getRequirementLabel(evidence.requirementId) }}</span>
          </div>

          <div v-if="evidence.url" class="evidence-url">
            <a :href="evidence.url" target="_blank" class="evidence-url-link">
              {{ evidence.url }}
            </a>
          </div>
        </div>

        <button class="btn btn-secondary" @click="handleRemoveEvidence(index)">
          Remove
        </button>
      </div>
    </div>

    <AddEvidenceModal
      v-if="addEvidenceModal"
      :requirement-options="requirementOptions"
      @close="addEvidenceModal = false"
      @add="handleAddEvidence"
    />
  </div>
</template>

<script>
export default {
  methods: {
    getRequirementLabel(requirementId) {
      const requirement = this.requirementOptions.find(opt => opt.id === requirementId)
      return requirement ? requirement.label : requirementId
    }
  }
}
</script>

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

.evidence-actions {
  padding: 16px;
  background-color: rgb(var(--panel) / 1);
  border-radius: 12px;
  border: 1px solid rgb(var(--border) / 1);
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

.btn-icon {
  font-size: 1rem;
}

.evidence-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.evidence-list-title {
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 1rem;
  font-weight: 600;
  color: rgb(var(--ink) / 1);
  margin: 0;
}

.empty-state {
  padding: 48px;
  text-align: center;
  background-color: rgb(var(--panel) / 1);
  border-radius: 12px;
  border: 1px dashed rgb(var(--border) / 1);
}

.empty-state-text {
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.875rem;
  color: rgb(var(--muted) / 1);
  margin: 0 0 8px 0;
}

.empty-state-subtext {
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.8125rem;
  color: rgb(var(--muted) / 1);
  margin: 0;
}

.evidence-item {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
  padding: 16px;
  background-color: rgb(var(--panel) / 1);
  border-radius: 12px;
  border: 1px solid rgb(var(--border) / 1);
}

.evidence-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.evidence-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.evidence-name {
  display: flex;
  align-items: center;
  gap: 8px;
}

.evidence-name-text {
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.875rem;
  font-weight: 600;
  color: rgb(var(--ink) / 1);
}

.evidence-type-badge {
  padding: 4px 10px;
  background-color: rgb(var(--panel-2) / 1);
  border-radius: 6px;
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.75rem;
  font-weight: 500;
  color: rgb(var(--ink) / 1);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.evidence-status {
  padding: 4px 12px;
  border-radius: 6px;
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.75rem;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.evidence-status.collected {
  background-color: rgb(var(--primary) / 1);
  color: rgb(var(--primary-ink) / 1);
}

.evidence-status.pending {
  background-color: rgb(var(--accent) / 1);
  color: rgb(var(--accent-hover) / 1);
}

.evidence-status.missing {
  background-color: rgb(var(--warn) / 1);
  color: rgb(var(--warn) / 1);
}

.evidence-requirement {
  display: flex;
  align-items: center;
  gap: 8px;
}

.evidence-label {
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.875rem;
  font-weight: 500;
  color: rgb(var(--muted) / 1);
}

.evidence-value {
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.875rem;
  color: rgb(var(--ink) / 1);
}

.evidence-url {
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.875rem;
  color: rgb(var(--primary) / 1);
}

.evidence-url-link {
  color: rgb(var(--primary) / 1);
  text-decoration: none;
}

.evidence-url-link:hover {
  text-decoration: underline;
}
</style>