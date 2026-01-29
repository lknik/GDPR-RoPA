<script setup>
import { computed, watch } from 'vue'
import { useAppStore } from '../../../stores/appStore'

const store = useAppStore()

const catalogType = computed(() => store.ui.activeCatalog)

const entity = computed(() => {
  if (catalogType.value === 'parties') return store.ui.selected.party_id ? store.partyById[store.ui.selected.party_id] : null
  if (catalogType.value === 'transfers') return store.ui.selected.transfer_id ? store.transferById[store.ui.selected.transfer_id] : null
  if (catalogType.value === 'retention') return store.ui.selected.retention_id ? store.retentionById[store.ui.selected.retention_id] : null
  if (catalogType.value === 'controls') return store.ui.selected.control_id ? store.controlById[store.ui.selected.control_id] : null
  if (catalogType.value === 'taxonomy') {
    const id = store.ui.selected.taxonomy_id
    return id ? store.taxonomy.find(t => t.taxonomy_id === id) : null
  }
  if (catalogType.value === 'dpia') {
    const id = store.ui.selected.dpia_id
    return id ? store.dpiaRegister.find(d => d.dpia_id === id) : null
  }
  return null
})

watch(
  () => catalogType.value,
  () => {
    if (catalogType.value === 'parties' && !store.ui.selected.party_id && store.parties.length > 0) store.select('party_id', store.parties[0].party_id)
    if (catalogType.value === 'transfers' && !store.ui.selected.transfer_id && store.transferCatalog.length > 0) store.select('transfer_id', store.transferCatalog[0].transfer_id)
    if (catalogType.value === 'retention' && !store.ui.selected.retention_id && store.retentionCatalog.length > 0) store.select('retention_id', store.retentionCatalog[0].retention_id)
    if (catalogType.value === 'controls' && !store.ui.selected.control_id && store.controlsCatalog.length > 0) store.select('control_id', store.controlsCatalog[0].control_id)
    if (catalogType.value === 'taxonomy' && !store.ui.selected.taxonomy_id && store.taxonomy.length > 0) store.select('taxonomy_id', store.taxonomy[0].taxonomy_id)
    if (catalogType.value === 'dpia' && !store.ui.selected.dpia_id && store.dpiaRegister.length > 0) store.select('dpia_id', store.dpiaRegister[0].dpia_id)
  },
  { immediate: true }
)

function update(patch, summary) {
  if (!entity.value) return
  const t = catalogType.value
  if (t === 'parties') return store.updateParty(entity.value.party_id, patch, { summary })
  if (t === 'transfers') return store.updateTransfer(entity.value.transfer_id, patch, { summary })
  if (t === 'retention') return store.updateRetentionRule(entity.value.retention_id, patch, { summary })
  if (t === 'controls') return store.updateControl(entity.value.control_id, patch, { summary })
  if (t === 'taxonomy') return store.updateTaxonomyNode(entity.value.taxonomy_id, patch, { summary })
  if (t === 'dpia') return store.updateDpiaRef(entity.value.dpia_id, patch, { summary })
}

const title = computed(() => {
  if (catalogType.value === 'parties') return 'Party'
  if (catalogType.value === 'transfers') return 'Transfer'
  if (catalogType.value === 'retention') return 'Retention rule'
  if (catalogType.value === 'controls') return 'Control'
  if (catalogType.value === 'taxonomy') return 'Taxonomy'
  if (catalogType.value === 'dpia') return 'DPIA'
  return 'Catalog'
})
</script>

