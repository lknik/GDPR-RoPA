<script setup>
import { ref, computed } from 'vue'
import { useStore } from '../../stores/store'

const props = defineProps({
  moduleId: {
    type: String,
    required: true
  }
})

const emit = defineEmits(['update'])

const store = useStore()

const activeCategory = ref('all')
const searchQuery = ref('')

const categoryOptions = [
  { id: 'all', label: 'All Categories' },
  { id: 'lawful_basis', label: 'Lawful Basis' },
  { id: 'purpose_limitation', label: 'Purpose Limitation' },
  { id: 'data_minimization', label: 'Data Minimization' },
  { id: 'accuracy', label: 'Accuracy' },
  { id: 'storage_limitation', label: 'Storage Limitation' },
  { id: 'integrity_confidentiality', label: 'Integrity & Confidentiality' },
  { id: 'accountability', label: 'Accountability' },
  { id: 'transparency', label: 'Transparency' },
  { id: 'data_subject_rights', label: 'Data Subject Rights' },
  { id: 'special_categories', label: 'Special Categories' },
  { id: 'criminal_data', label: 'Criminal Data' },
  { id: 'processing_by_processors', label: 'Processing by Processors' },
  { id: 'transfers', label: 'Transfers' },
  { id: 'breach_notification', label: 'Breach Notification' },
  { id: 'dpia', label: 'DPIA' },
  { id: 'ropa', label: 'Records of Processing Activities' },
  { id: 'dpo', label: 'Data Protection Officers' },
  { id: 'supervisory_authority', label: 'Co-operation with Supervisory Authorities' }
]

const requirements = computed(() => {
  let filtered = store.requirementLibrary

  if (activeCategory.value !== 'all') {
    filtered = filtered.filter(req => getCategoryForRequirement(req) === activeCategory.value)
  }

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(req =>
      req.requirement_text.toLowerCase().includes(query) ||
      req.id.toLowerCase().includes(query)
    )
  }

  return filtered
})

function getCategoryForRequirement(requirement) {
  const article = requirement.citation.article

  if ([5, 6, 7].includes(article)) return 'lawful_basis'
  if (article === 5) return 'purpose_limitation'
  if (article === 5) return 'data_minimization'
  if (article === 5) return 'accuracy'
  if (article === 5) return 'storage_limitation'
  if (article === 5) return 'integrity_confidentiality'
  if (article === 5) return 'accountability'
  if ([12, 13, 14].includes(article)) return 'transparency'
  if ([15, 16, 17, 18, 19, 20, 21, 22].includes(article)) return 'data_subject_rights'
  if (article === 9) return 'special_categories'
  if (article === 10) return 'criminal_data'
  if ([28, 29].includes(article)) return 'processing_by_processors'
  if ([44, 45, 46, 47, 48, 49].includes(article)) return 'transfers'
  if ([33, 34].includes(article)) return 'breach_notification'
  if (article === 35) return 'dpia'
  if (article === 30) return 'ropa'
  if ([37, 38].includes(article)) return 'dpo'
  if ([39, 40, 41, 42, 43].includes(article)) return 'supervisory_authority'
  if (article === 24) return 'accountability'
  if (article === 25) return 'accountability'
  if (article === 32) return 'integrity_confidentiality'

  return 'accountability'
}

function getStatus(requirement) {
  
  return 'unknown'
}

function getEvidenceStatus(requirement) {
  
  return 'pending'
}
</script>

<template>
  <div class="module-content">
    <div class="section">
      <h3 class="section-title">Requirements</h3>
      <p class="section-description">Review GDPR requirements and their applicability</p>
    </div>

    <div class="filters">
      <div class="filter-group">
        <label class="filter-label">Category</label>
        <select v-model="activeCategory" class="filter-select">
          <option v-for="option in categoryOptions" :key="option.id" :value="option.id">
            {{ option.label }}
          </option>
        </select>
      </div>

      <div class="filter-group">
        <label class="filter-label">Search</label>
        <input
          v-model="searchQuery"
          type="text"
          class="filter-input"
          placeholder="Search requirements..."
        />
      </div>
    </div>

    <div class="requirements-list">
      <div v-if="requirements.length === 0" class="empty-state">
        <p class="empty-state-text">No requirements found</p>
      </div>

      <div v-for="requirement in requirements" :key="requirement.id" class="requirement-card">
        <div class="requirement-header">
          <div class="requirement-article">
            <span class="article-badge">Article {{ requirement.citation.article }}</span>
            <span v-if="requirement.citation.paragraph" class="paragraph-badge">
              {{ requirement.citation.paragraph }}
            </span>
          </div>
          <span class="requirement-status" :class="getStatus(requirement)">
            {{ getStatus(requirement) }}
          </span>
        </div>

        <div class="requirement-body">
          <p class="requirement-text">{{ requirement.requirement_text }}</p>
        </div>

        <div class="requirement-footer">
          <div class="evidence-section">
            <span class="evidence-label">Evidence:</span>
            <span class="evidence-status" :class="getEvidenceStatus(requirement)">
              {{ getEvidenceStatus(requirement) }}
            </span>
          </div>
          <button class="btn btn-secondary btn-sm">
            View Details
          </button>
        </div>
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

.filters {
  display: flex;
  gap: 16px;
  padding: 16px;
  background-color: rgb(var(--panel) / 1);
  border-radius: 12px;
  border: 1px solid rgb(var(--border) / 1);
}

.filter-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
  flex: 1;
}

.filter-label {
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.875rem;
  font-weight: 500;
  color: rgb(var(--ink) / 1);
}

.filter-input,
.filter-select {
  padding: 10px 14px;
  border-radius: 8px;
  border: 1px solid rgb(var(--border) / 1);
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.875rem;
  color: rgb(var(--ink) / 1);
  background-color: rgb(var(--bg) / 1);
  transition: border-color 0.2s ease;
}

.filter-input:focus,
.filter-select:focus {
  outline: none;
  border-color: rgb(var(--primary) / 1);
}

.requirements-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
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
  margin: 0;
}

.requirement-card {
  padding: 20px;
  background-color: rgb(var(--panel) / 1);
  border-radius: 16px;
  border: 1px solid rgb(var(--border) / 1);
}

.requirement-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.requirement-article {
  display: flex;
  gap: 8px;
  align-items: center;
}

.article-badge,
.paragraph-badge {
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

.requirement-status {
  padding: 4px 12px;
  border-radius: 6px;
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.75rem;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.requirement-status.applicable {
  background-color: rgb(var(--primary) / 1);
  color: rgb(var(--primary-ink) / 1);
}

.requirement-status.non-applicable {
  background-color: rgb(var(--blocked) / 1);
  color: rgb(var(--blocked) / 1);
}

.requirement-status.blocked {
  background-color: rgb(var(--warn) / 1);
  color: rgb(var(--warn) / 1);
}

.requirement-status.unknown {
  background-color: rgb(var(--muted) / 1);
  color: rgb(var(--muted) / 1);
}

.requirement-body {
  margin-bottom: 12px;
}

.requirement-text {
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.875rem;
  color: rgb(var(--ink) / 1);
  line-height: 1.6;
}

.requirement-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  padding-top: 12px;
  border-top: 1px solid rgb(var(--border) / 1);
}

.evidence-section {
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

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 8px 16px;
  border-radius: 8px;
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

.btn-sm {
  padding: 6px 12px;
  font-size: 0.8125rem;
}
</style>