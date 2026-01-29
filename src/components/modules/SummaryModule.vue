<script setup>
import { computed } from 'vue'
import { useStore } from '../../stores/store'

const props = defineProps({
  moduleId: {
    type: String,
    required: true
  }
})

const emit = defineEmits(['update'])

const store = useStore()

const complianceScore = computed(() => {
  if (store.totalRequirements === 0) return 0

  const applicable = store.alignmentResults.applicable.length
  const nonApplicable = store.alignmentResults.nonApplicable.length
  const blocked = store.alignmentResults.blocked.length
  const gaps = store.alignmentResults.gaps.length

  const applicableScore = applicable / store.totalRequirements
  const nonApplicableScore = nonApplicable / store.totalRequirements
  const blockedScore = blocked / store.totalRequirements
  const gapScore = gaps / store.totalRequirements

  return Math.round((applicableScore * 100) - (gapScore * 50))
})

const gapAnalysis = computed(() => {
  return store.alignmentResults.gaps
})

const riskSummary = computed(() => {
  return store.risks
})

const evidenceSummary = computed(() => {
  return store.evidenceItems
})
</script>

<template>
  <div class="module-content">
    <div class="section">
      <h3 class="section-title">Summary</h3>
      <p class="section-description">Overview of compliance status and gaps</p>
    </div>

    <div class="summary-grid">
      <div class="summary-card">
        <div class="summary-card-header">
          <span class="summary-card-label">Compliance Score</span>
          <span class="summary-card-value" :class="getScoreClass(complianceScore)">
            {{ complianceScore }}%
          </span>
        </div>
        <p class="summary-card-description">
          Based on applicable requirements and evidence collected
        </p>
      </div>

      <div class="summary-card">
        <div class="summary-card-header">
          <span class="summary-card-label">Total Requirements</span>
          <span class="summary-card-value">{{ store.totalRequirements }}</span>
        </div>
        <p class="summary-card-description">
          GDPR requirements loaded from library
        </p>
      </div>

      <div class="summary-card">
        <div class="summary-card-header">
          <span class="summary-card-label">Applicable</span>
          <span class="summary-card-value">{{ store.applicableCount }}</span>
        </div>
        <p class="summary-card-description">
          Requirements that apply to this processing activity
        </p>
      </div>

      <div class="summary-card">
        <div class="summary-card-header">
          <span class="summary-card-label">Non-Applicable</span>
          <span class="summary-card-value">{{ store.nonApplicableCount }}</span>
        </div>
        <p class="summary-card-description">
          Requirements that do not apply
        </p>
      </div>

      <div class="summary-card">
        <div class="summary-card-header">
          <span class="summary-card-label">Blocked</span>
          <span class="summary-card-value">{{ store.blockedCount }}</span>
        </div>
        <p class="summary-card-description">
          Requirements blocked due to missing information
        </p>
      </div>

      <div class="summary-card">
        <div class="summary-card-header">
          <span class="summary-card-label">Gaps</span>
          <span class="summary-card-value">{{ store.gapCount }}</span>
        </div>
        <p class="summary-card-description">
          Missing evidence or compliance gaps
        </p>
      </div>
    </div>

    <div v-if="gapAnalysis.length > 0" class="gap-section">
      <h4 class="section-title">Gap Analysis</h4>
      <div class="gap-list">
        <div v-for="(gap, index) in gapAnalysis" :key="index" class="gap-item">
          <div class="gap-header">
            <span class="gap-id">{{ gap.requirementId }}</span>
            <span class="gap-description">{{ gap.description }}</span>
          </div>
        </div>
      </div>
    </div>

    <div v-if="riskSummary.length > 0" class="risk-section">
      <h4 class="section-title">Risk Summary</h4>
      <div class="risk-list">
        <div v-for="(risk, index) in riskSummary" :key="risk.id" class="risk-item">
          <div class="risk-name">{{ risk.name }}</div>
          <div class="risk-indicators">
            <span class="indicator">
              Impact: <strong>{{ risk.impact }}</strong>
            </span>
            <span class="indicator">
              Likelihood: <strong>{{ risk.likelihood }}</strong>
            </span>
          </div>
        </div>
      </div>
    </div>

    <div v-if="evidenceSummary.length > 0" class="evidence-section">
      <h4 class="section-title">Evidence Summary</h4>
      <div class="evidence-list">
        <div v-for="(evidence, index) in evidenceSummary" :key="evidence.id" class="evidence-item">
          <div class="evidence-name">{{ evidence.name }}</div>
          <div class="evidence-status" :class="evidence.status">
            {{ evidence.status }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  methods: {
    getScoreClass(score) {
      if (score >= 80) return 'high'
      if (score >= 60) return 'medium'
      return 'low'
    }
  }
}
</script>

<style scoped>
.module-content {
  display: flex;
  flex-direction: column;
  gap: 24px;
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

.summary-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 16px;
}

.summary-card {
  padding: 20px;
  background-color: rgb(var(--panel) / 1);
  border-radius: 16px;
  border: 1px solid rgb(var(--border) / 1);
}

.summary-card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.summary-card-label {
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.875rem;
  font-weight: 500;
  color: rgb(var(--muted) / 1);
}

.summary-card-value {
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 2rem;
  font-weight: 600;
  color: rgb(var(--ink) / 1);
}

.summary-card-value.high {
  color: rgb(var(--primary) / 1);
}

.summary-card-value.medium {
  color: rgb(var(--accent) / 1);
}

.summary-card-value.low {
  color: rgb(var(--warn) / 1);
}

.summary-card-description {
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.8125rem;
  color: rgb(var(--muted) / 1);
  margin: 0;
}

.gap-section,
.risk-section,
.evidence-section {
  padding: 16px;
  background-color: rgb(var(--panel) / 1);
  border-radius: 16px;
  border: 1px solid rgb(var(--border) / 1);
}

.gap-list,
.risk-list,
.evidence-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 16px;
}

.gap-item {
  padding: 12px;
  background-color: rgb(var(--bg) / 1);
  border-radius: 8px;
  border: 1px solid rgb(var(--border) / 1);
}

.gap-header {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.gap-id {
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.875rem;
  font-weight: 600;
  color: rgb(var(--primary) / 1);
}

.gap-description {
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.875rem;
  color: rgb(var(--ink) / 1);
}

.risk-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  background-color: rgb(var(--bg) / 1);
  border-radius: 8px;
  border: 1px solid rgb(var(--border) / 1);
}

.risk-name {
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.875rem;
  font-weight: 500;
  color: rgb(var(--ink) / 1);
}

.risk-indicators {
  display: flex;
  gap: 16px;
}

.indicator {
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.8125rem;
  color: rgb(var(--muted) / 1);
}

.indicator strong {
  color: rgb(var(--ink) / 1);
}

.evidence-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  background-color: rgb(var(--bg) / 1);
  border-radius: 8px;
  border: 1px solid rgb(var(--border) / 1);
}

.evidence-name {
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.875rem;
  font-weight: 500;
  color: rgb(var(--ink) / 1);
}

.evidence-status {
  padding: 4px 12px;
  border-radius: 6px;
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.75rem;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.evidence-status.collected {
  background-color: rgb(var(--primary) / 1);
  color: rgb(var(--primary-ink) / 1);
}

.evidence-status.pending {
  background-color: rgb(var(--accent) / 1);
  color: rgb(var(--accent-hover) / 1);
}

.evidence-status.missing {
  background-color: rgb(var(--warn) / 1);
  color: rgb(var(--warn) / 1);
}
</style>