<script setup>
import { computed } from 'vue'
import { useStore } from '../../stores/store'

const store = useStore()

const bundle = computed(() => store.exportBundleObject())
const preview = computed(() => JSON.stringify(bundle.value, null, 2))

const counts = computed(() => ({
  activities: store.processingActivities.length,
  gaps: store.ropaGaps.length,
  risks: store.risks.length,
  incidents: store.breachIncidents.length
}))

function download() {
  store.downloadAuditBundle()
}
</script>

<template>
  <div class="module-content">
    <div class="section">
      <h3 class="section-title">Export</h3>
      <p class="section-description">Download an audit bundle JSON and preview its contents.</p>
    </div>

    <div class="actions">
      <div class="counts">
        <span class="count">activities: {{ counts.activities }}</span>
        <span class="count">gaps: {{ counts.gaps }}</span>
        <span class="count">risks: {{ counts.risks }}</span>
        <span class="count">incidents: {{ counts.incidents }}</span>
      </div>
      <button class="btn btn-primary" @click="download">Download JSON</button>
    </div>

    <div class="preview">
      <h4 class="preview-title">Preview</h4>
      <pre><code>{{ preview }}</code></pre>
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

.actions {
  padding: 16px;
  background-color: rgb(var(--panel) / 1);
  border-radius: 16px;
  border: 1px solid rgb(var(--border) / 1);
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.counts {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.count {
  padding: 4px 10px;
  border-radius: 999px;
  border: 1px solid rgb(var(--border) / 1);
  background-color: rgb(var(--bg) / 1);
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.75rem;
  font-weight: 600;
  color: rgb(var(--ink) / 1);
  text-transform: uppercase;
  letter-spacing: 0.05em;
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

.preview {
  padding: 16px;
  background-color: rgb(var(--panel) / 1);
  border-radius: 16px;
  border: 1px solid rgb(var(--border) / 1);
}

.preview-title {
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.9375rem;
  font-weight: 600;
  margin: 0 0 12px 0;
}

pre {
  margin: 0;
}
</style>
