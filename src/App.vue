<script setup>
import { onMounted, ref } from 'vue'
import { useAppStore } from './stores/appStore'
import Topbar from './components/app/Topbar.vue'
import ToastContainer from './components/app/ToastContainer.vue'

import NewSidebar from './components/app/NewSidebar.vue'
import NewMainPane from './components/app/NewMainPane.vue'

import Sidebar from './components/app/Sidebar.vue'
import MainPane from './components/app/MainPane.vue'

const store = useAppStore()

const useNewUI = ref(true)

onMounted(() => {
  store.init()
})
</script>

<template>
  <div class="app-shell" :class="{ 'app-shell--new': useNewUI }">
    <ToastContainer />
    <Topbar />

    <div class="app-layout">
      <!-- New UI -->
      <template v-if="useNewUI">
        <NewSidebar />

        <div v-if="!store.ready" class="loading-state">
          <div class="loading-content">
            <h2 class="loading-title">Loading workspace...</h2>
            <p class="loading-text">Opening local database and loading data.</p>

            <div v-if="store.lastError" class="loading-error">
              <pre><code>{{ String(store.lastError) }}</code></pre>
              <button class="c-btn c-btn-secondary" @click="store.hardResetWorkspace">
                Reset local workspace
              </button>
            </div>
          </div>
        </div>

        <NewMainPane v-else />
      </template>

      <!-- Legacy UI (for fallback) -->
      <template v-else>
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
      </template>
    </div>
  </div>
</template>

<style scoped>
.app-shell {
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
}

.app-layout {
  display: flex;
  flex: 1;
  overflow: hidden;
}

.loading-state {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgb(var(--bg) / 1);
}

.loading-content {
  text-align: center;
  max-width: 400px;
  padding: 40px;
}

.loading-title {
  font-family: var(--font-serif);
  font-size: 1.25rem;
  font-weight: 500;
  color: rgb(var(--ink) / 1);
  margin: 0 0 8px;
}

.loading-text {
  font-size: 0.9375rem;
  color: rgb(var(--muted) / 1);
  margin: 0;
}

.loading-error {
  margin-top: 24px;
  padding: 16px;
  background: rgb(var(--warn) / 0.05);
  border: 1px solid rgb(var(--warn) / 0.3);
  border-radius: 12px;
}

.loading-error pre {
  margin: 0 0 12px;
  font-size: 0.8125rem;
  color: rgb(var(--warn) / 1);
  white-space: pre-wrap;
  word-break: break-all;
}

.loading-actions {
  margin-top: 18px;
  display: flex;
  justify-content: center;
}
</style>