<template>
  <div v-if="!entity" class="c-empty">Select a catalog item.</div>

  <div v-else class="c-card">
    <div class="c-card-head">
      <h3 class="c-card-title">{{ title }}</h3>
      <span class="c-badge">{{ entity.status || 'active' }}</span>
    </div>

    <template v-if="catalogType === 'parties'">
      <div class="c-grid-2">
        <div class="c-field">
          <label class="c-label">Party ID</label>
          <input class="c-input" :value="entity.party_id" type="text" disabled />
        </div>
        <div class="c-field">
          <label class="c-label">Type</label>
          <select class="c-select" :value="entity.party_type" @change="update({ party_type: $event.target.value }, 'Updated party type')">
            <option value="controller">controller</option>
            <option value="processor">processor</option>
            <option value="sub_processor">sub-processor</option>
            <option value="recipient">recipient</option>
            <option value="vendor">vendor</option>
          </select>
        </div>
      </div>

      <div class="c-field">
        <label class="c-label">Name</label>
        <input class="c-input" :value="entity.name" type="text" @input="update({ name: $event.target.value }, 'Updated party name')" />
      </div>
      <div class="c-field">
        <label class="c-label">Notes</label>
        <textarea class="c-textarea" :value="entity.notes" rows="4" @input="update({ notes: $event.target.value }, 'Updated party notes')"></textarea>
      </div>
    </template>

    <template v-else-if="catalogType === 'transfers'">
      <div class="c-field">
        <label class="c-label">Transfer ID</label>
        <input class="c-input" :value="entity.transfer_id" type="text" disabled />
      </div>
      <div class="c-grid-2">
        <div class="c-field">
          <label class="c-label">Name</label>
          <input class="c-input" :value="entity.name" type="text" @input="update({ name: $event.target.value }, 'Updated transfer name')" />
        </div>
        <div class="c-field">
          <label class="c-label">Destination</label>
          <input class="c-input" :value="entity.destination" type="text" @input="update({ destination: $event.target.value }, 'Updated destination')" />
        </div>
      </div>
      <div class="c-grid-2">
        <div class="c-field">
          <label class="c-label">Mechanism</label>
          <input class="c-input" :value="entity.mechanism" type="text" @input="update({ mechanism: $event.target.value }, 'Updated mechanism')" />
        </div>
        <div class="c-field">
          <label class="c-label">Location</label>
          <input class="c-input" :value="entity.location" type="text" @input="update({ location: $event.target.value }, 'Updated location')" />
        </div>
      </div>
      <div class="c-field">
        <label class="c-label">Notes</label>
        <textarea class="c-textarea" :value="entity.notes" rows="4" @input="update({ notes: $event.target.value }, 'Updated transfer notes')"></textarea>
      </div>
    </template>

    <template v-else-if="catalogType === 'retention'">
      <div class="c-field">
        <label class="c-label">Retention ID</label>
        <input class="c-input" :value="entity.retention_id" type="text" disabled />
      </div>
      <div class="c-field">
        <label class="c-label">Name</label>
        <input class="c-input" :value="entity.name" type="text" @input="update({ name: $event.target.value }, 'Updated retention name')" />
      </div>
      <div class="c-field">
        <label class="c-label">Rule</label>
        <textarea class="c-textarea" :value="entity.rule" rows="4" @input="update({ rule: $event.target.value }, 'Updated retention rule')"></textarea>
      </div>
      <div class="c-field">
        <label class="c-label">Trigger</label>
        <input class="c-input" :value="entity.trigger" type="text" @input="update({ trigger: $event.target.value }, 'Updated trigger')" />
      </div>
    </template>

    <template v-else-if="catalogType === 'controls'">
      <div class="c-field">
        <label class="c-label">Control ID</label>
        <input class="c-input" :value="entity.control_id" type="text" disabled />
      </div>
      <div class="c-grid-2">
        <div class="c-field">
          <label class="c-label">Name</label>
          <input class="c-input" :value="entity.name" type="text" @input="update({ name: $event.target.value }, 'Updated control name')" />
        </div>
        <div class="c-field">
          <label class="c-label">Control ref</label>
          <input class="c-input" :value="entity.control_ref" type="text" @input="update({ control_ref: $event.target.value }, 'Updated control ref')" />
        </div>
      </div>
      <div class="c-field">
        <label class="c-label">Description</label>
        <textarea class="c-textarea" :value="entity.description" rows="4" @input="update({ description: $event.target.value }, 'Updated control description')"></textarea>
      </div>
    </template>

    <template v-else-if="catalogType === 'taxonomy'">
      <div class="c-field">
        <label class="c-label">Taxonomy ID</label>
        <input class="c-input" :value="entity.taxonomy_id" type="text" disabled />
      </div>
      <div class="c-grid-2">
        <div class="c-field">
          <label class="c-label">Type</label>
          <select class="c-select" :value="entity.taxonomy_type" @change="update({ taxonomy_type: $event.target.value }, 'Updated taxonomy type')">
            <option value="data_subject_category">data_subject_category</option>
            <option value="personal_data_category">personal_data_category</option>
            <option value="special_category">special_category</option>
            <option value="criminal_data">criminal_data</option>
          </select>
        </div>
        <div class="c-field">
          <label class="c-label">Label</label>
          <input class="c-input" :value="entity.label" type="text" @input="update({ label: $event.target.value }, 'Updated taxonomy label')" />
        </div>
      </div>
      <div class="c-field">
        <label class="c-label">Parent ID</label>
        <input class="c-input" :value="entity.parent_id || ''" type="text" @input="update({ parent_id: $event.target.value || null }, 'Updated taxonomy parent')" />
      </div>
    </template>

    <template v-else-if="catalogType === 'dpia'">
      <div class="c-field">
        <label class="c-label">DPIA ID</label>
        <input class="c-input" :value="entity.dpia_id" type="text" disabled />
      </div>
      <div class="c-field">
        <label class="c-label">Name</label>
        <input class="c-input" :value="entity.name" type="text" @input="update({ name: $event.target.value }, 'Updated DPIA name')" />
      </div>
      <div class="c-grid-2">
        <div class="c-field">
          <label class="c-label">Assessed at (ISO)</label>
          <input class="c-input" :value="entity.assessed_at || ''" type="text" @input="update({ assessed_at: $event.target.value || null }, 'Updated assessed_at')" />
        </div>
        <div class="c-field">
          <label class="c-label">Approved at (ISO)</label>
          <input class="c-input" :value="entity.approved_at || ''" type="text" @input="update({ approved_at: $event.target.value || null }, 'Updated approved_at')" />
        </div>
      </div>
      <div class="c-field">
        <label class="c-label">Outcome</label>
        <input class="c-input" :value="entity.outcome" type="text" @input="update({ outcome: $event.target.value }, 'Updated outcome')" />
      </div>
      <div class="c-field">
        <label class="c-label">Notes</label>
        <textarea class="c-textarea" :value="entity.notes" rows="4" @input="update({ notes: $event.target.value }, 'Updated notes')"></textarea>
      </div>
    </template>
  </div>
</template>
