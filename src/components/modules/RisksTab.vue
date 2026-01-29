<script setup>
import { computed, ref } from 'vue'
import { useStore } from '../../stores/store'
import { supportedRequirements } from '../../lib/supportedRequirements'
import RiskMatrix from '../charts/RiskMatrix.vue'
import { computeRiskScore, scoreBand } from '../../lib/risk/riskScoring'

const store = useStore()

const newRisk = ref({
  title: '',
  impact: 'medium',
  likelihood: 'medium',
  treatment: '',
  linkType: 'none',
  linkId: null
})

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
  return {
    count: scoredRisks.value.length,
    avg: Math.round(avg * 10) / 10,
    max,
    band: scoreBand(max)
  }
})

const gapOptions = computed(() => {
  return store.ropaGaps.map(g => ({
    id: g.requirementId,
    label: `Art ${g.clause}: ${g.title}`
  }))
})

const requirementOptions = computed(() => {
  return supportedRequirements.map(r => ({
    id: r.id,
    label: `Art ${r.citation.article}: ${r.id}`
  }))
})

const incidentOptions = computed(() => {
  return store.activeBreachIncidents.map(i => ({
    id: i.id,
    label: i.title ? `Incident: ${i.title}` : `Incident: ${i.id}`
  }))
})

const suggestedRisksFromGaps = computed(() => {
  const existing = new Set(store.activeRisks.filter(r => r.linkType === 'gap' && r.linkId).map(r => r.linkId))
  return store.ropaGaps
    .filter(g => !existing.has(g.requirementId))
    .map(g => ({
      key: g.requirementId,
      title: `RoPA gap: ${g.title}`,
      linkType: 'gap',
      linkId: g.requirementId
    }))
})

const suggestedRisksFromIncidents = computed(() => {
  const existing = new Set(
    store.activeRisks.filter(r => r.linkType === 'incident' && r.linkId).map(r => r.linkId)
  )
  return store.activeBreachIncidents
    .filter(i => !existing.has(i.id))
    .map(i => ({
      key: i.id,
      title: i.title ? `Incident risk: ${i.title}` : 'Incident risk',
      linkType: 'incident',
      linkId: i.id
    }))
})

function addRisk() {
  if (!newRisk.value.title.trim()) return

  store.addRisk(newRisk.value)
  newRisk.value = {
    title: '',
    impact: 'medium',
    likelihood: 'medium',
    treatment: '',
    linkType: 'none',
    linkId: null
  }
}

function addSuggested(s) {
  store.addRisk({
    title: s.title,
    impact: 'medium',
    likelihood: 'medium',
    treatment: '',
    linkType: s.linkType,
    linkId: s.linkId
  })
}

function removeRisk(riskId) {
  store.removeRisk(riskId)
}

function formatLink(risk) {
  if (risk.linkType === 'gap' && risk.linkId) return `gap:${risk.linkId}`
  if (risk.linkType === 'requirement' && risk.linkId) return `req:${risk.linkId}`
  if (risk.linkType === 'incident' && risk.linkId) return `incident:${risk.linkId}`
  return 'none'
}

function scorePill(risk) {
  const score = computeRiskScore(risk)
  const band = scoreBand(score)
  return { score, band }
}
</script>

