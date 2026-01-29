<script setup>
import { computed } from 'vue'
import { useStore } from '../stores/store'

const props = defineProps({
  activeModule: { type: String, required: true },
  modules: { type: Array, required: true }
})

const emit = defineEmits(['module-change'])

const store = useStore()

const activityLabel = computed(() => store.processingActivity.activityName || 'Untitled activity')

const activityOptions = computed(() => {
  return store.processingActivities.map(a => ({
    id: a.id,
    label: a.activityName ? a.activityName : 'Untitled activity',
    role: a.role
  }))
})

function setModule(id) {
  emit('module-change', id)
}

function addActivity() {
  store.createProcessingActivity({ activityName: '', role: store.processingActivity.role })
}

function removeActiveActivity() {
  if (store.processingActivities.length <= 1) return
  if (confirm('Remove this processing activity?')) {
    store.removeProcessingActivity(store.activeProcessingActivityId)
  }
}
</script>

<template>
  <aside class="sidebar">
    <div class="sidebar-header">
      <h2 class="sidebar-title">Workspace</h2>
      <p class="sidebar-subtitle">Pick a module and theme</p>
    </div>

    <div class="sidebar-body">
      <div class="panel">
        <div class="panel-head">
          <h3 class="panel-title">Context</h3>
          <span class="pill">local</span>
        </div>

        <div class="field">
          <label class="label">Activity</label>
          <div class="activity-row">
            <select
              class="select"
              :value="store.activeProcessingActivityId"
              @change="store.setActiveProcessingActivity($event.target.value)"
            >
              <option v-for="a in activityOptions" :key="a.id" :value="a.id">
                {{ a.label }} ({{ a.role }})
              </option>
            </select>
            <button class="btn btn-primary" @click="addActivity">New</button>
          </div>
          <div class="activity-row">
            <input v-model="store.processingActivity.activityName" class="input" type="text" placeholder="Rename activity" />
            <button
              class="btn btn-secondary"
              :disabled="store.processingActivities.length <= 1"
              @click="removeActiveActivity"
            >
              Remove
            </button>
          </div>
          <p class="helper">Selected: {{ activityLabel }}</p>
        </div>

        <div class="field">
          <label class="label">Role</label>
          <select v-model="store.processingActivity.role" class="select">
            <option value="controller">Controller</option>
            <option value="processor">Processor</option>
            <option value="joint">Joint controller</option>
          </select>
        </div>

        <div class="stats">
          <div class="stat">
            <span class="stat-label">RoPA gaps</span>
            <span class="stat-value">{{ store.ropaGapCount }}</span>
          </div>
          <div class="stat">
            <span class="stat-label">Risks</span>
            <span class="stat-value">{{ store.activeRiskCount }}</span>
          </div>
          <div class="stat">
            <span class="stat-label">Incidents</span>
            <span class="stat-value">{{ store.activeBreachIncidentCount }}</span>
          </div>
        </div>
      </div>

      <nav class="nav" aria-label="Modules">
        <button
          v-for="m in props.modules"
          :key="m.id"
          class="nav-item"
          :class="{ active: props.activeModule === m.id }"
          @click="setModule(m.id)"
        >
          <span class="nav-label">{{ m.label }}</span>
          <span v-if="typeof m.count === 'number'" class="nav-count">{{ m.count }}</span>
        </button>
      </nav>
    </div>
  </aside>
</template>

<style scoped>
.sidebar {
  background-color: rgb(var(--panel) / 1);
  border-right: 1px solid rgb(var(--border) / 1);
  display: flex;
  flex-direction: column;
  height: calc(100vh - 65px);
  border-radius: 16px;
  overflow: hidden;
}

.sidebar-header {
  padding: 20px 20px 16px 20px;
  border-bottom: 1px solid rgb(var(--border) / 1);
}

.sidebar-title {
  font-family: 'Fraunces', serif;
  font-size: 1.25rem;
  font-weight: 600;
  color: rgb(var(--ink) / 1);
  margin: 0 0 6px 0;
}

.sidebar-subtitle {
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.875rem;
  color: rgb(var(--muted) / 1);
  margin: 0;
}

.sidebar-body {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.panel {
  padding: 14px;
  background-color: rgb(var(--bg) / 1);
  border-radius: 14px;
  border: 1px solid rgb(var(--border) / 1);
}

.panel-head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 10px;
  margin-bottom: 12px;
}

.panel-title {
  font-family: 'Fraunces', serif;
  font-size: 1rem;
  margin: 0;
}

.pill {
  padding: 3px 10px;
  border-radius: 999px;
  border: 1px solid rgb(var(--border) / 1);
  background-color: rgb(var(--panel-2) / 1);
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.75rem;
  font-weight: 600;
  color: rgb(var(--ink) / 1);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 10px;
}

.label {
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.875rem;
  font-weight: 600;
  color: rgb(var(--ink) / 1);
}

.input,
.select {
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid rgb(var(--border) / 1);
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.875rem;
  background-color: rgb(var(--panel) / 1);
  color: rgb(var(--ink) / 1);
}

.input:focus,
.select:focus {
  outline: none;
  border-color: rgb(var(--primary) / 1);
}

.helper {
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.8125rem;
  color: rgb(var(--muted) / 1);
  margin: 0;
}

.stats {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
  margin-top: 6px;
}

.stat {
  padding: 10px;
  border-radius: 12px;
  border: 1px solid rgb(var(--border) / 1);
  background-color: rgb(var(--panel-2) / 1);
}

.stat-label {
  display: block;
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.75rem;
  color: rgb(var(--muted) / 1);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.stat-value {
  display: block;
  margin-top: 4px;
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 1rem;
  font-weight: 700;
  color: rgb(var(--ink) / 1);
}

.nav {
  padding: 6px;
  background-color: rgb(var(--bg) / 1);
  border-radius: 14px;
  border: 1px solid rgb(var(--border) / 1);
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.activity-row {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 8px;
  align-items: center;
}

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 10px 12px;
  border-radius: 12px;
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.875rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s ease;
  border: none;
}

.btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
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
  background-color: rgb(var(--panel) / 1);
}

.nav-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  padding: 12px 12px;
  border-radius: 12px;
  border: 1px solid transparent;
  background-color: transparent;
  cursor: pointer;
  text-align: left;
  transition: background-color 0.2s ease, border-color 0.2s ease;
}

.nav-item:hover {
  background-color: rgb(var(--panel) / 1);
  border-color: rgb(var(--border) / 1);
}

.nav-item.active {
  background-color: rgb(var(--primary) / 1);
  border-color: rgb(var(--primary) / 1);
}

.nav-label {
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.9375rem;
  font-weight: 700;
  color: rgb(var(--ink) / 1);
}

.nav-item.active .nav-label {
  color: rgb(var(--primary-ink) / 1);
}

.nav-count {
  padding: 2px 10px;
  border-radius: 999px;
  border: 1px solid rgb(var(--border) / 1);
  background-color: rgb(var(--panel-2) / 1);
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.75rem;
  font-weight: 700;
  color: rgb(var(--ink) / 1);
}

.nav-item.active .nav-count {
  border-color: rgb(var(--primary-ink) / 1);
  background-color: rgb(var(--primary-ink) / 1);
  color: rgb(var(--primary) / 1);
}

@media (max-width: 1024px) {
  .sidebar {
    height: auto;
  }
}
</style>
