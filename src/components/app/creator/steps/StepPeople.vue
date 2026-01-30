<script setup>
import { inject, ref } from 'vue'

const activity = inject('creatorActivity')

const newDataSubject = ref('')
const newRecipient = ref({ name: '', type: 'recipient' })

const recipientTypes = [
  { value: 'processor', label: 'Processor' },
  { value: 'joint_controller', label: 'Joint Controller' },
  { value: 'independent_recipient', label: 'Independent Recipient' },
  { value: 'public_authority', label: 'Public Authority' },
  { value: 'recipient', label: 'Other Recipient' }
]

function addDataSubject() {
  const value = newDataSubject.value.trim()
  if (value && !activity.dataSubjects.includes(value)) {
    activity.dataSubjects.push(value)
    newDataSubject.value = ''
  }
}

function removeDataSubject(index) {
  activity.dataSubjects.splice(index, 1)
}

function addRecipient() {
  const name = newRecipient.value.name.trim()
  if (name) {
    activity.recipients.push({
      name,
      type: newRecipient.value.type
    })
    newRecipient.value = { name: '', type: 'recipient' }
  }
}

function removeRecipient(index) {
  activity.recipients.splice(index, 1)
}

function handleDataSubjectKeydown(e) {
  if (e.key === 'Enter') {
    e.preventDefault()
    addDataSubject()
  }
}

function handleRecipientKeydown(e) {
  if (e.key === 'Enter') {
    e.preventDefault()
    addRecipient()
  }
}

const dataSubjectSuggestions = [
  'Customers',
  'Employees',
  'Website visitors',
  'Job applicants',
  'Suppliers',
  'Partners',
  'Contractors'
]

function addSuggestedDataSubject(suggestion) {
  if (!activity.dataSubjects.includes(suggestion)) {
    activity.dataSubjects.push(suggestion)
  }
}
</script>

