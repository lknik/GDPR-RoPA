<script setup>
import { computed, ref } from 'vue'
import { supportedRequirements } from '../../lib/supportedRequirements'
import { REQUIREMENT_CATEGORIES, getCategoriesForRequirement } from '../../lib/requirements/categoryMap'
import { useStore } from '../../stores/store'
import { toDomId } from '../../lib/ui/domId'

const store = useStore()

const query = ref('')
const activeCategory = ref('all')

const categoryOptions = computed(() => [{ id: 'all', label: 'All categories' }, ...REQUIREMENT_CATEGORIES])

const requirements = computed(() => {
  const q = query.value.trim().toLowerCase()

  return supportedRequirements.filter(r => {
    if (activeCategory.value !== 'all') {
      const cats = getCategoriesForRequirement(r)
      if (!cats.includes(activeCategory.value)) return false
    }

    if (!q) return true

    return (
      (r.id || '').toLowerCase().includes(q) ||
      (r.requirement_text || '').toLowerCase().includes(q) ||
      String(r.citation?.article || '').includes(q)
    )
  })
})

const grouped = computed(() => {
  const groups = new Map()
  for (const cat of REQUIREMENT_CATEGORIES) groups.set(cat.id, [])

  for (const req of requirements.value) {
    for (const catId of getCategoriesForRequirement(req)) {
      if (!groups.has(catId)) groups.set(catId, [])
      groups.get(catId).push(req)
    }
  }

  return REQUIREMENT_CATEGORIES.map(cat => ({
    category: cat,
    requirements: groups.get(cat.id) || []
  })).filter(g => g.requirements.length > 0)
})

function statusLabel(status) {
  if (status === 'gap') return 'gap'
  if (status === 'blocked') return 'blocked'
  if (status === 'unblocked') return 'unblocked'
  return 'info'
}

function statusClass(status) {
  if (status === 'gap') return 'warn'
  if (status === 'blocked') return 'blocked'
  if (status === 'unblocked') return 'ok'
  return 'info'
}
</script>

<template>
  <div class="module-content">
    <div class="section">
      <h3 class="section-title">Requirements</h3>
      <p class="section-description">
        Supported GDPR (v0 subset). IDs are linkable.
      </p>
    </div>

    <div class="filters">
      <div class="filter-group">
        <label class="filter-label">Category</label>
        <select v-model="activeCategory" class="filter-select">
          <option v-for="opt in categoryOptions" :key="opt.id" :value="opt.id">
            {{ opt.label }}
          </option>
        </select>
      </div>
      <div class="filter-group">
        <label class="filter-label">Search</label>
        <input v-model="query" class="filter-input" type="text" placeholder="Search by ID, article, text" />
      </div>
    </div>

    <div v-if="activeCategory === 'all'" class="groups">
      <div v-for="g in grouped" :key="g.category.id" class="group">
        <div class="group-head">
          <h4 class="group-title">{{ g.category.label }}</h4>
          <span class="group-count">{{ g.requirements.length }}</span>
        </div>

        <div class="cards">
          <article v-for="req in g.requirements" :key="req.id" :id="toDomId(req.id)" class="card">
            <div class="card-head">
              <div class="card-meta">
                <span class="badge">Art {{ req.citation.article }}{{ req.citation.point ? `(${req.citation.point})` : '' }}</span>
                <a class="req-id" :href="`#${toDomId(req.id)}`">{{ req.id }}</a>
              </div>
              <span class="badge" :class="statusClass(store.requirementStatusById[req.id])">
                {{ statusLabel(store.requirementStatusById[req.id]) }}
              </span>
            </div>
            <p class="card-text">{{ req.requirement_text }}</p>
          </article>
        </div>
      </div>
    </div>

    <div v-else class="cards">
      <article v-for="req in requirements" :key="req.id" :id="toDomId(req.id)" class="card">
        <div class="card-head">
          <div class="card-meta">
            <span class="badge">Art {{ req.citation.article }}{{ req.citation.point ? `(${req.citation.point})` : '' }}</span>
            <a class="req-id" :href="`#${toDomId(req.id)}`">{{ req.id }}</a>
          </div>
          <span class="badge" :class="statusClass(store.requirementStatusById[req.id])">
            {{ statusLabel(store.requirementStatusById[req.id]) }}
          </span>
        </div>
        <p class="card-text">{{ req.requirement_text }}</p>
      </article>
    </div>
  </div>
</template>

<style scoped>
.module-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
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
  display: grid;
  grid-template-columns: 220px 1fr;
  gap: 12px;
  padding: 16px;
  background-color: rgb(var(--panel) / 1);
  border-radius: 16px;
  border: 1px solid rgb(var(--border) / 1);
}

.filter-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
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
  border-radius: 10px;
  border: 1px solid rgb(var(--border) / 1);
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.875rem;
  color: rgb(var(--ink) / 1);
  background-color: rgb(var(--bg) / 1);
}

.filter-input:focus,
.filter-select:focus {
  outline: none;
  border-color: rgb(var(--primary) / 1);
}

.groups {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.group {
  padding: 16px;
  background-color: rgb(var(--panel) / 1);
  border-radius: 16px;
  border: 1px solid rgb(var(--border) / 1);
}

.group-head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  padding-bottom: 12px;
  border-bottom: 1px solid rgb(var(--border) / 1);
}

.group-title {
  font-family: 'Fraunces', serif;
  font-size: 1rem;
  font-weight: 600;
  margin: 0;
}

.group-count {
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.875rem;
  color: rgb(var(--muted) / 1);
}

.cards {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 12px;
}

.card {
  padding: 16px;
  background-color: rgb(var(--bg) / 1);
  border-radius: 14px;
  border: 1px solid rgb(var(--border) / 1);
}

.card-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.card-meta {
  display: flex;
  gap: 10px;
  align-items: center;
  min-width: 0;
}

.req-id {
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.8125rem;
  color: rgb(var(--muted) / 1);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.card-text {
  margin-top: 10px;
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.875rem;
  color: rgb(var(--ink) / 1);
  line-height: 1.6;
}

.badge {
  padding: 4px 10px;
  border-radius: 999px;
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  border: 1px solid rgb(var(--border) / 1);
  background-color: rgb(var(--panel-2) / 1);
  color: rgb(var(--ink) / 1);
}

.badge.ok {
  background-color: rgb(var(--ok) / 1);
  border-color: rgb(var(--ok) / 1);
  color: rgb(var(--primary-ink) / 1);
}

.badge.warn {
  background-color: rgb(var(--warn) / 1);
  border-color: rgb(var(--warn) / 1);
  color: rgb(var(--primary-ink) / 1);
}

.badge.blocked {
  background-color: rgb(var(--blocked) / 1);
  border-color: rgb(var(--blocked) / 1);
  color: rgb(var(--primary-ink) / 1);
}

.badge.info {
  background-color: rgb(var(--panel-2) / 1);
}

@media (max-width: 900px) {
  .filters {
    grid-template-columns: 1fr;
  }
}
</style>
