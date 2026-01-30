<script setup>
import { inject, ref, computed } from 'vue'

const activity = inject('creatorActivity')

const newCategory = ref('')

const commonCategories = [
  { id: 'names', label: 'Names' },
  { id: 'email', label: 'Email addresses' },
  { id: 'phone', label: 'Phone numbers' },
  { id: 'address', label: 'Physical addresses' },
  { id: 'id_numbers', label: 'ID numbers' },
  { id: 'financial', label: 'Financial data' },
  { id: 'employment', label: 'Employment info' },
  { id: 'location', label: 'Location data' }
]

const sensitiveCategories = [
  { id: 'health', label: 'Health data' },
  { id: 'biometric', label: 'Biometric data' },
  { id: 'genetic', label: 'Genetic data' },
  { id: 'racial', label: 'Racial/ethnic origin' },
  { id: 'political', label: 'Political opinions' },
  { id: 'religious', label: 'Religious beliefs' },
  { id: 'sexual', label: 'Sexual orientation' },
  { id: 'union', label: 'Trade union membership' }
]

function toggleCategory(category) {
  const index = activity.dataCategories.indexOf(category)
  if (index >= 0) {
    activity.dataCategories.splice(index, 1)
  } else {
    activity.dataCategories.push(category)
  }
}

function isCategorySelected(category) {
  return activity.dataCategories.includes(category)
}

function addCustomCategory() {
  const value = newCategory.value.trim()
  if (value && !activity.dataCategories.includes(value)) {
    activity.dataCategories.push(value)
    newCategory.value = ''
  }
}

function handleCategoryKeydown(e) {
  if (e.key === 'Enter') {
    e.preventDefault()
    addCustomCategory()
  }
}

function removeCategory(index) {
  activity.dataCategories.splice(index, 1)
}

const hasSensitiveData = computed(() => {
  return sensitiveCategories.some(cat => activity.dataCategories.includes(cat.label))
})

import { watch } from 'vue'
watch(hasSensitiveData, (val) => {
  if (val && activity.sensitiveData.flag === 'unknown') {
    activity.sensitiveData.flag = 'yes'
  }
})
</script>

<template>
  <div class="step-data">
    <div class="step-intro">
      <h2 class="step-title">What personal data is involved?</h2>
      <p class="step-description">
        Select the types of personal data you collect, store, or process in this activity.
      </p>
    </div>

    <div class="form-section">
      <div class="field">
        <label class="field-label">Common data types</label>
        <p class="field-help">Click to select all that apply:</p>

        <div class="category-grid">
          <button
            v-for="cat in commonCategories"
            :key="cat.id"
            class="category-chip"
            :class="{ 'category-chip--selected': isCategorySelected(cat.label) }"
            @click="toggleCategory(cat.label)"
            type="button"
          >
            <span class="category-checkbox">
              <svg v-if="isCategorySelected(cat.label)" width="12" height="12" viewBox="0 0 12 12" fill="none">
                <path d="M2.5 6L5 8.5L9.5 3.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </span>
            {{ cat.label }}
          </button>
        </div>
      </div>
    </div>

    <div class="form-section">
      <div class="field">
        <label class="field-label">Add custom data types</label>

        <div class="custom-categories">
          <span
            v-for="(cat, index) in activity.dataCategories.filter(c => !commonCategories.find(cc => cc.label === c) && !sensitiveCategories.find(sc => sc.label === c))"
            :key="index"
            class="custom-tag"
          >
            {{ cat }}
            <button class="custom-tag-remove" @click="removeCategory(activity.dataCategories.indexOf(cat))" type="button">
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                <path d="M9 3L3 9M3 3L9 9" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
              </svg>
            </button>
          </span>
        </div>

        <div class="custom-input-row">
          <input
            v-model="newCategory"
            type="text"
            class="c-input"
            placeholder="Add custom data type (e.g., Purchase history)"
            @keydown="handleCategoryKeydown"
          />
          <button
            class="c-btn c-btn-secondary"
            @click="addCustomCategory"
            :disabled="!newCategory.trim()"
            type="button"
          >
            Add
          </button>
        </div>
      </div>
    </div>

    <div class="form-section form-section--warning">
      <div class="warning-header">
        <span class="warning-icon">⚠️</span>
        <label class="field-label">Does this include sensitive data?</label>
      </div>
      <p class="field-help">
        Special category data under GDPR Article 9 requires additional safeguards and legal basis.
      </p>

      <div class="sensitive-grid">
        <button
          v-for="cat in sensitiveCategories"
          :key="cat.id"
          class="category-chip category-chip--sensitive"
          :class="{ 'category-chip--selected': isCategorySelected(cat.label) }"
          @click="toggleCategory(cat.label)"
          type="button"
        >
          <span class="category-checkbox">
            <svg v-if="isCategorySelected(cat.label)" width="12" height="12" viewBox="0 0 12 12" fill="none">
              <path d="M2.5 6L5 8.5L9.5 3.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </span>
          {{ cat.label }}
        </button>
      </div>

      <div class="sensitive-status">
        <label class="field-label" style="margin-bottom: 8px;">Special categories status:</label>
        <div class="status-options">
          <label class="radio-label">
            <input
              type="radio"
              v-model="activity.sensitiveData.flag"
              value="no"
            />
            <span>No sensitive data involved</span>
          </label>
          <label class="radio-label">
            <input
              type="radio"
              v-model="activity.sensitiveData.flag"
              value="yes"
            />
            <span>Yes, sensitive data is processed</span>
          </label>
          <label class="radio-label">
            <input
              type="radio"
              v-model="activity.sensitiveData.flag"
              value="unknown"
            />
            <span>I need to check</span>
          </label>
        </div>

        <textarea
          v-if="activity.sensitiveData.flag === 'yes'"
          v-model="activity.sensitiveData.details"
          class="c-textarea"
          rows="2"
          placeholder="Provide details about the sensitive data and safeguards..."
        ></textarea>
      </div>
    </div>

    <div class="form-section">
      <div class="field">
        <label class="field-label">Criminal offense data?</label>
        <p class="field-help">
          Data relating to criminal convictions and offenses has special requirements under Article 10.
        </p>

        <div class="status-options">
          <label class="radio-label">
            <input
              type="radio"
              v-model="activity.criminalData.flag"
              value="no"
            />
            <span>No</span>
          </label>
          <label class="radio-label">
            <input
              type="radio"
              v-model="activity.criminalData.flag"
              value="yes"
            />
            <span>Yes</span>
          </label>
          <label class="radio-label">
            <input
              type="radio"
              v-model="activity.criminalData.flag"
              value="unknown"
            />
            <span>I need to check</span>
          </label>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.step-data {
  max-width: 700px;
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
  margin-bottom: 28px;
}

