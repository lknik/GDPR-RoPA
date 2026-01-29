<script setup>
import { computed } from 'vue'
import { useStore } from '../../stores/store'
import { getRopaChecksForRole } from '../../lib/ropa/ropaGapEngine'
import { toDomId } from '../../lib/ui/domId'

const store = useStore()

const role = computed(() => store.processingActivity.role)
const checks = computed(() => getRopaChecksForRole(role.value))

const checklist = computed(() => {
  return checks.value.map(c => {
    const res = c.check(store.processingActivity)
    return {
      clause: c.clause,
      requirementId: c.requirementId,
      title: c.title,
      ok: res.ok,
      missingFieldIds: res.missingFields
    }
  })
})

const completedCount = computed(() => checklist.value.filter(i => i.ok).length)
</script>

<template>
  <div class="module-content">
    <div class="section">
      <h3 class="section-title">RoPA Gaps</h3>
      <p class="section-description">
        Article 30 checklist for role: <strong class="role">{{ role }}</strong>
      </p>
    </div>

    <div class="summary">
      <div class="summary-item">
        <span class="summary-label">Complete</span>
        <span class="summary-value">{{ completedCount }} / {{ checklist.length }}</span>
      </div>
      <div class="summary-item">
        <span class="summary-label">Open gaps</span>
        <span class="summary-value">{{ checklist.length - completedCount }}</span>
      </div>
    </div>

    <div class="checklist">
      <div v-for="item in checklist" :key="item.clause" class="check-item" :class="{ ok: item.ok }">
        <div class="check-head">
          <div class="check-title">
            <span class="badge clause">Art {{ item.clause }}</span>
            <a class="req-id" :href="`#${toDomId(item.requirementId)}`">{{ item.requirementId }}</a>
          </div>
          <span class="badge" :class="item.ok ? 'ok' : 'warn'">
            {{ item.ok ? 'complete' : 'gap' }}
          </span>
        </div>

        <div class="check-body">
          <div class="check-name">{{ item.title }}</div>

          <div v-if="!item.ok" class="missing">
            <div class="missing-label">Missing fields</div>
            <div class="missing-list">
              <code v-for="f in item.missingFieldIds" :key="f" class="missing-item">{{ f }}</code>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.module-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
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

.role {
  font-weight: 600;
}

.summary {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.summary-item {
  padding: 14px 16px;
  background-color: rgb(var(--panel) / 1);
  border-radius: 12px;
  border: 1px solid rgb(var(--border) / 1);
  display: flex;
  justify-content: space-between;
  align-items: baseline;
}

.summary-label {
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.8125rem;
  color: rgb(var(--muted) / 1);
}

.summary-value {
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 1rem;
  font-weight: 600;
  color: rgb(var(--ink) / 1);
}

.checklist {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.check-item {
  padding: 16px;
  background-color: rgb(var(--panel) / 1);
  border-radius: 16px;
  border: 1px solid rgb(var(--border) / 1);
}

.check-item.ok {
  border-color: rgb(var(--ok) / 0.35);
}

.check-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.check-title {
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

.badge {
  padding: 4px 10px;
  border-radius: 999px;
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  border: 1px solid rgb(var(--border) / 1);
  background-color: rgb(var(--bg) / 1);
}

.badge.clause {
  background-color: rgb(var(--panel-2) / 1);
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

.check-body {
  margin-top: 10px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.check-name {
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.9375rem;
  color: rgb(var(--ink) / 1);
}

.missing {
  padding: 12px;
  background-color: rgb(var(--bg) / 1);
  border-radius: 12px;
  border: 1px dashed rgb(var(--border) / 1);
}

.missing-label {
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.8125rem;
  color: rgb(var(--muted) / 1);
  margin-bottom: 8px;
}

.missing-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.missing-item {
  padding: 2px 8px;
  border-radius: 999px;
  background-color: rgb(var(--panel-2) / 1);
}

@media (max-width: 640px) {
  .summary {
    grid-template-columns: 1fr;
  }
}
</style>
