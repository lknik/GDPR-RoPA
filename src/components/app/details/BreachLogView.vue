<script setup>
import { computed, ref } from 'vue'
import { useAppStore } from '../../../stores/appStore'

const store = useAppStore()

const newIncident = ref({
  title: '',
  occurred_at: '',
  discovered_at: '',
  severity: 'unknown',
  summary: ''
})

const incidents = computed(() => {
  return [...store.activeBreachIncidents].slice().reverse()
})

function severityClass(sev) {
  if (sev === 'high') return 'c-badge-warn'
  if (sev === 'medium') return ''
  if (sev === 'low') return 'c-badge-ok'
  return ''
}

async function add() {
  if (!newIncident.value.title.trim()) return
  await store.addBreachIncident(newIncident.value)
  newIncident.value = { title: '', occurred_at: '', discovered_at: '', severity: 'unknown', summary: '' }
}

async function remove(id) {
  await store.removeBreachIncident(id)
}

async function createRiskFromIncident(i) {
  await store.addRisk({
    title: i.title ? `Incident: ${i.title}` : 'Incident',
    impact: i.severity === 'high' ? 'high' : 'medium',
    likelihood: 'medium',
    treatment: '',
    link_type: 'incident',
    link_id: i.incident_id
  })
  store.setActiveArea('risks')
}
</script>

<template>
  <div v-if="!store.activeRopaId" class="c-empty">Select a RoPA entry to log incidents.</div>

  <div v-else>
    <div class="c-card">
      <div class="c-card-head">
        <h3 class="c-card-title">Add incident</h3>
        <span class="c-kicker">demo log</span>
      </div>

      <div class="c-field">
        <label class="c-label">Incident title *</label>
        <input v-model="newIncident.title" class="c-input" type="text" placeholder="Eg. Misconfigured bucket exposure" />
      </div>

      <div class="c-grid-2">
        <div class="c-field">
          <label class="c-label">Occurred at</label>
          <input v-model="newIncident.occurred_at" class="c-input" type="date" />
        </div>
        <div class="c-field">
          <label class="c-label">Discovered at</label>
          <input v-model="newIncident.discovered_at" class="c-input" type="date" />
        </div>
      </div>

      <div class="c-grid-2">
        <div class="c-field">
          <label class="c-label">Severity</label>
          <select v-model="newIncident.severity" class="c-select">
            <option value="unknown">Unknown</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>
        <div class="c-field"></div>
      </div>

      <div class="c-field">
        <label class="c-label">Summary</label>
        <textarea v-model="newIncident.summary" class="c-textarea" rows="3" placeholder="What happened? What data might be affected?"></textarea>
      </div>

      <div class="c-row" style="margin-top: 12px">
        <button class="c-btn c-btn-primary" @click="add">Add incident</button>
        <button class="c-btn c-btn-secondary" @click="store.setActiveArea('risks')">Open risk register</button>
      </div>
    </div>

    <div class="c-card">
      <div class="c-card-head">
        <h3 class="c-card-title">Incidents</h3>
        <span class="c-badge">{{ store.activeBreachIncidents.length }}</span>
      </div>

      <div v-if="store.activeBreachIncidents.length === 0" class="c-empty">No incidents yet.</div>
      <table v-else class="c-table">
        <thead>
          <tr>
            <th>Incident</th>
            <th>Severity</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="i in incidents" :key="i.incident_id">
            <td>
              <div style="font-weight: 650">{{ i.title }}</div>
              <div class="c-row" style="margin-top: 6px; gap: 8px">
                <span class="c-badge">occurred: {{ i.occurred_at || 'unknown' }}</span>
                <span class="c-badge">discovered: {{ i.discovered_at || 'unknown' }}</span>
                <span class="c-badge">id: {{ i.incident_id }}</span>
              </div>
              <div v-if="i.summary" class="c-help" style="margin-top: 6px">{{ i.summary }}</div>
            </td>
            <td><span class="c-badge" :class="severityClass(i.severity)">{{ i.severity }}</span></td>
            <td style="text-align: right">
              <div class="c-row" style="justify-content: flex-end">
                <button class="c-btn c-btn-secondary" @click="createRiskFromIncident(i)">Create risk</button>
                <button class="c-btn c-btn-quiet" @click="remove(i.incident_id)">Remove</button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
