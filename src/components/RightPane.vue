<script setup>
import { computed } from 'vue'
import GapsTab from './modules/GapsTab.vue'
import RequirementsTab from './modules/RequirementsTab.vue'
import RisksTab from './modules/RisksTab.vue'
import ExportTab from './modules/ExportTab.vue'
import RopaModule from './modules/RopaModule.vue'
import BreachModule from './modules/BreachModule.vue'

const props = defineProps({
  activeModule: { type: String, required: true },
  modules: { type: Array, required: true }
})

const moduleComponents = {
  ropa: RopaModule,
  gaps: GapsTab,
  risks: RisksTab,
  breach: BreachModule,
  requirements: RequirementsTab,
  export: ExportTab
}

const activeComponent = computed(() => moduleComponents[props.activeModule] || RopaModule)
const activeLabel = computed(() => {
  const match = props.modules.find(m => m.id === props.activeModule)
  return match?.label || 'Workspace'
})
</script>

<template>
  <main class="right-pane">
    <div class="pane-header">
      <h2 class="pane-title">{{ activeLabel }}</h2>
      <p class="pane-subtitle">Fill in details on the right. Navigate modules on the left.</p>
    </div>

    <div class="pane-content">
      <component :is="activeComponent" />
    </div>
  </main>
</template>

<style scoped>
.right-pane {
  background-color: rgb(var(--bg) / 1);
  display: flex;
  flex-direction: column;
  height: calc(100vh - 65px);
}

.pane-header {
  padding: 24px;
  border-bottom: 1px solid rgb(var(--border) / 1);
}

.pane-title {
  font-family: 'Fraunces', serif;
  font-size: 1.25rem;
  font-weight: 600;
  color: rgb(var(--ink) / 1);
  margin: 0 0 8px 0;
}

.pane-subtitle {
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.875rem;
  color: rgb(var(--muted) / 1);
  margin: 0;
}

.pane-content {
  flex: 1;
  overflow-y: auto;
  padding: 24px;
}

@media (max-width: 1024px) {
  .right-pane {
    height: auto;
  }
}
</style>
