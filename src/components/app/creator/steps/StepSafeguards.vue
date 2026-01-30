<script setup>
import { inject, computed } from 'vue'

const activity = inject('creatorActivity')
const store = inject('creatorStore')

const retentionCatalog = computed(() => store.retentionCatalog || [])
const controlsCatalog = computed(() => store.controlsCatalog || [])
const transferCatalog = computed(() => store.transferCatalog || [])

function toggleRetention(id) {
  const index = activity.retention.refs.indexOf(id)
  if (index >= 0) {
    activity.retention.refs.splice(index, 1)
  } else {
    activity.retention.refs.push(id)
  }
  activity.retention.status = activity.retention.refs.length > 0 ? 'some' : 'unknown'
}

function toggleControl(id) {
  const index = activity.security.refs.indexOf(id)
  if (index >= 0) {
    activity.security.refs.splice(index, 1)
  } else {
    activity.security.refs.push(id)
  }
}

function toggleTransfer(id) {
  const index = activity.transfers.refs.indexOf(id)
  if (index >= 0) {
    activity.transfers.refs.splice(index, 1)
  } else {
    activity.transfers.refs.push(id)
  }
}

const commonControls = [
  { id: 'encryption_transit', label: 'Encrypted in transit' },
  { id: 'encryption_rest', label: 'Encrypted at rest' },
  { id: 'access_control', label: 'Access controls' },
  { id: 'audit_logging', label: 'Audit logging' },
  { id: 'backup', label: 'Regular backups' },
  { id: 'pseudonymization', label: 'Pseudonymization' }
]

const selectedCommonControls = computed({
  get() {
    return commonControls.filter(c => activity.security.refs.includes(c.id)).map(c => c.id)
  },
  set() {}
})

function toggleCommonControl(id) {
  const index = activity.security.refs.indexOf(id)
  if (index >= 0) {
    activity.security.refs.splice(index, 1)
  } else {
    activity.security.refs.push(id)
  }
}
</script>

