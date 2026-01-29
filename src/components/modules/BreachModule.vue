<script setup>
import { computed, ref } from 'vue'
import { useStore } from '../../stores/store'

const store = useStore()

const newIncident = ref({
  title: '',
  occurredAt: '',
  discoveredAt: '',
  severity: 'unknown',
  summary: ''
})

const incidents = computed(() => {
  return [...store.activeBreachIncidents].slice().reverse()
})

function addIncident() {
  if (!newIncident.value.title.trim()) return
  store.addBreachIncident(newIncident.value)
  newIncident.value = { title: '', occurredAt: '', discoveredAt: '', severity: 'unknown', summary: '' }
}

function removeIncident(id) {
  store.removeBreachIncident(id)
}

function createRiskFromIncident(incident) {
  store.addRisk({
    title: incident.title ? `Incident: ${incident.title}` : 'Incident',
    impact: incident.severity === 'high' ? 'high' : 'medium',
    likelihood: 'medium',
    treatment: '',
    linkType: 'incident',
    linkId: incident.id
  })
}

function severityClass(sev) {
  if (sev === 'high') return 'high'
  if (sev === 'medium') return 'medium'
  if (sev === 'low') return 'low'
  return 'unknown'
}
</script>

<template>
  <div class="module-content">
    <div class="section">
      <h3 class="section-title">Breach handling</h3>
      <p class="section-description">
        Track incidents and create risks linked to them. This is a demo log, not a notification workflow.
      </p>
    </div>

    <div class="form">
      <div class="row">
        <div class="field">
          <label class="label">Incident title *</label>
          <input v-model="newIncident.title" class="input" type="text" placeholder="Eg. Misconfigured bucket exposure" />
        </div>
      </div>

      <div class="row cols">
        <div class="field">
          <label class="label">Occurred at</label>
          <input v-model="newIncident.occurredAt" class="input" type="date" />
        </div>
        <div class="field">
          <label class="label">Discovered at</label>
          <input v-model="newIncident.discoveredAt" class="input" type="date" />
        </div>
      </div>

      <div class="row cols">
        <div class="field">
          <label class="label">Severity</label>
          <select v-model="newIncident.severity" class="select">
            <option value="unknown">Unknown</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>
        <div class="field"></div>
      </div>

      <div class="row">
        <div class="field">
          <label class="label">Summary</label>
          <textarea
            v-model="newIncident.summary"
            class="textarea"
            rows="3"
            placeholder="What happened? What data might be affected?"
          ></textarea>
        </div>
      </div>

      <div class="actions">
        <button class="btn btn-primary" @click="addIncident">Add incident</button>
      </div>
    </div>

    <div class="list">
      <div class="list-head">
        <h4 class="list-title">Incidents</h4>
        <span class="list-count">{{ store.activeBreachIncidents.length }}</span>
      </div>

      <div v-if="store.activeBreachIncidents.length === 0" class="empty">
        <p class="empty-text">No incidents yet</p>
        <p class="empty-subtext">Add an incident, then create a linked risk in one click.</p>
      </div>

      <div v-else class="items">
        <div v-for="i in incidents" :key="i.id" class="item">
          <div class="item-main">
            <div class="item-title">{{ i.title }}</div>
            <div class="item-meta">
              <span class="pill" :class="severityClass(i.severity)">severity: {{ i.severity }}</span>
              <span class="pill">occurred: {{ i.occurredAt || 'unknown' }}</span>
              <span class="pill">discovered: {{ i.discoveredAt || 'unknown' }}</span>
              <span class="pill">id: {{ i.id }}</span>
            </div>
            <div v-if="i.summary" class="item-summary">{{ i.summary }}</div>
          </div>

          <div class="item-actions">
            <button class="btn btn-primary" @click="createRiskFromIncident(i)">Create risk</button>
            <button class="btn btn-secondary" @click="removeIncident(i.id)">Remove</button>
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

.form {
  padding: 16px;
  background-color: rgb(var(--panel) / 1);
  border-radius: 16px;
  border: 1px solid rgb(var(--border) / 1);
}

.row {
  display: flex;
  gap: 12px;
  margin-bottom: 12px;
}

.row.cols {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.field {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.label {
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.875rem;
  font-weight: 500;
  color: rgb(var(--ink) / 1);
}

.input,
.select,
.textarea {
  padding: 10px 14px;
  border-radius: 10px;
  border: 1px solid rgb(var(--border) / 1);
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.875rem;
  color: rgb(var(--ink) / 1);
  background-color: rgb(var(--bg) / 1);
}

.input:focus,
.select:focus,
.textarea:focus {
  outline: none;
  border-color: rgb(var(--primary) / 1);
}

.textarea {
  resize: vertical;
}

.actions {
  padding-top: 4px;
  display: flex;
  justify-content: flex-end;
}

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 10px 18px;
  border-radius: 12px;
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  border: none;
}

.btn-primary {
  background-color: rgb(var(--primary) / 1);
  color: rgb(var(--primary-ink) / 1);
}

.btn-primary:hover {
  background-color: rgb(var(--primary-hover) / 1);
}

.btn-secondary {
  background-color: transparent;
  border: 1px solid rgb(var(--border) / 1);
  color: rgb(var(--ink) / 1);
}

.btn-secondary:hover {
  background-color: rgb(var(--panel-2) / 1);
}

.list {
  padding: 16px;
  background-color: rgb(var(--panel) / 1);
  border-radius: 16px;
  border: 1px solid rgb(var(--border) / 1);
}

.list-head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  padding-bottom: 12px;
  border-bottom: 1px solid rgb(var(--border) / 1);
}

.list-title {
  font-family: 'Fraunces', serif;
  font-size: 1rem;
  margin: 0;
}

.list-count {
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.875rem;
  color: rgb(var(--muted) / 1);
}

.empty {
  padding: 24px 8px;
  text-align: center;
}

.empty-text {
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.875rem;
  color: rgb(var(--muted) / 1);
  margin: 0 0 6px 0;
}

.empty-subtext {
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.8125rem;
  color: rgb(var(--muted) / 1);
  margin: 0;
}

.items {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 12px;
}

.item {
  padding: 14px;
  background-color: rgb(var(--bg) / 1);
  border-radius: 14px;
  border: 1px solid rgb(var(--border) / 1);
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: flex-start;
}

.item-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.item-title {
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.9375rem;
  font-weight: 600;
  color: rgb(var(--ink) / 1);
}

.item-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.pill {
  padding: 4px 10px;
  border-radius: 999px;
  background-color: rgb(var(--panel-2) / 1);
  border: 1px solid rgb(var(--border) / 1);
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.75rem;
  color: rgb(var(--ink) / 1);
}

.pill.low {
  border-color: rgb(var(--ok) / 0.4);
}

.pill.medium {
  border-color: rgb(var(--accent) / 0.55);
}

.pill.high {
  border-color: rgb(var(--warn) / 0.75);
}

.pill.unknown {
  border-color: rgb(var(--border) / 1);
}

.item-summary {
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.875rem;
  color: rgb(var(--ink) / 1);
  line-height: 1.6;
}

.item-actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

@media (max-width: 900px) {
  .row.cols {
    grid-template-columns: 1fr;
  }

  .item {
    flex-direction: column;
  }

  .item-actions {
    flex-direction: row;
  }
}
</style>
