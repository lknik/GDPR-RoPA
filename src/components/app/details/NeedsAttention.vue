<script setup>
import { computed } from 'vue'
import { useAppStore } from '../../../stores/appStore'

const store = useAppStore()

const reviewsDue = computed(() => {
  const now = new Date()
  return store.ropaEntries
    .filter(ropa => {
      if (!ropa.next_review_due_at) return false
      const dueDate = new Date(ropa.next_review_due_at)
      
      const daysUntil = Math.floor((dueDate - now) / (1000 * 60 * 60 * 24))
      return daysUntil <= 30
    })
    .map(ropa => {
      const dueDate = new Date(ropa.next_review_due_at)
      const daysUntil = Math.floor((dueDate - now) / (1000 * 60 * 60 * 24))
      return {
        ...ropa,
        daysUntil,
        isOverdue: daysUntil < 0,
        dueDateFormatted: dueDate.toLocaleDateString()
      }
    })
    .sort((a, b) => a.daysUntil - b.daysUntil)
})

const incompleteActivities = computed(() => {
  return store.ropaEntries
    .filter(ropa => ropa.status === 'draft')
    .map(ropa => {
      const missing = []

      if (!ropa.data_subject_categories?.items?.length) {
        missing.push('data subjects')
      }
      if (!ropa.personal_data_categories?.items?.length) {
        missing.push('data categories')
      }
      if (!ropa.purposes?.items?.length) {
        missing.push('purposes')
      }
      if (!ropa.retention_refs?.length) {
        missing.push('retention period')
      }
      if (!ropa.security_controls_refs?.length) {
        missing.push('security measures')
      }
      if (!ropa.next_review_due_at) {
        missing.push('annual review')
      }

      return {
        ...ropa,
        missing,
        hasMissing: missing.length > 0
      }
    })
    .filter(r => r.hasMissing)
})

const pendingApprovals = computed(() => {
  return store.ropaEntries.filter(ropa => ropa.status === 'in_review')
})

const openTasks = computed(() => {
  return store.reviewTasks.filter(t => t.status === 'open')
})

function openActivity(ropaId) {
  store.select('ropa_id', ropaId)
  store.setActiveArea('ropa')
}

function startReview(ropaId) {
  store.select('ropa_id', ropaId)
  store.setActiveArea('ropa')
}

const totalItems = computed(() => {
  return reviewsDue.value.length +
    incompleteActivities.value.length +
    pendingApprovals.value.length +
    openTasks.value.length
})
</script>