<template>
  <div class="step-safeguards">
    <div class="step-intro">
      <h2 class="step-title">How do you protect this data?</h2>
      <p class="step-description">
        Document the safeguards in place: retention periods, security measures, and any international transfers.
      </p>
    </div>

    <div class="form-section">
      <div class="field">
        <label class="field-label">How long do you keep this data?</label>
        <p class="field-help">
          Select applicable retention rules from your catalog, or note that this needs to be determined.
        </p>

        <div v-if="retentionCatalog.length > 0" class="catalog-list">
          <button
            v-for="rule in retentionCatalog"
            :key="rule.retention_id"
            class="catalog-item"
            :class="{ 'catalog-item--selected': activity.retention.refs.includes(rule.retention_id) }"
            @click="toggleRetention(rule.retention_id)"
            type="button"
          >
            <span class="catalog-item-checkbox">
              <svg v-if="activity.retention.refs.includes(rule.retention_id)" width="12" height="12" viewBox="0 0 12 12" fill="none">
                <path d="M2.5 6L5 8.5L9.5 3.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </span>
            <span class="catalog-item-name">{{ rule.name || rule.retention_id }}</span>
            <span v-if="rule.rule" class="catalog-item-detail">{{ rule.rule }}</span>
          </button>
        </div>

        <div v-else class="empty-catalog">
          <p>No retention rules in catalog yet.</p>
          <p class="empty-hint">You can add retention rules from the Catalogs section, or set this later.</p>
        </div>

        <div class="status-row">
          <label class="radio-label">
            <input
              type="radio"
              v-model="activity.retention.status"
              value="unknown"
            />
            <span>Retention period not yet determined</span>
          </label>
        </div>
      </div>
    </div>

    <div class="form-section">
      <div class="field">
        <label class="field-label">Security measures in place</label>
        <p class="field-help">
          Select the technical and organizational measures that protect this data.
        </p>

        <div class="control-grid">
          <button
            v-for="control in commonControls"
            :key="control.id"
            class="control-chip"
            :class="{ 'control-chip--selected': activity.security.refs.includes(control.id) }"
            @click="toggleCommonControl(control.id)"
            type="button"
          >
            <span class="control-checkbox">
              <svg v-if="activity.security.refs.includes(control.id)" width="12" height="12" viewBox="0 0 12 12" fill="none">
                <path d="M2.5 6L5 8.5L9.5 3.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </span>
            {{ control.label }}
          </button>
        </div>

        <div v-if="controlsCatalog.length > 0" class="catalog-section">
          <span class="catalog-section-label">From your controls catalog:</span>
          <div class="catalog-list catalog-list--compact">
            <button
              v-for="control in controlsCatalog"
              :key="control.control_id"
              class="catalog-item catalog-item--compact"
              :class="{ 'catalog-item--selected': activity.security.refs.includes(control.control_id) }"
              @click="toggleControl(control.control_id)"
              type="button"
            >
              <span class="catalog-item-checkbox">
                <svg v-if="activity.security.refs.includes(control.control_id)" width="12" height="12" viewBox="0 0 12 12" fill="none">
                  <path d="M2.5 6L5 8.5L9.5 3.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </span>
              <span class="catalog-item-name">{{ control.name || control.control_id }}</span>
            </button>
          </div>
        </div>
      </div>
    </div>

    <div class="form-section">
      <div class="field">
        <label class="field-label">Is this data transferred outside the EU/EEA?</label>
        <p class="field-help">
          International transfers require appropriate safeguards under GDPR Chapter V.
        </p>

        <div class="status-options">
          <label class="radio-label">
            <input
              type="radio"
              v-model="activity.transfers.flag"
              value="no"
            />
            <span>No - all processing within EU/EEA</span>
          </label>
          <label class="radio-label">
            <input
              type="radio"
              v-model="activity.transfers.flag"
              value="yes"
            />
            <span>Yes - data is transferred internationally</span>
          </label>
          <label class="radio-label">
            <input
              type="radio"
              v-model="activity.transfers.flag"
              value="unknown"
            />
            <span>I need to check</span>
          </label>
        </div>

        <div v-if="activity.transfers.flag === 'yes' && transferCatalog.length > 0" class="transfer-section">
          <span class="catalog-section-label">Select applicable transfer mechanisms:</span>
          <div class="catalog-list">
            <button
              v-for="transfer in transferCatalog"
              :key="transfer.transfer_id"
              class="catalog-item"
              :class="{ 'catalog-item--selected': activity.transfers.refs.includes(transfer.transfer_id) }"
              @click="toggleTransfer(transfer.transfer_id)"
              type="button"
            >
              <span class="catalog-item-checkbox">
                <svg v-if="activity.transfers.refs.includes(transfer.transfer_id)" width="12" height="12" viewBox="0 0 12 12" fill="none">
                  <path d="M2.5 6L5 8.5L9.5 3.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </span>
              <span class="catalog-item-name">{{ transfer.name || transfer.transfer_id }}</span>
              <span v-if="transfer.mechanism" class="catalog-item-detail">{{ transfer.mechanism }}</span>
            </button>
          </div>
        </div>

        <div v-if="activity.transfers.flag === 'yes' && transferCatalog.length === 0" class="empty-catalog">
          <p>No transfer mechanisms in catalog yet.</p>
          <p class="empty-hint">You can add transfer records from the Catalogs section.</p>
        </div>
      </div>
    </div>

    <div class="form-section form-section--optional">
      <div class="section-header">
        <span class="section-title">Additional governance (optional)</span>
      </div>

      <div class="field-row">
        <div class="field">
          <label class="field-label">Data volume</label>
          <select v-model="activity.dataVolumeScale" class="c-select">
            <option value="unknown">Not assessed</option>
            <option value="low">Low</option>
            <option value="med">Medium</option>
            <option value="high">High</option>
          </select>
        </div>

        <div class="field">
          <label class="field-label">Processing frequency</label>
          <select v-model="activity.frequency" class="c-select">
            <option value="unknown">Not assessed</option>
            <option value="continuous">Continuous</option>
            <option value="daily">Daily</option>
            <option value="ad_hoc">Ad hoc</option>
          </select>
        </div>
      </div>

      <div class="field">
        <label class="field-label">DPIA required?</label>
        <div class="status-options status-options--inline">
          <label class="radio-label">
            <input type="radio" v-model="activity.dpiaRequired.flag" value="no" />
            <span>No</span>
          </label>
          <label class="radio-label">
            <input type="radio" v-model="activity.dpiaRequired.flag" value="yes" />
            <span>Yes</span>
          </label>
          <label class="radio-label">
            <input type="radio" v-model="activity.dpiaRequired.flag" value="unknown" />
            <span>To be determined</span>
          </label>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.step-safeguards {
  max-width: 700px;
  margin: 0 auto;
}

.step-intro {
  margin-bottom: 32px;
}

.step-title {
  font-family: var(--font-serif);
  font-size: 1.25rem;
  font-weight: 500;
  color: rgb(var(--ink) / 1);
  margin: 0 0 8px;
}

