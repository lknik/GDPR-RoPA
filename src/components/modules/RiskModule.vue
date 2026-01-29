<script setup>
import { ref, computed } from 'vue'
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

const risks = ref([...store.risks])

const addRiskModal = ref(false)

const newRisk = ref({
  name: '',
  impact: 'medium',
  likelihood: 'medium',
  treatment: '',
  linkedRequirements: []
})

const requirementOptions = computed(() => {
  return store.requirementLibrary.map(req => ({
    id: req.id,
    label: `Article ${req.citation.article} - ${req.requirement_text.substring(0, 50)}...`
  }))
})

function handleAddRisk() {
  if (!newRisk.value.name) {
    toast.warning('Please enter risk name')
    return
  }

  const risk = {
    id: Date.now(),
    name: newRisk.value.name,
    impact: newRisk.value.impact,
    likelihood: newRisk.value.likelihood,
    treatment: newRisk.value.treatment,
    linkedRequirements: [...newRisk.value.linkedRequirements]
  }

  risks.value.push(risk)
  store.addRisk(risk)

  newRisk.value = {
    name: '',
    impact: 'medium',
    likelihood: 'medium',
    treatment: '',
    linkedRequirements: []
  }

  addRiskModal.value = false
}

function handleRemoveRisk(index) {
  risks.value.splice(index, 1)
  store.removeRisk(index)
}

function handleSave() {
  emit('update')
}
</script>

<template>
  <div class="module-content">
    <div class="section">
      <h3 class="section-title">Risk Assessment</h3>
      <p class="section-description">Document and track privacy risks</p>
    </div>

    <div class="risk-actions">
      <button class="btn btn-primary" @click="addRiskModal = true">
        <span class="btn-icon">+</span>
        Add Risk
      </button>
    </div>

    <div class="risk-list">
      <h4 class="risk-list-title">Risk Items</h4>

      <div v-if="risks.length === 0" class="empty-state">
        <p class="empty-state-text">No risks identified yet</p>
        <p class="empty-state-subtext">Document privacy risks for this processing activity</p>
      </div>

      <div v-for="(risk, index) in risks" :key="risk.id" class="risk-item">
        <div class="risk-info">
          <div class="risk-header">
            <div class="risk-name">
              <span class="risk-name-text">{{ risk.name }}</span>
            </div>
            <div class="risk-indicators">
              <div class="risk-indicator">
                <span class="indicator-label">Impact:</span>
                <span class="indicator-value" :class="risk.impact">
                  {{ risk.impact.charAt(0).toUpperCase() + risk.impact.slice(1) }}
                </span>
              </div>
              <div class="risk-indicator">
                <span class="indicator-label">Likelihood:</span>
                <span class="indicator-value" :class="risk.likelihood">
                  {{ risk.likelihood.charAt(0).toUpperCase() + risk.likelihood.slice(1) }}
                </span>
              </div>
            </div>
          </div>

          <div v-if="risk.treatment" class="risk-treatment">
            <span class="risk-label">Treatment:</span>
            <span class="risk-value">{{ risk.treatment }}</span>
          </div>

          <div v-if="risk.linkedRequirements.length > 0" class="risk-requirements">
            <span class="risk-label">Linked Requirements:</span>
            <div class="risk-requirement-tags">
              <span
                v-for="reqId in risk.linkedRequirements"
                :key="reqId"
                class="risk-requirement-tag"
              >
                {{ getRequirementLabel(reqId) }}
              </span>
            </div>
          </div>
        </div>

        <button class="btn btn-secondary" @click="handleRemoveRisk(index)">
          Remove
        </button>
      </div>
    </div>

    <AddRiskModal
      v-if="addRiskModal"
      :requirement-options="requirementOptions"
      @close="addRiskModal = false"
      @add="handleAddRisk"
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

.risk-actions {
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

.risk-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.risk-list-title {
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

.risk-item {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
  padding: 16px;
  background-color: rgb(var(--panel) / 1);
  border-radius: 12px;
  border: 1px solid rgb(var(--border) / 1);
}

.risk-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.risk-header {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.risk-name {
  display: flex;
  align-items: center;
  gap: 12px;
}

.risk-name-text {
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.875rem;
  font-weight: 600;
  color: rgb(var(--ink) / 1);
}

.risk-indicators {
  display: flex;
  gap: 16px;
}

.risk-indicator {
  display: flex;
  align-items: center;
  gap: 8px;
}

.indicator-label {
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.875rem;
  font-weight: 500;
  color: rgb(var(--muted) / 1);
}

.indicator-value {
  padding: 4px 12px;
  border-radius: 6px;
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.75rem;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.indicator-value.low {
  background-color: rgb(var(--primary) / 1);
  color: rgb(var(--primary-ink) / 1);
}

.indicator-value.medium {
  background-color: rgb(var(--accent) / 1);
  color: rgb(var(--accent-hover) / 1);
}

.indicator-value.high {
  background-color: rgb(var(--warn) / 1);
  color: rgb(var(--warn) / 1);
}

.risk-treatment {
  display: flex;
  align-items: flex-start;
  gap: 8px;
}

.risk-label {
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.875rem;
  font-weight: 500;
  color: rgb(var(--muted) / 1);
  margin-top: 4px;
}

.risk-value {
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.875rem;
  color: rgb(var(--ink) / 1);
  line-height: 1.5;
}

.risk-requirements {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.risk-requirement-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.risk-requirement-tag {
  padding: 4px 12px;
  background-color: rgb(var(--panel-2) / 1);
  border-radius: 6px;
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.75rem;
  color: rgb(var(--ink) / 1);
}
</style>