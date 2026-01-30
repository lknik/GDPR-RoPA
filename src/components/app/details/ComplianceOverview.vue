<script setup>
import { computed } from 'vue'
import { useAppStore } from '../../../stores/appStore'

const store = useAppStore()

const stats = computed(() => {
  const active = store.ropaEntries.filter(r => r.status === 'active').length
  const draft = store.ropaEntries.filter(r => r.status === 'draft').length
  const inReview = store.ropaEntries.filter(r => r.status === 'in_review').length

  const now = new Date()
  const reviewsDue = store.ropaEntries.filter(r => {
    if (!r.next_review_due_at) return false
    return new Date(r.next_review_due_at) < now
  }).length

  const incidents = store.breachIncidents.length

  return { active, draft, inReview, reviewsDue, incidents }
})

const coverage = computed(() => {
  const total = store.ropaEntries.length
  if (total === 0) return { percent: 0, complete: 0, total: 0 }

  const complete = store.ropaEntries.filter(r => {
    
    const hasSubjects = r.data_subject_categories?.items?.length > 0
    const hasCategories = r.personal_data_categories?.items?.length > 0
    const hasPurposes = r.purposes?.items?.length > 0
    const hasRetention = r.retention_refs?.length > 0
    const hasSecurity = r.security_controls_refs?.length > 0

    return hasSubjects && hasCategories && hasPurposes && hasRetention && hasSecurity
  }).length

  return {
    percent: Math.round((complete / total) * 100),
    complete,
    total
  }
})

const recentActivity = computed(() => {
  
  return store.auditLog
    .slice(0, 10)
    .map(event => {
      const date = new Date(event.timestamp)
      const today = new Date()
      const yesterday = new Date(today)
      yesterday.setDate(yesterday.getDate() - 1)

      let dateLabel = date.toLocaleDateString()
      if (date.toDateString() === today.toDateString()) {
        dateLabel = 'Today'
      } else if (date.toDateString() === yesterday.toDateString()) {
        dateLabel = 'Yesterday'
      }

      return {
        ...event,
        dateLabel,
        timeFormatted: date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    })
})

const activityByDate = computed(() => {
  const grouped = {}
  for (const event of recentActivity.value) {
    if (!grouped[event.dateLabel]) {
      grouped[event.dateLabel] = []
    }
    grouped[event.dateLabel].push(event)
  }
  return grouped
})

function openActivity(ropaId) {
  store.select('ropa_id', ropaId)
  store.setActiveArea('ropa')
}

function openAttention() {
  store.setActiveArea('attention')
}

function openAuditLog() {
  store.setActiveArea('audit')
}

function formatEventSummary(event) {
  const type = event.object_type
  const action = event.action_type

  if (type === 'ropa' && action === 'create') {
    return 'Created new processing activity'
  }
  if (type === 'ropa' && action === 'update') {
    return event.change_summary || 'Updated processing activity'
  }
  if (type === 'ropa' && action === 'approve') {
    return 'Approved processing activity'
  }

  return event.change_summary || `${action} ${type}`
}
</script>

<template>
  <div class="compliance-overview">
    <div class="page-header">
      <h1 class="page-title">Compliance Overview</h1>
      <p class="page-subtitle">Your GDPR compliance status at a glance</p>
    </div>

    <!-- Stats Row -->
    <div class="stats-row">
      <div class="stat-card">
        <div class="stat-value">{{ stats.active }}</div>
        <div class="stat-label">Active Activities</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">{{ stats.draft }}</div>
        <div class="stat-label">Draft Activities</div>
      </div>
      <div class="stat-card" :class="{ 'stat-card--warn': stats.reviewsDue > 0 }">
        <div class="stat-value">{{ stats.reviewsDue }}</div>
        <div class="stat-label">Reviews Due</div>
      </div>
      <div class="stat-card" :class="{ 'stat-card--alert': stats.incidents > 0 }">
        <div class="stat-value">{{ stats.incidents }}</div>
        <div class="stat-label">Incidents</div>
      </div>
    </div>

    <!-- Coverage Section -->
    <section class="overview-section">
      <div class="section-header">
        <h2 class="section-title">Activity Coverage</h2>
      </div>

      <div class="coverage-card">
        <div class="coverage-bar-container">
          <div class="coverage-bar">
            <div
              class="coverage-fill"
              :style="{ width: coverage.percent + '%' }"
            ></div>
          </div>
          <span class="coverage-percent">{{ coverage.percent }}%</span>
        </div>

        <p class="coverage-text">
          {{ coverage.complete }} of {{ coverage.total }} processing activities are fully documented
          <span v-if="coverage.total === 0">. Create your first activity to get started.</span>
        </p>

        <div v-if="coverage.percent < 100 && coverage.total > 0" class="coverage-action">
          <button class="c-btn c-btn-secondary" @click="openAttention">
            View Incomplete Activities
          </button>
        </div>
      </div>
    </section>

    <!-- Quick Actions -->
    <section class="overview-section">
      <div class="section-header">
        <h2 class="section-title">Quick Actions</h2>
      </div>

      <div class="actions-grid">
        <button class="action-card" @click="store.setActiveArea('ropa')">
          <span class="action-icon">📋</span>
          <span class="action-label">View Activities</span>
        </button>
        <button class="action-card" @click="store.setActiveArea('attention')">
          <span class="action-icon">⚠️</span>
          <span class="action-label">Needs Attention</span>
          <span v-if="stats.reviewsDue > 0" class="action-badge">{{ stats.reviewsDue }}</span>
        </button>
        <button class="action-card" @click="store.setActiveArea('risks')">
          <span class="action-icon">⚡</span>
          <span class="action-label">Risk Register</span>
        </button>
        <button class="action-card" @click="store.setActiveArea('audit')">
          <span class="action-icon">📝</span>
          <span class="action-label">Audit Log</span>
        </button>
      </div>
    </section>

    <!-- Recent Activity -->
    <section class="overview-section">
      <div class="section-header">
        <h2 class="section-title">Recent Activity</h2>
        <button class="c-btn c-btn-quiet c-btn-sm" @click="openAuditLog">
          View full log
        </button>
      </div>

      <div v-if="recentActivity.length === 0" class="empty-activity">
        <p>No recent activity</p>
      </div>

      <div v-else class="activity-timeline">
        <template v-for="(events, dateLabel) in activityByDate" :key="dateLabel">
          <div class="timeline-date">{{ dateLabel }}</div>
          <div
            v-for="event in events"
            :key="event.audit_id"
            class="timeline-event"
          >
            <span class="event-time">{{ event.timeFormatted }}</span>
            <span class="event-summary">{{ formatEventSummary(event) }}</span>
          </div>
        </template>
      </div>
    </section>
  </div>
</template>

<style scoped>
.compliance-overview {
  padding: 24px;
  max-width: 900px;
}

.page-header {
  margin-bottom: 32px;
}

.page-title {
  font-family: var(--font-serif);
  font-size: 1.5rem;
  font-weight: 500;
  color: rgb(var(--ink) / 1);
  margin: 0 0 8px;
}

.page-subtitle {
  font-size: 0.9375rem;
  color: rgb(var(--muted) / 1);
  margin: 0;
}

.stats-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 32px;
}

