<script setup>
import { computed } from 'vue'
import { useAppStore } from '../../../stores/appStore'

const store = useAppStore()

const openTasks = computed(() => store.reviewTasks.filter(t => t.status === 'open'))

const selectedTask = computed(() => {
  const id = store.ui.selected.review_task_id
  if (!id) return null
  return store.reviewTasks.find(t => t.task_id === id) || null
})

function parseIso(iso) {
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? null : d
}

const dueRopas = computed(() => {
  const now = new Date()
  return store.ropaEntries
    .filter(r => r.status === 'active')
    .filter(r => {
      const d = parseIso(r.next_review_due_at)
      return d ? d.getTime() <= now.getTime() : false
    })
    .sort((a, b) => (a.next_review_due_at || '').localeCompare(b.next_review_due_at || ''))
})

async function closeTask() {
  if (!selectedTask.value) return
  await store.closeReviewTask(selectedTask.value.task_id)
}

function focusRopaFromTask() {
  const t = selectedTask.value
  if (!t) return
  const ropaRef = Array.isArray(t.object_refs) ? t.object_refs.find(r => r.object_type === 'ropa') : null
  if (ropaRef?.object_id) {
    store.setActiveArea('ropa')
    store.select('ropa_id', ropaRef.object_id)
  }
}
</script>

<template>
  <div class="c-grid-2">
    <div class="c-card">
      <div class="c-card-head">
        <h3 class="c-card-title">Open tasks</h3>
        <span class="c-badge">{{ openTasks.length }}</span>
      </div>
      <div v-if="openTasks.length === 0" class="c-empty">No open tasks.</div>
      <table v-else class="c-table">
        <thead>
          <tr>
            <th>Summary</th>
            <th>Type</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="t in openTasks" :key="t.task_id" style="cursor: pointer" @click="store.select('review_task_id', t.task_id)">
            <td>
              <div style="font-weight: 650">{{ t.summary || 'Review task' }}</div>
              <div class="c-kicker" style="margin-top: 2px">{{ t.task_id }}</div>
            </td>
            <td><span class="c-badge">{{ t.task_type }}</span></td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="c-card">
      <div class="c-card-head">
        <h3 class="c-card-title">Review due</h3>
        <span class="c-badge">{{ dueRopas.length }}</span>
      </div>
      <div v-if="dueRopas.length === 0" class="c-empty">No active RoPAs are due.</div>
      <table v-else class="c-table">
        <thead>
          <tr>
            <th>RoPA</th>
            <th>Due</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="r in dueRopas" :key="r.ropa_id" style="cursor: pointer" @click="store.setActiveArea('ropa'); store.select('ropa_id', r.ropa_id)">
            <td>
              <div style="font-weight: 650">{{ r.name || 'Untitled' }}</div>
              <div class="c-kicker" style="margin-top: 2px">{{ r.ropa_id }}</div>
            </td>
            <td><code>{{ r.next_review_due_at }}</code></td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>

  <div class="c-card">
    <div class="c-card-head">
      <h3 class="c-card-title">Selected task</h3>
      <span class="c-kicker">details</span>
    </div>

    <div v-if="!selectedTask" class="c-empty">Select a task to review.</div>
    <div v-else>
      <div class="c-row" style="justify-content: space-between; align-items: flex-start">
        <div>
          <div style="font-weight: 650">{{ selectedTask.summary }}</div>
          <div class="c-kicker" style="margin-top: 4px">{{ selectedTask.task_type }} - {{ selectedTask.task_id }}</div>
        </div>
        <span class="c-badge">{{ selectedTask.status }}</span>
      </div>

      <div class="c-field" style="margin-top: 12px">
        <label class="c-label">Object refs</label>
        <pre style="margin: 0"><code>{{ JSON.stringify(selectedTask.object_refs, null, 2) }}</code></pre>
      </div>

      <div class="c-row" style="margin-top: 12px">
        <button class="c-btn c-btn-secondary" @click="focusRopaFromTask">Open linked RoPA</button>
        <button class="c-btn c-btn-primary" @click="closeTask">Mark complete</button>
      </div>
    </div>
  </div>
</template>
