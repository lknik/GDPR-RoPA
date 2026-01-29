<script setup>
import { ref } from 'vue'

const props = defineProps({
  requirementOptions: {
    type: Array,
    required: true
  }
})

const emit = defineEmits(['close', 'add'])

const newEvidence = ref({
  name: '',
  requirementId: '',
  type: 'document',
  status: 'pending',
  url: ''
})

function handleAdd() {
  emit('add', newEvidence.value)
}

function handleClose() {
  emit('close')
}
</script>

<template>
  <div class="modal-overlay" @click="handleClose">
    <div class="modal" @click.stop>
      <div class="modal-header">
        <h3 class="modal-title">Add Evidence</h3>
        <button class="modal-close" @click="handleClose">✕</button>
      </div>

      <div class="modal-body">
        <div class="form-group">
          <label class="form-label">Evidence Name *</label>
          <input
            v-model="newEvidence.name"
            type="text"
            class="form-input"
            placeholder="Enter evidence name"
          />
        </div>

        <div class="form-group">
          <label class="form-label">Requirement *</label>
          <select v-model="newEvidence.requirementId" class="form-select">
            <option value="">Select requirement</option>
            <option v-for="option in requirementOptions" :key="option.id" :value="option.id">
              {{ option.label }}
            </option>
          </select>
        </div>

        <div class="form-group">
          <label class="form-label">Type</label>
          <select v-model="newEvidence.type" class="form-select">
            <option value="document">Document</option>
            <option value="link">Link</option>
            <option value="screenshot">Screenshot</option>
            <option value="other">Other</option>
          </select>
        </div>

        <div class="form-group">
          <label class="form-label">Status</label>
          <select v-model="newEvidence.status" class="form-select">
            <option value="pending">Pending</option>
            <option value="collected">Collected</option>
            <option value="missing">Missing</option>
          </select>
        </div>

        <div class="form-group">
          <label class="form-label">URL</label>
          <input
            v-model="newEvidence.url"
            type="url"
            class="form-input"
            placeholder="https://example.com/evidence"
          />
        </div>
      </div>

      <div class="modal-footer">
        <button class="btn btn-secondary" @click="handleClose">Cancel</button>
        <button class="btn btn-primary" @click="handleAdd">Add Evidence</button>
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
  max-width: 500px;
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

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 16px;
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
}

.btn-secondary:hover {
  background-color: rgb(var(--panel-2) / 1);
}
</style>