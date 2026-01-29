<script setup>
import { computed, watch } from 'vue'
import { useAppStore } from '../../../stores/appStore'

const store = useAppStore()

const selectedId = computed(() => store.ui.selected.system_asset_id)
const system = computed(() => (selectedId.value ? store.systemById[selectedId.value] : null))

const usedBySteps = computed(() => {
  if (!system.value) return []
  const id = system.value.system_asset_id
  const out = []
  for (const step of store.operationSteps) {
    const vId = step.active_version_id
    const v = vId ? store.stepVersionById[vId] : null
    const p = v?.payload
    if (!p) continue
    if (p.executing_system_ref === id || p.storage_location_ref === id) out.push(step)
  }
  return out
})

const usedByRopas = computed(() => {
  if (!system.value) return []
  const id = system.value.system_asset_id
  return store.ropaEntries.filter(r => (store.derivedByRopaId[r.ropa_id]?.systems || []).includes(id))
})

watch(
  () => store.systemAssets.length,
  () => {
    if (!store.ui.selected.system_asset_id && store.systemAssets.length > 0) {
      store.select('system_asset_id', store.systemAssets[0].system_asset_id)
    }
  },
  { immediate: true }
)

function update(patch, summary) {
  if (!system.value) return
  store.updateSystemAsset(system.value.system_asset_id, patch, { summary })
}
</script>

<template>
  <div v-if="!system" class="c-empty">Select a system/asset.</div>

  <div v-else class="c-card">
    <div class="c-card-head">
      <h3 class="c-card-title">System/Asset</h3>
      <span class="c-badge">{{ system.status }}</span>
    </div>

    <div class="c-grid-2">
      <div class="c-field">
        <label class="c-label">System ID</label>
        <input class="c-input" :value="system.system_asset_id" type="text" disabled />
      </div>

      <div class="c-field">
        <label class="c-label">Type</label>
        <select class="c-select" :value="system.asset_type" @change="update({ asset_type: $event.target.value }, 'Updated asset type')">
          <option value="application">application</option>
          <option value="service">service</option>
          <option value="database">database</option>
          <option value="bucket">bucket</option>
          <option value="endpoint">endpoint</option>
          <option value="other">other</option>
        </select>
      </div>
    </div>

    <div class="c-field">
      <label class="c-label">Name</label>
      <input class="c-input" :value="system.name" type="text" @input="update({ name: $event.target.value }, 'Updated system name')" />
    </div>

    <div class="c-field">
      <label class="c-label">Description</label>
      <textarea class="c-textarea" :value="system.description" rows="4" @input="update({ description: $event.target.value }, 'Updated system description')"></textarea>
    </div>
  </div>

  <div v-if="system" class="c-card">
    <div class="c-card-head">
      <h3 class="c-card-title">Linkage</h3>
      <span class="c-kicker">derived</span>
    </div>

    <div class="c-grid-2">
      <div>
        <div class="c-row" style="justify-content: space-between">
          <span class="c-badge">steps: {{ usedBySteps.length }}</span>
        </div>
        <div v-if="usedBySteps.length === 0" class="c-empty" style="margin-top: 10px">No active steps reference this system.</div>
        <table v-else class="c-table" style="margin-top: 10px">
          <thead>
            <tr>
              <th>Step</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="s in usedBySteps" :key="s.operation_step_id" style="cursor: pointer" @click="store.setActiveArea('operations'); store.ui.activeOperations = 'steps'; store.select('operation_step_id', s.operation_step_id)">
              <td>{{ s.title || s.operation_step_id }}</td>
              <td><span class="c-badge">{{ s.status }}</span></td>
            </tr>
          </tbody>
        </table>
      </div>

      <div>
        <div class="c-row" style="justify-content: space-between">
          <span class="c-badge">ropas: {{ usedByRopas.length }}</span>
        </div>
        <div v-if="usedByRopas.length === 0" class="c-empty" style="margin-top: 10px">No linked RoPAs currently use this system via active operations.</div>
        <table v-else class="c-table" style="margin-top: 10px">
          <thead>
            <tr>
              <th>RoPA</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="r in usedByRopas" :key="r.ropa_id" style="cursor: pointer" @click="store.setActiveArea('ropa'); store.select('ropa_id', r.ropa_id)">
              <td>{{ r.name || r.ropa_id }}</td>
              <td><span class="c-badge">{{ r.status }}</span></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