.step-description {
  font-size: 0.9375rem;
  color: rgb(var(--muted) / 1);
  margin: 0;
  line-height: 1.5;
}

.form-section {
  margin-bottom: 28px;
}

.form-section--optional {
  padding: 20px;
  background: rgb(var(--panel) / 0.5);
  border: 1px dashed rgb(var(--border) / 1);
  border-radius: 14px;
}

.section-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}

.section-title {
  font-size: 0.875rem;
  font-weight: 600;
  color: rgb(var(--ink) / 1);
}

.field {
  margin-bottom: 16px;
}

.field:last-child {
  margin-bottom: 0;
}

.field-label {
  display: block;
  font-size: 0.9375rem;
  font-weight: 500;
  color: rgb(var(--ink) / 1);
  margin-bottom: 4px;
}

.field-help {
  font-size: 0.8125rem;
  color: rgb(var(--muted) / 1);
  margin: 0 0 12px;
  line-height: 1.4;
}

.field-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.catalog-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 12px;
}

.catalog-list--compact {
  flex-direction: row;
  flex-wrap: wrap;
}

.catalog-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 14px;
  border: 1px solid rgb(var(--border) / 1);
  border-radius: 10px;
  background: rgb(var(--bg) / 1);
  cursor: pointer;
  transition: all 0.16s ease;
  text-align: left;
}

.catalog-item--compact {
  padding: 8px 12px;
}

.catalog-item:hover {
  border-color: rgb(var(--primary) / 0.5);
  background: rgb(var(--panel) / 1);
}

.catalog-item--selected {
  border-color: rgb(var(--primary) / 1);
  background: rgb(var(--primary) / 0.05);
}

.catalog-item-checkbox {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  border: 1px solid rgb(var(--border) / 1);
  border-radius: 4px;
  background: rgb(var(--bg) / 1);
  flex-shrink: 0;
}

.catalog-item--selected .catalog-item-checkbox {
  border-color: rgb(var(--primary) / 1);
  background: rgb(var(--primary) / 1);
  color: white;
}

.catalog-item-name {
  flex: 1;
  font-size: 0.875rem;
  font-weight: 500;
  color: rgb(var(--ink) / 1);
}

.catalog-item-detail {
  font-size: 0.8125rem;
  color: rgb(var(--muted) / 1);
}

.empty-catalog {
  padding: 16px;
  background: rgb(var(--panel) / 0.5);
  border: 1px dashed rgb(var(--border) / 1);
  border-radius: 10px;
  text-align: center;
  margin-bottom: 12px;
}

.empty-catalog p {
  margin: 0;
  font-size: 0.875rem;
  color: rgb(var(--muted) / 1);
}

.empty-hint {
  margin-top: 4px !important;
  font-size: 0.8125rem !important;
}

.status-row {
  margin-top: 8px;
}

.status-options {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.status-options--inline {
  flex-direction: row;
  gap: 20px;
}

.radio-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.875rem;
  color: rgb(var(--ink) / 1);
  cursor: pointer;
}

.radio-label input {
  width: 16px;
  height: 16px;
  accent-color: rgb(var(--primary) / 1);
}

.control-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  margin-bottom: 16px;
}

.control-chip {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  border: 1px solid rgb(var(--border) / 1);
  border-radius: 10px;
  background: rgb(var(--bg) / 1);
  font-size: 0.8125rem;
  color: rgb(var(--ink) / 1);
  cursor: pointer;
  transition: all 0.16s ease;
  text-align: left;
}

.control-chip:hover {
  border-color: rgb(var(--primary) / 0.5);
  background: rgb(var(--panel) / 1);
}

.control-chip--selected {
  border-color: rgb(var(--primary) / 1);
  background: rgb(var(--primary) / 0.1);
  color: rgb(var(--primary) / 1);
}

.control-checkbox {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  border: 1px solid rgb(var(--border) / 1);
  border-radius: 4px;
  background: rgb(var(--bg) / 1);
  flex-shrink: 0;
}

.control-chip--selected .control-checkbox {
  border-color: currentColor;
  background: currentColor;
  color: white;
}

.catalog-section {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px dashed rgb(var(--border) / 1);
}

.catalog-section-label {
  display: block;
  font-size: 0.8125rem;
  color: rgb(var(--muted) / 1);
  margin-bottom: 10px;
}

.transfer-section {
  margin-top: 16px;
  padding: 16px;
  background: rgb(var(--panel) / 0.5);
  border-radius: 10px;
}
</style>
