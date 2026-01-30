<script setup>
import { computed } from 'vue'
import { useAppStore } from '../../stores/appStore'
import RopaDetail from './details/RopaDetail.vue'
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

const title = computed(() => {
  const a = store.ui.activeArea
  if (a === 'ropa') return 'RoPA detail'
  if (a === 'operations') return 'Operations'
  if (a === 'systems') return 'System/asset'
  if (a === 'catalogs') return 'Catalog'
  if (a === 'review') return 'Review queue'
  if (a === 'reports') return 'Reports'
  if (a === 'risks') return 'Risk register'
  if (a === 'breach') return 'Breach log'
  if (a === 'requirements') return 'Requirement libraries'
  if (a === 'audit') return 'Audit log'
  if (a === 'settings') return 'Settings'
  return 'Workspace'
})

const subtitle = computed(() => {
  const a = store.ui.activeArea
  if (a === 'ropa') return 'Authoritative register entry. Link chains and catalogs, then approve.'
  if (a === 'operations') return 'Add operations and optionally connect data flows (parallel by default).'
  if (a === 'systems') return 'Inventory of systems/assets used by operations.'
  if (a === 'catalogs') return 'Reference catalogs used by RoPA and operations.'
  if (a === 'review') return 'Impact reviews and due reviews.'
  if (a === 'reports') return 'Completeness and governance reporting.'
  if (a === 'risks') return 'Record risk items per processing activity and link to requirements.'
  if (a === 'breach') return 'Record incidents and create linked risks.'
  if (a === 'requirements') return 'Import JSON/JSONL libraries and set active library.'
  if (a === 'audit') return 'Immutable audit log (local).'
  if (a === 'settings') return 'Local policy and actor configuration.'
  return ''
})

const component = computed(() => {
  const a = store.ui.activeArea
  if (a === 'ropa') return RopaDetail
  if (a === 'operations') {
    
    
    
    
    // Keep backward-compat aliases ('operations', 'flows') if present in old state.
    if (store.ui.activeOperations === 'map') return OperationsMapView
    if (store.ui.activeOperations === 'steps' || store.ui.activeOperations === 'operations') return OperationStepDetail
    if (store.ui.activeOperations === 'chains' || store.ui.activeOperations === 'flows') return OperationChainDetail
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
  return ReportsView
})
</script>

<template>
  <main class="c-main">
    <div class="c-main-head">
      <h2 class="c-main-title">{{ title }}</h2>
      <p class="c-main-subtitle">{{ subtitle }}</p>
    </div>
    <div class="c-main-body">
      <component :is="component" />
    </div>
  </main>
</template>
