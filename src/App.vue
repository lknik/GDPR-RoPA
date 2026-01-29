<script setup>
import { onMounted } from 'vue'
import { useAppStore } from './stores/appStore'
import Topbar from './components/app/Topbar.vue'
import Sidebar from './components/app/Sidebar.vue'
import MainPane from './components/app/MainPane.vue'
import ToastContainer from './components/app/ToastContainer.vue'

const store = useAppStore()

onMounted(() => {
  store.init()
})
</script>

<template>
  <div class="c-shell">
    <ToastContainer />
    <Topbar />

    <div class="c-layout">
      <Sidebar />

      <div v-if="!store.ready" class="c-main">
        <div class="c-main-head">
          <h2 class="c-main-title">Loading</h2>
          <p class="c-main-subtitle">Opening local workspace and loading inventories.</p>
        </div>
        <div class="c-main-body">
          <div v-if="store.lastError" class="c-card" style="border-color: rgb(var(--warn) / 1)">
            <pre style="margin: 0"><code>{{ String(store.lastError) }}</code></pre>
            <div class="c-row" style="margin-top: 12px">
              <button class="c-btn c-btn-secondary" @click="store.hardResetWorkspace">Reset local workspace</button>
            </div>
          </div>
          <div v-else class="c-empty">Please wait.</div>
        </div>
      </div>

      <MainPane v-else />
    </div>
  </div>
</template>