<template>
  <div class="needs-attention">
    <div class="page-header">
      <h1 class="page-title">Needs Attention</h1>
      <p class="page-subtitle">Items requiring your review or action</p>
    </div>

    <div v-if="totalItems === 0" class="all-clear">
      <div class="all-clear-icon">✓</div>
      <h2 class="all-clear-title">All clear!</h2>
      <p class="all-clear-text">No items need your attention right now.</p>
    </div>

    <template v-else>
      <!-- Reviews Due -->
      <section v-if="reviewsDue.length > 0" class="attention-section">
        <div class="section-header">
          <h2 class="section-title">Due for Review</h2>
          <span class="section-count">{{ reviewsDue.length }}</span>
        </div>

        <div class="attention-list">
          <div
            v-for="item in reviewsDue"
            :key="item.ropa_id"
            class="attention-item"
            :class="{ 'attention-item--urgent': item.isOverdue }"
          >
            <div class="item-icon">{{ item.isOverdue ? '⚠️' : '📅' }}</div>
            <div class="item-content">
              <div class="item-title">{{ item.name || 'Untitled Activity' }}</div>
              <div class="item-detail">
                <template v-if="item.isOverdue">
                  <span class="detail-urgent">Overdue by {{ Math.abs(item.daysUntil) }} days</span>
                </template>
                <template v-else>
                  Annual review due {{ item.dueDateFormatted }}
                  <span v-if="item.daysUntil <= 7" class="detail-soon">({{ item.daysUntil }} days)</span>
                </template>
              </div>
            </div>
            <button class="c-btn c-btn-primary c-btn-sm" @click="startReview(item.ropa_id)">
              Start Review
            </button>
          </div>
        </div>
      </section>

      <!-- Incomplete Activities -->
      <section v-if="incompleteActivities.length > 0" class="attention-section">
        <div class="section-header">
          <h2 class="section-title">Incomplete Activities</h2>
          <span class="section-count">{{ incompleteActivities.length }}</span>
        </div>

        <div class="attention-list">
          <div
            v-for="item in incompleteActivities"
            :key="item.ropa_id"
            class="attention-item"
          >
            <div class="item-icon">📋</div>
            <div class="item-content">
              <div class="item-title">{{ item.name || 'Untitled Activity' }}</div>
              <div class="item-detail">
                Missing: {{ item.missing.join(', ') }}
              </div>
            </div>
            <button class="c-btn c-btn-secondary c-btn-sm" @click="openActivity(item.ropa_id)">
              Complete Now
            </button>
          </div>
        </div>
      </section>

      <!-- Pending Approvals -->
      <section v-if="pendingApprovals.length > 0" class="attention-section">
        <div class="section-header">
          <h2 class="section-title">Pending Approvals</h2>
          <span class="section-count">{{ pendingApprovals.length }}</span>
        </div>

        <div class="attention-list">
          <div
            v-for="item in pendingApprovals"
            :key="item.ropa_id"
            class="attention-item"
          >
            <div class="item-icon">✅</div>
            <div class="item-content">
              <div class="item-title">{{ item.name || 'Untitled Activity' }}</div>
              <div class="item-detail">Ready for approval review</div>
            </div>
            <button class="c-btn c-btn-primary c-btn-sm" @click="openActivity(item.ropa_id)">
              Review
            </button>
          </div>
        </div>
      </section>

      <!-- Open Tasks -->
      <section v-if="openTasks.length > 0" class="attention-section">
        <div class="section-header">
          <h2 class="section-title">Open Tasks</h2>
          <span class="section-count">{{ openTasks.length }}</span>
        </div>

        <div class="attention-list">
          <div
            v-for="task in openTasks"
            :key="task.task_id"
            class="attention-item"
          >
            <div class="item-icon">📝</div>
            <div class="item-content">
              <div class="item-title">{{ task.summary || 'Review Task' }}</div>
              <div class="item-detail">
                {{ task.task_type === 'impact_review' ? 'Impact review required' : 'Task' }}
              </div>
            </div>
            <button class="c-btn c-btn-secondary c-btn-sm" @click="store.closeReviewTask(task.task_id)">
              Mark Done
            </button>
          </div>
        </div>
      </section>
    </template>
  </div>
</template>

<style scoped>
.needs-attention {
  padding: 24px;
  max-width: 800px;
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

.all-clear {
  text-align: center;
  padding: 60px 20px;
}

.all-clear-icon {
  width: 64px;
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 16px;
  background: rgb(var(--primary) / 0.1);
  border-radius: 50%;
  font-size: 1.5rem;
  color: rgb(var(--primary) / 1);
}

.all-clear-title {
  font-family: var(--font-serif);
  font-size: 1.25rem;
  font-weight: 500;
  color: rgb(var(--ink) / 1);
  margin: 0 0 8px;
}

.all-clear-text {
  font-size: 0.9375rem;
  color: rgb(var(--muted) / 1);
  margin: 0;
}

.attention-section {
  margin-bottom: 24px;
}

.section-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.section-title {
  font-family: var(--font-serif);
  font-size: 1rem;
  font-weight: 500;
  color: rgb(var(--ink) / 1);
  margin: 0;
}

.section-count {
  padding: 2px 8px;
  background: rgb(var(--panel-2) / 1);
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 600;
  color: rgb(var(--muted) / 1);
}

.attention-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.attention-item {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 16px;
  background: rgb(var(--panel) / 1);
  border: 1px solid rgb(var(--border) / 1);
  border-radius: 12px;
  transition: all 0.16s ease;
}

.attention-item:hover {
  border-color: rgb(var(--primary) / 0.3);
}

.attention-item--urgent {
  border-color: rgb(var(--warn) / 0.5);
  background: rgb(var(--warn) / 0.03);
}

.item-icon {
  font-size: 1.25rem;
  flex-shrink: 0;
}

.item-content {
  flex: 1;
  min-width: 0;
}

.item-title {
  font-size: 0.9375rem;
  font-weight: 500;
  color: rgb(var(--ink) / 1);
  margin-bottom: 2px;
}

.item-detail {
  font-size: 0.8125rem;
  color: rgb(var(--muted) / 1);
}

.detail-urgent {
  color: rgb(var(--warn) / 1);
  font-weight: 500;
}

.detail-soon {
  color: rgb(var(--warn) / 1);
}

.c-btn-sm {
  padding: 6px 14px;
  font-size: 0.8125rem;
  white-space: nowrap;
}
</style>
