<script setup>
import { computed, ref } from 'vue'
import { useAppStore } from '../../../stores/appStore'
import RiskMatrix from '../../charts/RiskMatrix.vue'
import { computeRiskScore, scoreBand } from '../../../lib/risk/riskScoring'

const store = useAppStore()

const newRisk = ref({
  title: '',
  impact: 'medium',
  likelihood: 'medium',
  treatment: '',
  link_type: 'none',
  link_id: null
})

const activeRopa = computed(() => (store.activeRopaId ? store.ropaById[store.activeRopaId] : null))

const scoredRisks = computed(() => {
  return store.activeRisks.map(r => {
    const score = computeRiskScore(r)
    return { ...r, score, band: scoreBand(score) }
  })
})

const overall = computed(() => {
  const scores = scoredRisks.value.map(r => r.score).filter(s => s > 0)
  const total = scores.reduce((a, b) => a + b, 0)
  const avg = scores.length > 0 ? total / scores.length : 0
  const max = scores.length > 0 ? Math.max(...scores) : 0
  return { count: scoredRisks.value.length, avg: Math.round(avg * 10) / 10, max, band: scoreBand(max) }
})

const incidentOptions = computed(() => {
  return store.activeBreachIncidents.map(i => ({
    id: i.incident_id,
    label: i.title ? `Incident: ${i.title}` : i.incident_id
  }))
})

const requirementOptions = computed(() => {
  const libId = store.settings.activeRequirementLibraryId
  if (!libId) return []
  return store.requirements
    .filter(r => r.library_id === libId)
    .slice(0, 250)
    .map(r => ({ id: r.id, label: r.id }))
})

function canAdd() {
  return newRisk.value.title.trim().length > 0
}

async function add() {
  if (!canAdd()) return
  await store.addRisk(newRisk.value)
  newRisk.value = { title: '', impact: 'medium', likelihood: 'medium', treatment: '', link_type: 'none', link_id: null }
}

async function remove(riskId) {
  await store.removeRisk(riskId)
}

function formatLink(r) {
  if (r.link_type === 'incident' && r.link_id) return `incident:${r.link_id}`
  if (r.link_type === 'requirement' && r.link_id) return `req:${r.link_id}`
  return 'none'
}
</script>

<template>
  <div v-if="!store.activeRopaId" class="c-empty">Select a RoPA entry to work on risks.</div>

  <div v-else>
    <div class="c-card">
      <div class="c-card-head">
        <h3 class="c-card-title">Context</h3>
        <span class="c-kicker">active processing activity</span>
      </div>
      <div class="c-row" style="justify-content: space-between">
        <div>
          <div style="font-weight: 650">{{ activeRopa?.name || store.activeRopaId }}</div>
          <div class="c-kicker" style="margin-top: 2px">{{ store.activeRopaId }}</div>
        </div>
        <span class="c-badge">{{ activeRopa?.status || 'draft' }}</span>
      </div>
    </div>

    <div class="c-grid-2">
      <div class="c-card">
        <div class="c-card-head">
          <h3 class="c-card-title">Overall</h3>
          <span class="c-badge" :class="overall.band === 'high' ? 'c-badge-warn' : overall.band === 'low' ? 'c-badge-ok' : 'c-badge'">{{ overall.band }}</span>
        </div>
        <div class="c-row" style="gap: 10px">
          <span class="c-badge">items: {{ overall.count }}</span>
          <span class="c-badge">max: {{ overall.max }}</span>
          <span class="c-badge">avg: {{ overall.avg }}</span>
        </div>
        <p class="c-help" style="margin-top: 10px">Score = impact(1-3) x likelihood(1-3)</p>
      </div>
      <RiskMatrix :items="store.activeRisks.map(r => ({ ...r, id: r.risk_id }))" title="Impact x likelihood" />
    </div>

    <div class="c-card">
      <div class="c-card-head">
        <h3 class="c-card-title">Add risk</h3>
        <span class="c-kicker">risk assessment</span>
      </div>

      <div class="c-field">
        <label class="c-label">Title *</label>
        <input v-model="newRisk.title" class="c-input" type="text" placeholder="Eg. Unclear retention schedule" />
      </div>

      <div class="c-grid-2">
        <div class="c-field">
          <label class="c-label">Impact</label>
          <select v-model="newRisk.impact" class="c-select">
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>
        <div class="c-field">
          <label class="c-label">Likelihood</label>
          <select v-model="newRisk.likelihood" class="c-select">
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>
      </div>

      <div class="c-field">
        <label class="c-label">Treatment</label>
        <textarea v-model="newRisk.treatment" class="c-textarea" rows="3" placeholder="Mitigation or treatment"></textarea>
      </div>

      <div class="c-grid-2">
        <div class="c-field">
          <label class="c-label">Link type</label>
          <select v-model="newRisk.link_type" class="c-select">
            <option value="none">None</option>
            <option value="incident">Incident</option>
            <option value="requirement">Requirement ID</option>
          </select>
        </div>
        <div class="c-field">
          <label class="c-label">Link target</label>
          <select v-model="newRisk.link_id" class="c-select" :disabled="newRisk.link_type === 'none'">
            <option :value="null">Select...</option>
            <option v-if="newRisk.link_type === 'incident'" v-for="opt in incidentOptions" :key="opt.id" :value="opt.id">{{ opt.label }}</option>
            <option v-if="newRisk.link_type === 'requirement'" v-for="opt in requirementOptions" :key="opt.id" :value="opt.id">{{ opt.label }}</option>
          </select>
          <p v-if="newRisk.link_type === 'requirement' && requirementOptions.length === 0" class="c-help">Import a requirement library and set it active to link requirements.</p>
        </div>
      </div>

      <div class="c-row" style="margin-top: 12px">
        <button class="c-btn c-btn-primary" :disabled="!canAdd()" @click="add">Add risk</button>
        <button class="c-btn c-btn-secondary" @click="store.setActiveArea('breach')">Open breach log</button>
      </div>
    </div>

    <div class="c-card">
      <div class="c-card-head">
        <h3 class="c-card-title">Risks</h3>
        <span class="c-badge">{{ store.activeRisks.length }}</span>
      </div>

      <div v-if="store.activeRisks.length === 0" class="c-empty">No risks yet.</div>
      <table v-else class="c-table">
        <thead>
          <tr>
            <th>Title</th>
            <th>Score</th>
            <th>Link</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="r in scoredRisks" :key="r.risk_id">
            <td>
              <div style="font-weight: 650">{{ r.title }}</div>
              <div v-if="r.treatment" class="c-help" style="margin-top: 2px">{{ r.treatment }}</div>
            </td>
            <td>
              <span class="c-badge" :class="r.band === 'high' ? 'c-badge-warn' : r.band === 'low' ? 'c-badge-ok' : ''">{{ r.score }}</span>
            </td>
            <td><code>{{ formatLink(r) }}</code></td>
            <td style="text-align: right"><button class="c-btn c-btn-quiet" @click="remove(r.risk_id)">Remove</button></td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