.stat-card {
  padding: 20px;
  background: rgb(var(--panel) / 1);
  border: 1px solid rgb(var(--border) / 1);
  border-radius: 14px;
  text-align: center;
}

.stat-card--warn {
  border-color: rgb(var(--warn) / 0.5);
  background: rgb(var(--warn) / 0.03);
}

.stat-card--alert {
  border-color: rgb(220 38 38 / 0.5);
  background: rgb(220 38 38 / 0.03);
}

.stat-value {
  font-family: var(--font-serif);
  font-size: 2rem;
  font-weight: 500;
  color: rgb(var(--ink) / 1);
  line-height: 1;
  margin-bottom: 8px;
}

.stat-card--warn .stat-value {
  color: rgb(var(--warn) / 1);
}

.stat-card--alert .stat-value {
  color: rgb(220 38 38 / 1);
}

.stat-label {
  font-size: 0.8125rem;
  color: rgb(var(--muted) / 1);
}

.overview-section {
  margin-bottom: 32px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.section-title {
  font-family: var(--font-serif);
  font-size: 1rem;
  font-weight: 500;
  color: rgb(var(--ink) / 1);
  margin: 0;
}

.coverage-card {
  padding: 20px;
  background: rgb(var(--panel) / 1);
  border: 1px solid rgb(var(--border) / 1);
  border-radius: 14px;
}

.coverage-bar-container {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.coverage-bar {
  flex: 1;
  height: 8px;
  background: rgb(var(--panel-2) / 1);
  border-radius: 4px;
  overflow: hidden;
}

.coverage-fill {
  height: 100%;
  background: rgb(var(--primary) / 1);
  border-radius: 4px;
  transition: width 0.5s ease;
}

.coverage-percent {
  font-size: 0.9375rem;
  font-weight: 600;
  color: rgb(var(--ink) / 1);
  min-width: 48px;
  text-align: right;
}

.coverage-text {
  font-size: 0.875rem;
  color: rgb(var(--muted) / 1);
  margin: 0;
}

.coverage-action {
  margin-top: 16px;
}

.actions-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
}

.action-card {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 20px 16px;
  background: rgb(var(--panel) / 1);
  border: 1px solid rgb(var(--border) / 1);
  border-radius: 14px;
  cursor: pointer;
  transition: all 0.16s ease;
}

.action-card:hover {
  border-color: rgb(var(--primary) / 0.5);
  background: rgb(var(--primary) / 0.02);
}

.action-icon {
  font-size: 1.5rem;
}

.action-label {
  font-size: 0.8125rem;
  font-weight: 500;
  color: rgb(var(--ink) / 1);
}

.action-badge {
  position: absolute;
  top: 12px;
  right: 12px;
  padding: 2px 8px;
  background: rgb(var(--warn) / 1);
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 600;
  color: white;
}

.empty-activity {
  padding: 24px;
  text-align: center;
  color: rgb(var(--muted) / 1);
  background: rgb(var(--panel) / 0.5);
  border-radius: 14px;
}

.activity-timeline {
  padding: 16px 20px;
  background: rgb(var(--panel) / 1);
  border: 1px solid rgb(var(--border) / 1);
  border-radius: 14px;
}

.timeline-date {
  font-size: 0.75rem;
  font-weight: 600;
  color: rgb(var(--muted) / 1);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin-bottom: 8px;
  padding-top: 8px;
}

.timeline-date:first-child {
  padding-top: 0;
}

.timeline-event {
  display: flex;
  align-items: baseline;
  gap: 12px;
  padding: 6px 0;
  font-size: 0.875rem;
}

.event-time {
  font-size: 0.75rem;
  color: rgb(var(--muted) / 1);
  min-width: 50px;
}

.event-summary {
  color: rgb(var(--ink) / 1);
}

.c-btn-sm {
  padding: 6px 12px;
  font-size: 0.8125rem;
}
</style>
