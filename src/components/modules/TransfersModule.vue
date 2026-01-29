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
  destinationCountry: '',
  transferMechanism: '',
  legalBasis: '',
  riskLevel: 'low'
})

const transferMechanismOptions = [
  'Adequacy Decision',
  'Standard Contractual Clauses (SCCs)',
  'Binding Corporate Rules (BCRs)',
  'Derogations',
  'Other'
]

const legalBasisOptions = [
  'Consent',
  'Contract',
  'Legal Obligation',
  'Vital Interests',
  'Public Task',
  'Legitimate Interests'
]

const transfers = ref([...store.processingActivity.transfers])

function handleFieldChange(field, value) {
  formData.value[field] = value
  store.setModuleState(props.moduleId, formData.value)
}

function handleAddTransfer() {
  if (!formData.value.destinationCountry || !formData.value.transferMechanism) {
    toast.warning('Please enter destination country and transfer mechanism')
    return
  }

  const transfer = {
    id: Date.now(),
    destinationCountry: formData.value.destinationCountry,
    transferMechanism: formData.value.transferMechanism,
    legalBasis: formData.value.legalBasis,
    riskLevel: formData.value.riskLevel
  }

  transfers.value.push(transfer)
  store.addTransfer(transfer)

  formData.value.destinationCountry = ''
  formData.value.transferMechanism = ''
  formData.value.legalBasis = ''
  formData.value.riskLevel = 'low'
  store.setModuleState(props.moduleId, formData.value)
}

function handleRemoveTransfer(index) {
  transfers.value.splice(index, 1)
  store.removeTransfer(index)
}

function handleSave() {
  emit('update')
}
</script>

<template>
  <div class="module-content">
    <div class="section">
      <h3 class="section-title">Transfers</h3>
      <p class="section-description">Define international data transfers</p>
    </div>

    <div class="transfer-form">
      <div class="form-group">
        <label class="form-label">Destination Country *</label>
        <input
          v-model="formData.destinationCountry"
          type="text"
          class="form-input"
          placeholder="e.g., United States"
          @input="handleFieldChange('destinationCountry', formData.destinationCountry)"
        />
      </div>

      <div class="form-group">
        <label class="form-label">Transfer Mechanism *</label>
        <select
          v-model="formData.transferMechanism"
          class="form-select"
          @change="handleFieldChange('transferMechanism', formData.transferMechanism)"
        >
          <option value="">Select mechanism</option>
          <option v-for="mechanism in transferMechanismOptions" :key="mechanism" :value="mechanism">
            {{ mechanism }}
          </option>
        </select>
      </div>

      <div class="form-group">
        <label class="form-label">Legal Basis</label>
        <select
          v-model="formData.legalBasis"
          class="form-select"
          @change="handleFieldChange('legalBasis', formData.legalBasis)"
        >
          <option value="">Select legal basis</option>
          <option v-for="basis in legalBasisOptions" :key="basis" :value="basis">
            {{ basis }}
          </option>
        </select>
      </div>

      <div class="form-group">
        <label class="form-label">Risk Level</label>
        <div class="checkbox-group">
          <button
            v-for="level in ['low', 'medium', 'high']"
            :key="level"
            class="checkbox-btn"
            :class="{ active: formData.riskLevel === level }"
            @click="handleFieldChange('riskLevel', level)"
          >
            {{ level.charAt(0).toUpperCase() + level.slice(1) }}
          </button>
        </div>
      </div>

      <div class="form-actions">
        <button class="btn btn-primary" @click="handleAddTransfer">
          Add Transfer
        </button>
      </div>
    </div>

    <div class="transfer-list">
      <h4 class="transfer-list-title">Transfers</h4>

      <div v-if="transfers.length === 0" class="empty-state">
        <p class="empty-state-text">No transfers defined yet</p>
      </div>

      <div v-for="(transfer, index) in transfers" :key="transfer.id" class="transfer-item">
        <div class="transfer-info">
          <div class="transfer-country">
            <span class="transfer-label">Destination:</span>
            <span class="transfer-value">{{ transfer.destinationCountry }}</span>
          </div>
          <div class="transfer-mechanism">
            <span class="transfer-label">Mechanism:</span>
            <span class="transfer-value">{{ transfer.transferMechanism }}</span>
          </div>
          <div v-if="transfer.legalBasis" class="transfer-legal-basis">
            <span class="transfer-label">Legal Basis:</span>
            <span class="transfer-value">{{ transfer.legalBasis }}</span>
          </div>
          <div class="transfer-risk">
            <span class="transfer-label">Risk Level:</span>
            <span class="transfer-risk-badge" :class="transfer.riskLevel">
              {{ transfer.riskLevel.charAt(0).toUpperCase() + transfer.riskLevel.slice(1) }}
            </span>
          </div>
        </div>
        <button class="btn btn-secondary" @click="handleRemoveTransfer(index)">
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

.transfer-form {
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

.transfer-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.transfer-list-title {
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

.transfer-item {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
  padding: 16px;
  background-color: rgb(var(--panel) / 1);
  border-radius: 12px;
  border: 1px solid rgb(var(--border) / 1);
}

.transfer-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.transfer-country,
.transfer-mechanism,
.transfer-legal-basis,
.transfer-risk {
  display: flex;
  align-items: center;
  gap: 8px;
}

.transfer-label {
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.875rem;
  font-weight: 500;
  color: rgb(var(--muted) / 1);
}

.transfer-value {
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.875rem;
  color: rgb(var(--ink) / 1);
}

.transfer-risk-badge {
  padding: 4px 12px;
  border-radius: 6px;
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.75rem;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.transfer-risk-badge.low {
  background-color: rgb(var(--primary) / 1);
  color: rgb(var(--primary-ink) / 1);
}

.transfer-risk-badge.medium {
  background-color: rgb(var(--accent) / 1);
  color: rgb(var(--accent-hover) / 1);
}

.transfer-risk-badge.high {
  background-color: rgb(var(--accent) / 1);
  color: rgb(var(--accent-hover) / 1);
}
</style>