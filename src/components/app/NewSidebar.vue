<script setup>
import { computed, ref } from 'vue'
import { useAppStore } from '../../stores/appStore'

const store = useAppStore()

const query = ref('')

const attentionCount = computed(() => {
  let count = 0

  
  const now = new Date()
  count += store.ropaEntries.filter(r => {
    if (!r.next_review_due_at) return false
    return new Date(r.next_review_due_at) < now
  }).length

  
  count += store.ropaEntries.filter(r => {
    if (r.status !== 'draft') return false
    return !r.retention_refs?.length || !r.security_controls_refs?.length
  }).length

  
  count += store.ropaEntries.filter(r => r.status === 'in_review').length

  return count
})

const primaryNav = [
  { id: 'ropa', label: 'Activities', icon: '📋', showAdd: true },
  { id: 'attention', label: 'Attention', icon: '⚠️', showBadge: true },
  { id: 'overview', label: 'Overview', icon: '📊' }
]

const referenceNav = [
  { id: 'systems', label: 'Systems & Parties', icon: '🏢' },
  { id: 'catalogs', label: 'Catalogs', icon: '📁' },
  { id: 'requirements', label: 'Requirements Library', icon: '📜' }
]

const auditNav = [
  { id: 'audit', label: 'Activity Log', icon: '📝' },
  { id: 'settings', label: 'Settings', icon: '⚙️' }
]

const activityList = computed(() => {
  const q = query.value.trim().toLowerCase()
  return store.ropaEntries
    .filter(r => {
      if (!q) return true
      return (r.name || '').toLowerCase().includes(q)
    })
    .slice(0, 10)
})

function selectArea(id) {
  store.setActiveArea(id)
}

function selectActivity(ropaId) {
  store.select('ropa_id', ropaId)
  store.setActiveArea('ropa')
}

function startCreator() {
  console.log('startCreator called, setting activeArea to creator')
  console.log('Current activeArea:', store.ui.activeArea)
  store.setActiveArea('creator')
  console.log('After setActiveArea:', store.ui.activeArea)
}

function getStatusClass(status) {
  if (status === 'active') return 'status--active'
  if (status === 'in_review') return 'status--review'
  return 'status--draft'
}
</script>

<template>
  <aside class="sidebar">
    <nav class="sidebar-nav">
      <!-- Primary navigation -->
      <div class="nav-section">
        <div
          v-for="item in primaryNav"
          :key="item.id"
          class="nav-item"
          :class="{ 'nav-item--active': store.ui.activeArea === item.id }"
          @click="selectArea(item.id)"
        >
          <span class="nav-icon">{{ item.icon }}</span>
          <span class="nav-label">{{ item.label }}</span>
          <span v-if="item.showBadge && attentionCount > 0" class="nav-badge">{{ attentionCount }}</span>
          <span v-else-if="item.id === 'ropa'" class="nav-count">{{ store.ropaEntries.length }}</span>
          <button
            v-if="item.showAdd"
            class="nav-add"
            @click.stop="startCreator"
            title="Create new activity"
          >+</button>
        </div>
      </div>

      <!-- Reference section -->
      <div class="nav-section">
        <div class="nav-section-header">Reference</div>
        <button
          v-for="item in referenceNav"
          :key="item.id"
          class="nav-item nav-item--compact"
          :class="{ 'nav-item--active': store.ui.activeArea === item.id }"
          @click="selectArea(item.id)"
        >
          <span class="nav-icon">{{ item.icon }}</span>
          <span class="nav-label">{{ item.label }}</span>
        </button>
      </div>

      <!-- Audit section -->
      <div class="nav-section">
        <div class="nav-section-header">Audit</div>
        <button
          v-for="item in auditNav"
          :key="item.id"
          class="nav-item nav-item--compact"
          :class="{ 'nav-item--active': store.ui.activeArea === item.id }"
          @click="selectArea(item.id)"
        >
          <span class="nav-icon">{{ item.icon }}</span>
          <span class="nav-label">{{ item.label }}</span>
        </button>
      </div>
    </nav>

    <!-- Quick activity list (when on ropa view) -->
    <div v-if="store.ui.activeArea === 'ropa' || store.ui.activeArea === 'creator'" class="sidebar-panel">
      <div class="panel-header">
        <input
          v-model="query"
          type="text"
          class="panel-search"
          placeholder="Search activities..."
        />
        <button class="panel-add" @click="startCreator" title="Create new activity">
          +
        </button>
      </div>

      <div class="activity-list">
        <button
          v-for="activity in activityList"
          :key="activity.ropa_id"
          class="activity-item"
          :class="{ 'activity-item--active': store.ui.selected.ropa_id === activity.ropa_id }"
          @click="selectActivity(activity.ropa_id)"
        >
          <span class="activity-name">{{ activity.name || 'Untitled' }}</span>
          <span class="activity-status" :class="getStatusClass(activity.status)">
            {{ activity.status }}
          </span>
        </button>

        <div v-if="activityList.length === 0" class="activity-empty">
          <p>No activities found</p>
          <button class="create-link" @click="startCreator">
            Create your first activity
          </button>
        </div>
      </div>
    </div>
  </aside>
