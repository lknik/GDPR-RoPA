<script setup>
import { computed, ref } from 'vue'
import { useAppStore } from '../../../stores/appStore'
import { readFileText } from '../../../lib/ui/file'

const store = useAppStore()

const importName = ref('')
const importStatus = ref(null)
const formatHint = ref('auto')
const search = ref('')

const activeLibraryId = computed(() => store.settings.activeRequirementLibraryId)

const activeRequirements = computed(() => {
  const q = search.value.trim().toLowerCase()
  const list = store.requirements.filter(r => r.library_id === activeLibraryId.value)
  if (!q) return list
  return list.filter(r => (r.id || '').toLowerCase().includes(q) || (r.requirement_text || '').toLowerCase().includes(q))
})

async function onFileChange(e) {
  importStatus.value = null
  const file = e.target.files?.[0]
  if (!file) return
  const text = await readFileText(file)
  const res = await store.importRequirementLibraryFromText({
    name: importName.value,
    text,
    filename: file.name,
    formatHint: formatHint.value === 'auto' ? undefined : formatHint.value
  })
  importStatus.value = res.ok ? 'Imported.' : res.errors.join('\n')
  e.target.value = ''
}

function setActive(id) {
  store.setActiveRequirementLibrary(id)
}
</script>

<template>
  <div class="c-card">
    <div class="c-card-head">
      <h3 class="c-card-title">Import library</h3>
      <span class="c-kicker">json or jsonl</span>
    </div>

    <div class="c-grid-2">
      <div class="c-field">
        <label class="c-label">Name (optional)</label>
        <input class="c-input" v-model="importName" type="text" placeholder="Eg. GDPR library (draft)" />
      </div>
      <div class="c-field">
        <label class="c-label">Format hint</label>
        <select class="c-select" v-model="formatHint">
          <option value="auto">Auto</option>
          <option value="json">JSON</option>
          <option value="jsonl">JSONL</option>
        </select>
      </div>
    </div>

    <div class="c-row" style="margin-top: 12px">
      <input class="c-input" type="file" accept=".json,.jsonl,application/json,text/plain" @change="onFileChange" />
    </div>

    <div v-if="importStatus" class="c-card" style="margin-top: 12px; background-color: rgb(var(--bg) / 0.6)">
      <pre style="margin: 0"><code>{{ importStatus }}</code></pre>
    </div>
  </div>

  <div class="c-card">
    <div class="c-card-head">
      <h3 class="c-card-title">Libraries</h3>
      <span class="c-badge">{{ store.requirementLibraries.length }}</span>
    </div>

    <div v-if="store.requirementLibraries.length === 0" class="c-empty">
      No imported libraries yet.
    </div>

    <table v-else class="c-table">
      <thead>
        <tr>
          <th>Name</th>
          <th>Items</th>
          <th>Active</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="l in store.requirementLibraries" :key="l.library_id">
          <td>
            <div style="font-weight: 650">{{ l.name }}</div>
            <div class="c-kicker" style="margin-top: 2px">{{ l.library_id }}</div>
          </td>
          <td>{{ l.item_count }}</td>
          <td>
            <button
              class="c-btn c-btn-secondary"
              :style="activeLibraryId === l.library_id ? 'border-color: rgb(var(--primary) / 1)' : ''"
              @click="setActive(l.library_id)"
            >
              {{ activeLibraryId === l.library_id ? 'Active' : 'Set active' }}
            </button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>

  <div class="c-card">
    <div class="c-card-head">
      <h3 class="c-card-title">Active library requirements</h3>
      <span class="c-kicker">{{ activeLibraryId || 'none' }}</span>
    </div>

    <div v-if="!activeLibraryId" class="c-empty">Set an active library to browse requirements.</div>

    <div v-else>
      <div class="c-field" style="margin-bottom: 10px">
        <label class="c-label">Search</label>
        <input class="c-input" v-model="search" type="text" placeholder="Search by ID or text" />
      </div>

      <div v-if="activeRequirements.length === 0" class="c-empty">No requirements.</div>
      <table v-else class="c-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Text</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="r in activeRequirements.slice(0, 200)" :key="r.id">
            <td><code>{{ r.id }}</code></td>
            <td style="line-height: 1.5">{{ r.requirement_text }}</td>
          </tr>
        </tbody>
      </table>
      <p class="c-help" style="margin-top: 10px">Showing up to 200 items in the UI for responsiveness.</p>
    </div>
  </div>
</template>
