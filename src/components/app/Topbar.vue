<script setup>
import { computed, ref } from 'vue'
import { useAppStore } from '../../stores/appStore'
import { useToastStore } from '../../stores/toastStore'
import { downloadJson } from '../../lib/ui/download'

const store = useAppStore()
const toast = useToastStore()
const fileInput = ref(null)
const importing = ref(false)

const roleLabel = computed(() => store.actor?.role || 'viewer')

async function doExport() {
  const obj = await store.exportWorkspaceObject()
  const date = new Date().toISOString().slice(0, 10)
  downloadJson(`copperleaf-workspace-${date}.json`, obj)
  toast.success('Workspace exported')
}

function triggerImport() {
  fileInput.value?.click()
}

async function handleFileSelect(event) {
  const file = event.target.files?.[0]
  if (!file) return

  importing.value = true
  try {
    const text = await file.text()
    const obj = JSON.parse(text)
    const ok = await store.replaceWorkspaceFromObject(obj)
    if (ok) {
      toast.success('Import complete')
    } else {
      toast.error('Import failed - check console for details')
    }
  } catch (e) {
    toast.error('Import error: ' + (e?.message || e))
  } finally {
    importing.value = false
    if (fileInput.value) fileInput.value.value = ''
  }
}

async function doReset() {
  if (!confirm('Reset and delete all local workspace data?')) return
  await store.hardResetWorkspace()
}
</script>

<template>
  <header class="c-topbar">
    <div class="c-topbar-inner">
      <div class="c-brand">
        <h1 class="c-brand-title">Copperleaf Audit Desk</h1>
        <p class="c-brand-subtitle">RoPA register with versioned operations</p>
      </div>

      <div class="c-topbar-actions">
        <span class="c-badge">role: {{ roleLabel }}</span>
        <input
          ref="fileInput"
          type="file"
          accept=".json"
          style="display: none"
          @change="handleFileSelect"
        />
        <button class="c-btn c-btn-secondary" :disabled="importing" @click="triggerImport">
          {{ importing ? 'Importing...' : 'Import' }}
        </button>
        <button class="c-btn c-btn-primary" @click="doExport">Export</button>
        <button class="c-btn c-btn-quiet" @click="doReset">Reset</button>
      </div>
    </div>
  </header>
</template>