<template>
  <div class="step-people">
    <div class="step-intro">
      <h2 class="step-title">Who's involved in this processing?</h2>
      <p class="step-description">
        Identify whose data you're processing and who else receives it.
      </p>
    </div>

    <div class="form-section">
      <div class="field">
        <label class="field-label">Whose data are you processing?</label>
        <p class="field-help">
          Data subjects are the individuals whose personal data you collect or process.
        </p>

        <div class="tag-input-container">
          <div class="tag-list" v-if="activity.dataSubjects.length > 0">
            <span
              v-for="(subject, index) in activity.dataSubjects"
              :key="index"
              class="tag"
            >
              {{ subject }}
              <button class="tag-remove" @click="removeDataSubject(index)" type="button">
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                  <path d="M9 3L3 9M3 3L9 9" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
                </svg>
              </button>
            </span>
          </div>

          <div class="tag-input-row">
            <input
              v-model="newDataSubject"
              type="text"
              class="c-input"
              placeholder="Add a category (e.g., Customers, Employees)"
              @keydown="handleDataSubjectKeydown"
            />
            <button
              class="c-btn c-btn-secondary"
              @click="addDataSubject"
              :disabled="!newDataSubject.trim()"
              type="button"
            >
              Add
            </button>
          </div>

          <div class="suggestions">
            <span class="suggestions-label">Common:</span>
            <button
              v-for="suggestion in dataSubjectSuggestions"
              :key="suggestion"
              class="suggestion-chip"
              :class="{ 'suggestion-chip--used': activity.dataSubjects.includes(suggestion) }"
              @click="addSuggestedDataSubject(suggestion)"
              :disabled="activity.dataSubjects.includes(suggestion)"
              type="button"
            >
              {{ suggestion }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <div class="form-section">
      <div class="field">
        <label class="field-label">Who receives this data?</label>
        <p class="field-help">
          List anyone outside your organization who gets access to this personal data -
          processors, partners, authorities, etc.
        </p>

        <div class="recipient-list" v-if="activity.recipients.length > 0">
          <div
            v-for="(recipient, index) in activity.recipients"
            :key="index"
            class="recipient-item"
          >
            <span class="recipient-name">{{ recipient.name }}</span>
            <span class="recipient-type">{{ recipientTypes.find(t => t.value === recipient.type)?.label || recipient.type }}</span>
            <button class="recipient-remove" @click="removeRecipient(index)" type="button">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M10.5 3.5L3.5 10.5M3.5 3.5L10.5 10.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
              </svg>
            </button>
          </div>
        </div>

        <div class="recipient-input">
          <input
            v-model="newRecipient.name"
            type="text"
            class="c-input"
            placeholder="Recipient name (e.g., Cloud provider)"
            @keydown="handleRecipientKeydown"
          />
          <select v-model="newRecipient.type" class="c-select">
            <option v-for="type in recipientTypes" :key="type.value" :value="type.value">
              {{ type.label }}
            </option>
          </select>
          <button
            class="c-btn c-btn-secondary"
            @click="addRecipient"
            :disabled="!newRecipient.name.trim()"
            type="button"
          >
            Add
          </button>
        </div>

        <div class="no-recipients">
          <label class="checkbox-label">
            <input
              type="checkbox"
              :checked="activity.recipients.length === 0"
              disabled
            />
            <span>No external recipients - we keep everything internal</span>
          </label>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.step-people {
  max-width: 640px;
  margin: 0 auto;
}

.step-intro {
  margin-bottom: 32px;
}

.step-title {
  font-family: var(--font-serif);
  font-size: 1.25rem;
  font-weight: 500;
  color: rgb(var(--ink) / 1);
  margin: 0 0 8px;
}

.step-description {
  font-size: 0.9375rem;
  color: rgb(var(--muted) / 1);
  margin: 0;
  line-height: 1.5;
}

.form-section {
  margin-bottom: 32px;
}

.field {
  margin-bottom: 20px;
}

.field:last-child {
  margin-bottom: 0;
}

.field-label {
  display: block;
  font-size: 0.9375rem;
  font-weight: 500;
  color: rgb(var(--ink) / 1);
  margin-bottom: 4px;
}

.field-help {
  font-size: 0.8125rem;
  color: rgb(var(--muted) / 1);
  margin: 0 0 12px;
  line-height: 1.4;
}

.tag-input-container {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.tag-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tag {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  background: rgb(var(--primary) / 0.1);
  border: 1px solid rgb(var(--primary) / 0.2);
  border-radius: 999px;
  font-size: 0.875rem;
  color: rgb(var(--primary) / 1);
}

.tag-remove {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  padding: 0;
  border: none;
  background: transparent;
  color: rgb(var(--primary) / 0.6);
  cursor: pointer;
  border-radius: 50%;
  transition: all 0.16s ease;
}

.tag-remove:hover {
  background: rgb(var(--primary) / 0.2);
  color: rgb(var(--primary) / 1);
}

.tag-input-row {
  display: flex;
  gap: 8px;
}

.tag-input-row .c-input {
  flex: 1;
}

.suggestions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.suggestions-label {
  font-size: 0.8125rem;
  color: rgb(var(--muted) / 1);
}

.suggestion-chip {
  padding: 4px 10px;
  border: 1px solid rgb(var(--border) / 1);
  border-radius: 999px;
  background: transparent;
  font-size: 0.8125rem;
  color: rgb(var(--ink) / 1);
  cursor: pointer;
  transition: all 0.16s ease;
}

.suggestion-chip:hover:not(:disabled) {
  border-color: rgb(var(--primary) / 0.5);
  background: rgb(var(--primary) / 0.05);
}

.suggestion-chip--used {
  opacity: 0.4;
  cursor: default;
}

.recipient-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 12px;
}

.recipient-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  background: rgb(var(--panel) / 1);
  border: 1px solid rgb(var(--border) / 1);
  border-radius: 10px;
}

.recipient-name {
  flex: 1;
  font-size: 0.875rem;
  color: rgb(var(--ink) / 1);
}

.recipient-type {
  font-size: 0.75rem;
  color: rgb(var(--muted) / 1);
  padding: 2px 8px;
  background: rgb(var(--panel-2) / 1);
  border-radius: 4px;
}

.recipient-remove {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  padding: 0;
  border: none;
  background: transparent;
  color: rgb(var(--muted) / 1);
  cursor: pointer;
  border-radius: 6px;
  transition: all 0.16s ease;
}

.recipient-remove:hover {
  background: rgb(var(--panel-2) / 1);
  color: rgb(var(--ink) / 1);
}

.recipient-input {
  display: flex;
  gap: 8px;
}

.recipient-input .c-input {
  flex: 1;
}

.recipient-input .c-select {
  width: 180px;
}

.no-recipients {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px dashed rgb(var(--border) / 1);
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.875rem;
  color: rgb(var(--muted) / 1);
  cursor: pointer;
}

.checkbox-label input {
  width: 16px;
  height: 16px;
}
</style>