</template>

<style scoped>
.sidebar {
  display: flex;
  flex-direction: column;
  width: 220px;
  height: 100%;
  background: rgb(var(--panel) / 1);
  border-right: 1px solid rgb(var(--border) / 1);
}

.sidebar-nav {
  padding: 12px;
  border-bottom: 1px solid rgb(var(--border) / 1);
}

.nav-section {
  margin-bottom: 8px;
}

.nav-section:last-child {
  margin-bottom: 0;
}

.nav-section-header {
  font-size: 0.625rem;
  font-weight: 600;
  color: rgb(var(--muted) / 1);
  text-transform: uppercase;
  letter-spacing: 0.06em;
  padding: 6px 12px 4px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 8px 12px;
  border: none;
  background: transparent;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.16s ease;
  text-align: left;
}

.nav-item:hover {
  background: rgb(var(--panel-2) / 0.5);
}

.nav-item--active {
  background: rgb(var(--primary) / 0.08);
  border-left: 3px solid rgb(var(--primary) / 1);
  margin-left: -3px;
}

.nav-item--compact {
  align-items: center;
  padding: 8px 12px;
}

.nav-icon {
  font-size: 1rem;
  flex-shrink: 0;
}

.nav-label {
  flex: 1;
  font-size: 0.8125rem;
  font-weight: 500;
  color: rgb(var(--ink) / 1);
}

.nav-badge {
  padding: 2px 8px;
  background: rgb(var(--warn) / 1);
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 600;
  color: white;
}

.nav-count {
  padding: 2px 8px;
  background: rgb(var(--panel-2) / 1);
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 500;
  color: rgb(var(--muted) / 1);
}

.nav-add {
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: rgb(var(--primary) / 1);
  color: white;
  border-radius: 6px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.16s ease;
  flex-shrink: 0;
}

.nav-add:hover {
  background: rgb(var(--primary) / 0.85);
  transform: scale(1.05);
}

.sidebar-panel {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.panel-header {
  display: flex;
  gap: 8px;
  padding: 12px;
  border-bottom: 1px solid rgb(var(--border) / 0.5);
}

.panel-search {
  flex: 1;
  padding: 8px 12px;
  border: 1px solid rgb(var(--border) / 1);
  border-radius: 8px;
  background: rgb(var(--bg) / 1);
  font-size: 0.8125rem;
  color: rgb(var(--ink) / 1);
}

.panel-search::placeholder {
  color: rgb(var(--muted) / 1);
}

.panel-search:focus {
  outline: none;
  border-color: rgb(var(--primary) / 0.5);
}

.panel-add {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: rgb(var(--primary) / 1);
  color: white;
  border-radius: 8px;
  font-size: 1.25rem;
  cursor: pointer;
  transition: all 0.16s ease;
}

.panel-add:hover {
  background: rgb(var(--primary) / 0.9);
}

.activity-list {
  flex: 1;
  overflow-y: auto;
  padding: 8px;
}

.activity-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding: 10px 12px;
  border: none;
  background: transparent;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.16s ease;
  text-align: left;
}

.activity-item:hover {
  background: rgb(var(--panel-2) / 0.5);
}

.activity-item--active {
  background: rgb(var(--primary) / 0.08);
}

.activity-name {
  font-size: 0.8125rem;
  font-weight: 500;
  color: rgb(var(--ink) / 1);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.activity-status {
  font-size: 0.6875rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  padding: 2px 6px;
  border-radius: 4px;
  flex-shrink: 0;
}

.status--draft {
  background: rgb(var(--panel-2) / 1);
  color: rgb(var(--muted) / 1);
}

.status--review {
  background: rgb(var(--warn) / 0.15);
  color: rgb(var(--warn) / 1);
}

.status--active {
  background: rgb(var(--primary) / 0.15);
  color: rgb(var(--primary) / 1);
}

.activity-empty {
  text-align: center;
  padding: 24px 16px;
}

.activity-empty p {
  font-size: 0.875rem;
  color: rgb(var(--muted) / 1);
  margin: 0 0 12px;
}

.create-link {
  border: none;
  background: transparent;
  font-size: 0.875rem;
  color: rgb(var(--primary) / 1);
  cursor: pointer;
  text-decoration: underline;
}
</style>