<template>
  <div class="module-content">
    <div class="section">
      <h3 class="section-title">Risk Register</h3>
      <p class="section-description">Track impact, likelihood, treatment, and link to a gap or requirement.</p>
    </div>

    <div class="overview">
      <div class="overview-card">
        <div class="overview-title">Overall</div>
        <div class="overview-metrics">
          <span class="metric">items: <strong>{{ overall.count }}</strong></span>
          <span class="metric">max: <strong>{{ overall.max }}</strong></span>
          <span class="metric">avg: <strong>{{ overall.avg }}</strong></span>
          <span class="badge" :class="overall.band">{{ overall.band }}</span>
        </div>
        <p class="overview-note">Score = impact(1-3) x likelihood(1-3)</p>
      </div>
      <RiskMatrix :items="store.activeRisks" title="Impact x likelihood" />
    </div>

    <div class="form">
      <div class="row">
        <div class="field">
          <label class="label">Risk title *</label>
          <input v-model="newRisk.title" class="input" type="text" placeholder="Eg. Unclear retention schedule" />
        </div>
      </div>

      <div class="row cols">
        <div class="field">
          <label class="label">Impact</label>
          <select v-model="newRisk.impact" class="select">
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>
        <div class="field">
          <label class="label">Likelihood</label>
          <select v-model="newRisk.likelihood" class="select">
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>
      </div>

      <div class="row">
        <div class="field">
          <label class="label">Treatment</label>
          <textarea
            v-model="newRisk.treatment"
            class="textarea"
            rows="3"
            placeholder="Eg. Define retention policy and implement deletion workflow"
          ></textarea>
        </div>
      </div>

      <div class="row cols">
        <div class="field">
          <label class="label">Link type</label>
          <select v-model="newRisk.linkType" class="select">
            <option value="none">None</option>
            <option value="gap">RoPA gap</option>
            <option value="incident">Incident</option>
            <option value="requirement">Requirement ID</option>
          </select>
        </div>
        <div class="field">
          <label class="label">Link target</label>
          <select v-model="newRisk.linkId" class="select" :disabled="newRisk.linkType === 'none'">
            <option :value="null">Select...</option>
            <option
              v-if="newRisk.linkType === 'gap'"
              v-for="opt in gapOptions"
              :key="opt.id"
              :value="opt.id"
            >
              {{ opt.label }}
            </option>
            <option
              v-if="newRisk.linkType === 'incident'"
              v-for="opt in incidentOptions"
              :key="opt.id"
              :value="opt.id"
            >
              {{ opt.label }}
            </option>
            <option
              v-if="newRisk.linkType === 'requirement'"
              v-for="opt in requirementOptions"
              :key="opt.id"
              :value="opt.id"
            >
              {{ opt.label }}
            </option>
          </select>
        </div>
      </div>

      <div class="actions">
        <button class="btn btn-primary" @click="addRisk">Add risk</button>
      </div>
    </div>

    <div v-if="suggestedRisksFromGaps.length > 0 || suggestedRisksFromIncidents.length > 0" class="suggestions">
      <div class="list-head">
        <h4 class="list-title">Suggested risks</h4>
        <span class="list-count">{{ suggestedRisksFromGaps.length + suggestedRisksFromIncidents.length }}</span>
      </div>

      <div class="suggested-items">
        <div v-for="s in suggestedRisksFromGaps" :key="s.key" class="suggested">
          <div class="suggested-title">{{ s.title }}</div>
          <div class="suggested-meta">{{ s.linkType }}: {{ s.linkId }}</div>
          <button class="btn btn-primary" @click="addSuggested(s)">Add</button>
        </div>
        <div v-for="s in suggestedRisksFromIncidents" :key="s.key" class="suggested">
          <div class="suggested-title">{{ s.title }}</div>
          <div class="suggested-meta">{{ s.linkType }}: {{ s.linkId }}</div>
          <button class="btn btn-primary" @click="addSuggested(s)">Add</button>
        </div>
      </div>
    </div>

    <div class="list">
      <div class="list-head">
        <h4 class="list-title">Risks</h4>
        <span class="list-count">{{ store.activeRisks.length }}</span>
      </div>

      <div v-if="store.activeRisks.length === 0" class="empty">
        <p class="empty-text">No risks yet</p>
        <p class="empty-subtext">Add a risk and link it to a gap or requirement.</p>
      </div>

      <div v-else class="items">
        <div v-for="risk in scoredRisks" :key="risk.id" class="item">
          <div class="item-main">
            <div class="item-title">{{ risk.title }}</div>
            <div class="item-meta">
              <span class="pill" :class="risk.impact">impact: {{ risk.impact }}</span>
              <span class="pill" :class="risk.likelihood">likelihood: {{ risk.likelihood }}</span>
              <span class="pill" :class="scorePill(risk).band">score: {{ scorePill(risk).score }}</span>
              <span class="pill">{{ formatLink(risk) }}</span>
            </div>
            <div v-if="risk.treatment" class="item-treatment">{{ risk.treatment }}</div>
          </div>
          <button class="btn btn-secondary" @click="removeRisk(risk.id)">Remove</button>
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

.overview {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.overview-card {
  padding: 16px;
  background-color: rgb(var(--panel) / 1);
  border-radius: 16px;
  border: 1px solid rgb(var(--border) / 1);
}

.overview-title {
  font-family: 'Fraunces', serif;
  font-size: 1rem;
  font-weight: 600;
  margin-bottom: 10px;
}

.overview-metrics {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
}

.metric {
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.875rem;
  color: rgb(var(--ink) / 1);
}

.overview-note {
  margin-top: 10px;
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.8125rem;
  color: rgb(var(--muted) / 1);
}

.badge {
  padding: 4px 10px;
  border-radius: 999px;
  border: 1px solid rgb(var(--border) / 1);
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  background-color: rgb(var(--bg) / 1);
}

.badge.low {
  border-color: rgb(var(--ok) / 0.4);
}

.badge.medium {
  border-color: rgb(var(--accent) / 0.55);
}

.badge.high {
  border-color: rgb(var(--warn) / 0.75);
}

.badge.unknown {
  border-color: rgb(var(--border) / 1);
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
}

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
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

.suggestions {
  padding: 16px;
  background-color: rgb(var(--panel) / 1);
  border-radius: 16px;
  border: 1px solid rgb(var(--border) / 1);
}

.suggested-items {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 12px;
}

.suggested {
  padding: 12px;
  border-radius: 14px;
  border: 1px solid rgb(var(--border) / 1);
  background-color: rgb(var(--bg) / 1);
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 10px;
  align-items: center;
}

.suggested-title {
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.875rem;
  font-weight: 600;
  color: rgb(var(--ink) / 1);
}

.suggested-meta {
  grid-column: 1 / -1;
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.8125rem;
  color: rgb(var(--muted) / 1);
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

.item-treatment {
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.875rem;
  color: rgb(var(--ink) / 1);
  line-height: 1.6;
}

@media (max-width: 900px) {
  .row.cols {
    grid-template-columns: 1fr;
  }

  .overview {
    grid-template-columns: 1fr;
  }
}
</style>
