<script setup>
import { computed, ref } from 'vue'
import { useAppStore } from '../../stores/appStore'

import ActivityCreator from './creator/ActivityCreator.vue'
import ActivityDetail from './details/ActivityDetail.vue'
import NeedsAttention from './details/NeedsAttention.vue'
import ComplianceOverview from './details/ComplianceOverview.vue'

import OperationsMapView from './details/OperationsMapView.vue'
import OperationStepDetail from './details/OperationStepDetail.vue'
import OperationChainDetail from './details/OperationChainDetail.vue'
import SystemDetail from './details/SystemDetail.vue'
import CatalogDetail from './details/CatalogDetail.vue'
import ReviewQueue from './details/ReviewQueue.vue'
import ReportsView from './details/ReportsView.vue'
import RiskRegisterView from './details/RiskRegisterView.vue'
import BreachLogView from './details/BreachLogView.vue'
import RequirementsView from './details/RequirementsView.vue'
import AuditLogView from './details/AuditLogView.vue'
import SettingsView from './details/SettingsView.vue'

const store = useAppStore()

const showHeader = computed(() => {
  const a = store.ui.activeArea
  
  if (['creator', 'ropa', 'attention', 'overview'].includes(a)) return false
  return true
})

const title = computed(() => {
  const a = store.ui.activeArea
  if (a === 'operations') return 'Operations'
  if (a === 'systems') return 'Systems & Assets'
  if (a === 'catalogs') return 'Catalogs'
  if (a === 'review') return 'Review Queue'
  if (a === 'reports') return 'Reports'
  if (a === 'risks') return 'Risk Register'
  if (a === 'breach') return 'Breach Log'
  if (a === 'requirements') return 'Requirements Library'
  if (a === 'audit') return 'Activity Log'
  if (a === 'settings') return 'Settings'
  return 'Workspace'
})

const subtitle = computed(() => {
  const a = store.ui.activeArea
  if (a === 'operations') return 'Define how data flows through your processing activities'
  if (a === 'systems') return 'Inventory of systems and assets'
  if (a === 'catalogs') return 'Reference data for activities'
  if (a === 'review') return 'Impact and due reviews'
  if (a === 'reports') return 'Compliance reporting'
  if (a === 'risks') return 'Risk items linked to activities'
  if (a === 'breach') return 'Incident records'
  if (a === 'requirements') return 'Imported compliance libraries'
  if (a === 'audit') return 'Immutable event log'
  if (a === 'settings') return 'Workspace configuration'
  return ''
})

const component = computed(() => {
  const a = store.ui.activeArea

  
  if (a === 'creator') return ActivityCreator
  if (a === 'ropa') return ActivityDetail
  if (a === 'attention') return NeedsAttention
  if (a === 'overview') return ComplianceOverview

  
  if (a === 'operations') {
    if (store.ui.activeOperations === 'map') return OperationsMapView
    if (store.ui.activeOperations === 'steps') return OperationStepDetail
    if (store.ui.activeOperations === 'chains') return OperationChainDetail
    return OperationsMapView
  }
  if (a === 'systems') return SystemDetail
  if (a === 'catalogs') return CatalogDetail
  if (a === 'review') return ReviewQueue
  if (a === 'reports') return ReportsView
  if (a === 'risks') return RiskRegisterView
  if (a === 'breach') return BreachLogView
  if (a === 'requirements') return RequirementsView
  if (a === 'audit') return AuditLogView
  if (a === 'settings') return SettingsView

  return ComplianceOverview
})

function handleCreatorComplete(ropa) {
  store.select('ropa_id', ropa.ropa_id)
  store.setActiveArea('ropa')
}

function handleCreatorCancel() {
  store.setActiveArea('ropa')
}
</script>

<template>
  <main class="main-pane">
    <template v-if="showHeader">
      <div class="main-header">
        <h1 class="main-title">{{ title }}</h1>
        <p v-if="subtitle" class="main-subtitle">{{ subtitle }}</p>
      </div>
    </template>

    <div class="main-body" :class="{ 'main-body--full': !showHeader }">
      <component
        :is="component"
        @complete="handleCreatorComplete"
        @cancel="handleCreatorCancel"
      />
    </div>
  </main>
</template>

<style scoped>
.main-pane {
  flex: 1;
  display: flex;
  flex-direction: column;
  height: 100%;
  background: rgb(var(--bg) / 1);
  overflow: hidden;
}

.main-header {
  padding: 20px 24px;
  border-bottom: 1px solid rgb(var(--border) / 1);
  background: rgb(var(--panel) / 1);
}

.main-title {
  font-family: var(--font-serif);
  font-size: 1.25rem;
  font-weight: 500;
  color: rgb(var(--ink) / 1);
  margin: 0 0 4px;
}

.main-subtitle {
  font-size: 0.875rem;
  color: rgb(var(--muted) / 1);
  margin: 0;
}

.main-body {
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
}

.main-body--full {
  
}

.main-body > * {
  flex: 1;
  min-height: 0;
}
</style>
