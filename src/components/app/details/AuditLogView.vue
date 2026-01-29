<script setup>
import { computed, ref } from 'vue'
import { useAppStore } from '../../../stores/appStore'

const store = useAppStore()

const q = ref('')

const filtered = computed(() => {
  const query = q.value.trim().toLowerCase()
  const list = store.auditLog
  if (!query) return list.slice(0, 200)
  return list
    .filter(e =>
      (e.action_type || '').toLowerCase().includes(query) ||
      (e.object_type || '').toLowerCase().includes(query) ||
      (e.object_id || '').toLowerCase().includes(query)
    )
    .slice(0, 200)
})

const selectedEventId = ref(null)

const selected = computed(() => {
  if (!selectedEventId.value) return null
  return store.auditLog.find(e => e.event_id === selectedEventId.value) || null
})
</script>

<template>
  <div class="c-card">
    <div class="c-card-head">
      <h3 class="c-card-title">Audit log</h3>
      <span class="c-kicker">showing up to 200</span>
    </div>

    <div class="c-field">
      <label class="c-label">Filter</label>
      <input class="c-input" v-model="q" type="text" placeholder="Search action, object type, object id" />
    </div>

    <div v-if="filtered.length === 0" class="c-empty">No events.</div>
    <table v-else class="c-table" style="margin-top: 10px">
      <thead>
        <tr>
          <th>When</th>
          <th>Action</th>
          <th>Object</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="e in filtered" :key="e.event_id" style="cursor: pointer" @click="selectedEventId = e.event_id">
          <td><code>{{ e.timestamp }}</code></td>
          <td>{{ e.action_type }}</td>
          <td>{{ e.object_type }}: {{ e.object_id }}</td>
        </tr>
      </tbody>
    </table>
  </div>

  <div class="c-card">
    <div class="c-card-head">
      <h3 class="c-card-title">Event detail</h3>
      <span class="c-kicker">hashes only</span>
    </div>

    <div v-if="!selected" class="c-empty">Select an event to view details.</div>
    <pre v-else style="margin: 0"><code>{{ JSON.stringify(selected, null, 2) }}</code></pre>
  </div>
</template>
