<script setup>
import { useStore } from '../stores/store'

const store = useStore()

function handleExport() {
  store.downloadAuditBundle()
}

function handleReset() {
  if (confirm('Reset all local data for this demo?')) store.resetAll()
}
</script>

<template>
  <header class="header">
    <div class="header-content">
      <div class="header-left">
        <h1 class="header-title">Copperleaf Audit Desk</h1>
        <p class="header-subtitle">GDPR Review Assistant</p>
      </div>

      <div class="header-actions">
        <button class="btn btn-secondary" @click="handleExport">Export</button>

        <button class="btn btn-secondary" @click="handleReset">Reset</button>
      </div>
    </div>
  </header>
</template>

<style scoped>
.header {
  background-color: rgb(var(--panel) / 1);
  border-bottom: 1px solid rgb(var(--border) / 1);
  padding: 16px 24px;
  position: sticky;
  top: 0;
  z-index: 100;
}

.header-content {
  max-width: 1920px;
  margin: 0 auto;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-left {
  display: flex;
  flex-direction: column;
}

.header-title {
  font-family: 'Fraunces', serif;
  font-size: 1.5rem;
  font-weight: 600;
  color: rgb(var(--ink) / 1);
  margin: 0;
  letter-spacing: -0.02em;
}

.header-subtitle {
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.875rem;
  color: rgb(var(--muted) / 1);
  margin: 4px 0 0 0;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  border-radius: 12px;
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  border: 1px solid rgb(var(--border) / 1);
  background-color: transparent;
  color: rgb(var(--ink) / 1);
}

.btn:hover {
  background-color: rgb(var(--panel-2) / 1);
}

.btn-secondary {
  background-color: transparent;
  border: 1px solid rgb(var(--border) / 1);
}

.btn-secondary:hover {
  background-color: rgb(var(--panel-2) / 1);
}
</style>
