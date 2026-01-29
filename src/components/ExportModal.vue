<script setup>
import { ref } from 'vue'
import { useStore } from '../../stores/store'

const props = defineEmits(['close'])

const store = useStore()

const exportData = ref(null)
const loading = ref(false)
const error = ref(null)

function generateExportData() {
  return {
    exportMetadata: {
      exportType: 'GDPR Review Bundle',
      version: '1.0',
      exportedAt: new Date().toISOString(),
      exporter: 'Copperleaf Audit Desk'
    },
    processingActivity: {
      name: store.processingActivity.name,
      role: store.processingActivity.role,
      purpose: store.processingActivity.purpose,
      dataCategories: store.processingActivity.dataCategories,
      specialCategories: store.processingActivity.specialCategories,
      scaleIndicators: store.processingActivity.scaleIndicators,
      dataFlows: store.processingActivity.dataFlows,
      recipients: store.processingActivity.recipients,
      transfers: store.processingActivity.transfers,
      securityMeasures: store.processingActivity.securityMeasures,
      transparencyArtifacts: store.processingActivity.transparencyArtifacts
    },
    requirementLibrary: {
      loaded: store.libraryLoaded,
      totalRequirements: store.totalRequirements,
      loadedAt: store.requirementLibrary.length > 0 ? new Date().toISOString() : null
    },
    alignmentResults: {
      applicable: store.alignmentResults.applicable.length,
      nonApplicable: store.alignmentResults.nonApplicable.length,
      blocked: store.alignmentResults.blocked.length,
      gaps: store.alignmentResults.gaps.length
    },
    evidenceItems: store.evidenceItems,
    risks: store.risks
  }
}

function handleExport() {
  loading.value = true
  error.value = null

  try {
    exportData.value = generateExportData()

    const blob = new Blob([JSON.stringify(exportData.value, null, 2)], {
      type: 'application/json'
    })

    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `gdpr-review-bundle-${new Date().toISOString().split('T')[0]}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)

  } catch (err) {
    error.value = err.message || 'Failed to export bundle'
    console.error('Error exporting bundle:', err)
  } finally {
    loading.value = false
  }
}

function handleClose() {
  props.close()
}

function handleReset() {
  if (confirm('Are you sure you want to reset all data?')) {
    store.resetAll()
    exportData.value = null
  }
}
</script>

<template>
  <div class="modal-overlay" @click="handleClose">
    <div class="modal" @click.stop>
      <div class="modal-header">
        <h3 class="modal-title">Export Bundle</h3>
        <button class="modal-close" @click="handleClose">✕</button>
      </div>

      <div class="modal-body">
        <div v-if="!exportData" class="export-preview">
          <p class="export-description">
            Export your complete GDPR review bundle including processing activity data, requirements, evidence, and risk assessments.
          </p>

          <div class="export-summary">
            <div class="summary-item">
              <span class="summary-label">Processing Activity:</span>
              <span class="summary-value">{{ store.processingActivity.name || 'Not set' }}</span>
            </div>
            <div class="summary-item">
              <span class="summary-label">Requirements:</span>
              <span class="summary-value">{{ store.totalRequirements }}</span>
            </div>
            <div class="summary-item">
              <span class="summary-label">Evidence Items:</span>
              <span class="summary-value">{{ store.evidenceItems.length }}</span>
            </div>
            <div class="summary-item">
              <span class="summary-label">Risks:</span>
              <span class="summary-value">{{ store.risks.length }}</span>
            </div>
          </div>

          <div v-if="error" class="error-message">
            <span class="error-icon">⚠️</span>
            <span class="error-text">{{ error }}</span>
          </div>
        </div>

        <div v-else class="export-details">
          <div class="info-card">
            <div class="info-row">
              <span class="info-label">Export Type:</span>
              <span class="info-value">GDPR Review Bundle</span>
            </div>
            <div class="info-row">
              <span class="info-label">Version:</span>
              <span class="info-value">1.0</span>
            </div>
            <div class="info-row">
              <span class="info-label">Exported At:</span>
              <span class="info-value">{{ new Date().toLocaleString() }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Processing Activity:</span>
              <span class="info-value">{{ exportData.processingActivity.name || 'Not set' }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Requirements:</span>
              <span class="info-value">{{ exportData.requirementLibrary.totalRequirements }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Evidence Items:</span>
              <span class="info-value">{{ exportData.evidenceItems.length }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Risks:</span>
              <span class="info-value">{{ exportData.risks.length }}</span>
            </div>
          </div>

          <div class="export-actions">
            <button class="btn btn-secondary" @click="handleReset">
              <span class="btn-icon">🔄</span>
              Reset All Data
            </button>
          </div>
        </div>
      </div>

      <div v-if="exportData" class="modal-footer">
        <button class="btn btn-secondary" @click="handleClose">Close</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal {
  background-color: rgb(var(--panel) / 1);
  border-radius: 20px;
  border: 1px solid rgb(var(--border) / 1);
  max-width: 600px;
  width: 90%;
  max-height: 90vh;
  overflow-y: auto;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid rgb(var(--border) / 1);
}

.modal-title {
  font-family: 'Fraunces', serif;
  font-size: 1.25rem;
  font-weight: 600;
  color: rgb(var(--ink) / 1);
  margin: 0;
}

.modal-close {
  background: none;
  border: none;
  font-size: 1.5rem;
  color: rgb(var(--muted) / 1);
  cursor: pointer;
  padding: 4px 8px;
}

.modal-close:hover {
  color: rgb(var(--ink) / 1);
}

.modal-body {
  padding: 24px;
}

.export-description {
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.875rem;
  color: rgb(var(--muted) / 1);
  margin: 0 0 20px 0;
  line-height: 1.5;
}

.export-summary {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 20px;
  background-color: rgb(var(--panel-2) / 1);
  border-radius: 12px;
  border: 1px solid rgb(var(--border) / 1);
}

.summary-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid rgb(var(--border) / 1);
}

.summary-item:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.summary-label {
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.875rem;
  font-weight: 500;
  color: rgb(var(--muted) / 1);
}

.summary-value {
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.875rem;
  font-weight: 600;
  color: rgb(var(--ink) / 1);
}

.error-message {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  background-color: rgb(var(--warn) / 1);
  border-radius: 12px;
  border: 1px solid rgb(var(--warn) / 1);
  margin-top: 16px;
}

.error-icon {
  font-size: 1.25rem;
}

.error-text {
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.875rem;
  color: rgb(var(--warn) / 1);
}

.export-details {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.info-card {
  padding: 20px;
  background-color: rgb(var(--panel-2) / 1);
  border-radius: 12px;
  border: 1px solid rgb(var(--border) / 1);
}

.info-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid rgb(var(--border) / 1);
}

.info-row:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.info-label {
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.875rem;
  font-weight: 500;
  color: rgb(var(--muted) / 1);
}

.info-value {
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.875rem;
  font-weight: 600;
  color: rgb(var(--ink) / 1);
}

.export-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 20px 24px;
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

.btn-secondary {
  background-color: transparent;
  border: 1px solid rgb(var(--border) / 1);
  color: rgb(var(--ink) / 1);
}

.btn-secondary:hover {
  background-color: rgb(var(--panel-2) / 1);
}

.btn-icon {
  font-size: 1rem;
}
</style>