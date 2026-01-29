<script setup>
import { computed } from 'vue'
import { computeRiskScore, scoreBand, toRiskLevelScore } from '../../lib/risk/riskScoring'

const props = defineProps({
  items: { type: Array, required: true },
  title: { type: String, default: 'Risk map' }
})

const levels = [
  { id: 'low', label: 'Low' },
  { id: 'medium', label: 'Medium' },
  { id: 'high', label: 'High' }
]

const points = computed(() => {
  return (props.items || [])
    .map(r => {
      const x = toRiskLevelScore(r.likelihood)
      const y = toRiskLevelScore(r.impact)
      const score = computeRiskScore(r)
      return {
        id: r.risk_id || r.id,
        title: r.title || r.name,
        likelihood: r.likelihood,
        impact: r.impact,
        x,
        y,
        score,
        band: scoreBand(score)
      }
    })
    .filter(p => p.x > 0 && p.y > 0)
})

const size = 320
const pad = 34
const gridSize = size - pad * 2
const cell = gridSize / 3

function cx(x) {
  return pad + (x - 0.5) * cell
}

function cy(y) {
  
  return pad + (3 - y + 0.5) * cell
}
</script>

<template>
  <div class="wrap">
    <div class="head">
      <h4 class="title">{{ title }}</h4>
      <div class="legend">
        <span class="pill low">low</span>
        <span class="pill medium">medium</span>
        <span class="pill high">high</span>
      </div>
    </div>

    <svg :width="size" :height="size" viewBox="0 0 320 320" class="svg" role="img" aria-label="Risk matrix">
      <rect x="0" y="0" width="320" height="320" class="bg" />

      <g>
        <rect :x="pad" :y="pad" :width="gridSize" :height="gridSize" class="grid" />

        <line :x1="pad + cell" :y1="pad" :x2="pad + cell" :y2="pad + gridSize" class="line" />
        <line :x1="pad + cell * 2" :y1="pad" :x2="pad + cell * 2" :y2="pad + gridSize" class="line" />
        <line :x1="pad" :y1="pad + cell" :x2="pad + gridSize" :y2="pad + cell" class="line" />
        <line :x1="pad" :y1="pad + cell * 2" :x2="pad + gridSize" :y2="pad + cell * 2" class="line" />

        <text :x="pad + gridSize / 2" :y="size - 10" text-anchor="middle" class="axis">Likelihood</text>
        <text :x="12" :y="pad + gridSize / 2" text-anchor="middle" class="axis" transform="rotate(-90 12 160)">
          Impact
        </text>

        <g v-for="(lvl, idx) in levels" :key="lvl.id">
          <text :x="pad + (idx + 0.5) * cell" :y="pad + gridSize + 18" text-anchor="middle" class="tick">{{ lvl.label }}</text>
          <text :x="pad - 10" :y="pad + (3 - idx - 0.5) * cell" text-anchor="end" class="tick">{{ lvl.label }}</text>
        </g>
      </g>

      <g>
        <circle
          v-for="p in points"
          :key="p.id"
          :cx="cx(p.x)"
          :cy="cy(p.y)"
          r="7"
          class="point"
          :class="p.band"
        >
          <title>{{ p.title }} (impact {{ p.impact }}, likelihood {{ p.likelihood }}, score {{ p.score }})</title>
        </circle>
      </g>
    </svg>
  </div>
</template>

<style scoped>
.wrap {
  padding: 16px;
  background-color: rgb(var(--panel) / 1);
  border-radius: 16px;
  border: 1px solid rgb(var(--border) / 1);
}

.head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 12px;
  margin-bottom: 12px;
}

.title {
  font-family: 'Fraunces', serif;
  font-size: 1rem;
  margin: 0;
}

.legend {
  display: flex;
  gap: 8px;
}

.pill {
  padding: 3px 10px;
  border-radius: 999px;
  border: 1px solid rgb(var(--border) / 1);
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  background-color: rgb(var(--bg) / 1);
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

.svg {
  width: 100%;
  height: auto;
  display: block;
}

.bg {
  fill: rgb(var(--bg) / 1);
}

.grid {
  fill: rgb(var(--panel-2) / 0.3);
  stroke: rgb(var(--border) / 1);
}

.line {
  stroke: rgb(var(--border) / 1);
  stroke-width: 1;
}

.axis {
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 12px;
  fill: rgb(var(--muted) / 1);
}

.tick {
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 11px;
  fill: rgb(var(--muted) / 1);
}

.point {
  stroke: rgb(var(--bg) / 1);
  stroke-width: 2;
  opacity: 0.95;
}

.point.low {
  fill: rgb(var(--ok) / 1);
}

.point.medium {
  fill: rgb(var(--accent) / 1);
}

.point.high {
  fill: rgb(var(--warn) / 1);
}

.point.unknown {
  fill: rgb(var(--blocked) / 1);
}
</style>