.form-section--warning {
  padding: 20px;
  background: rgb(var(--warn) / 0.05);
  border: 1px solid rgb(var(--warn) / 0.2);
  border-radius: 14px;
}

.warning-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
}

.warning-icon {
  font-size: 1rem;
}

.field {
  margin-bottom: 16px;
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

.category-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
}

.sensitive-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
  margin-bottom: 16px;
}

.category-chip {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  border: 1px solid rgb(var(--border) / 1);
  border-radius: 10px;
  background: rgb(var(--bg) / 1);
  font-size: 0.8125rem;
  color: rgb(var(--ink) / 1);
  cursor: pointer;
  transition: all 0.16s ease;
  text-align: left;
}

.category-chip:hover {
  border-color: rgb(var(--primary) / 0.5);
  background: rgb(var(--panel) / 1);
}

.category-chip--selected {
  border-color: rgb(var(--primary) / 1);
  background: rgb(var(--primary) / 0.1);
  color: rgb(var(--primary) / 1);
}

.category-chip--sensitive {
  border-color: rgb(var(--warn) / 0.3);
}

.category-chip--sensitive:hover {
  border-color: rgb(var(--warn) / 0.6);
}

.category-chip--sensitive.category-chip--selected {
  border-color: rgb(var(--warn) / 1);
  background: rgb(var(--warn) / 0.15);
  color: rgb(var(--warn) / 1);
}

.category-checkbox {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  border: 1px solid rgb(var(--border) / 1);
  border-radius: 4px;
  background: rgb(var(--bg) / 1);
  flex-shrink: 0;
}

.category-chip--selected .category-checkbox {
  border-color: currentColor;
  background: currentColor;
  color: white;
}

.category-chip--selected .category-checkbox svg {
  color: white;
}

.custom-categories {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 12px;
  min-height: 24px;
}

.custom-tag {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  background: rgb(var(--panel) / 1);
  border: 1px solid rgb(var(--border) / 1);
  border-radius: 999px;
  font-size: 0.8125rem;
  color: rgb(var(--ink) / 1);
}

.custom-tag-remove {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  padding: 0;
  border: none;
  background: transparent;
  color: rgb(var(--muted) / 1);
  cursor: pointer;
  border-radius: 50%;
  transition: all 0.16s ease;
}

.custom-tag-remove:hover {
  background: rgb(var(--panel-2) / 1);
  color: rgb(var(--ink) / 1);
}

.custom-input-row {
  display: flex;
  gap: 8px;
}

.custom-input-row .c-input {
  flex: 1;
}

.sensitive-status {
  padding-top: 16px;
  border-top: 1px dashed rgb(var(--warn) / 0.3);
}

.status-options {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 12px;
}

.radio-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.875rem;
  color: rgb(var(--ink) / 1);
  cursor: pointer;
}

.radio-label input {
  width: 16px;
  height: 16px;
  accent-color: rgb(var(--primary) / 1);
}
</style>
