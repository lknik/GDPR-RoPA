<script setup>
import { computed } from 'vue'
import { useStore } from '../../stores/store'

const store = useStore()

const role = computed(() => store.processingActivity.role)
const isControllerLike = computed(() => role.value === 'controller' || role.value === 'joint')
const isProcessor = computed(() => role.value === 'processor')

function splitLines(text) {
  return String(text || '')
    .split('\n')
    .map(s => s.trim())
    .filter(Boolean)
}

function joinLines(items) {
  return Array.isArray(items) ? items.join('\n') : ''
}

function addContactEntry(sectionPath) {
  const section =
    sectionPath === 'joint'
      ? store.processingActivity.contacts.jointControllers
      : store.processingActivity.contacts.controllersOnBehalfOf

  if (section.status === 'unknown') section.status = 'some'
  if (!Array.isArray(section.entries)) section.entries = []
  section.entries.push({ name: '', email: '', address: '' })
}

function removeContactEntry(sectionPath, idx) {
  const section =
    sectionPath === 'joint'
      ? store.processingActivity.contacts.jointControllers
      : store.processingActivity.contacts.controllersOnBehalfOf

  if (!Array.isArray(section.entries)) return
  section.entries.splice(idx, 1)
  if (section.entries.length === 0 && section.status === 'some') section.status = 'unknown'
}

const purposesText = computed({
  get() {
    return joinLines(store.processingActivity.purposes.items)
  },
  set(v) {
    store.processingActivity.purposes.items = splitLines(v)
  }
})

const dataSubjectsText = computed({
  get() {
    return joinLines(store.processingActivity.categories.dataSubjects.items)
  },
  set(v) {
    store.processingActivity.categories.dataSubjects.items = splitLines(v)
  }
})

const personalDataText = computed({
  get() {
    return joinLines(store.processingActivity.categories.personalData.items)
  },
  set(v) {
    store.processingActivity.categories.personalData.items = splitLines(v)
  }
})

const processingCategoriesText = computed({
  get() {
    return joinLines(store.processingActivity.categories.processingCategories.items)
  },
  set(v) {
    store.processingActivity.categories.processingCategories.items = splitLines(v)
  }
})

const recipientsText = computed({
  get() {
    return joinLines(store.processingActivity.recipients.items)
  },
  set(v) {
    store.processingActivity.recipients.items = splitLines(v)
  }
})

const transferLocationsText = computed({
  get() {
    return joinLines(store.processingActivity.transfers.locations)
  },
  set(v) {
    store.processingActivity.transfers.locations = splitLines(v)
  }
})

const lawfulBasisOptions = [
  { id: 'consent', label: 'Consent' },
  { id: 'contract', label: 'Contract' },
  { id: 'legal_obligation', label: 'Legal obligation' },
  { id: 'vital_interests', label: 'Vital interests' },
  { id: 'public_task', label: 'Public task' },
  { id: 'legitimate_interests', label: 'Legitimate interests' }
]

function toggleLawfulBasis(id) {
  const items = store.processingActivity.lawfulBasis.items
  if (!Array.isArray(items)) store.processingActivity.lawfulBasis.items = []

  const idx = store.processingActivity.lawfulBasis.items.indexOf(id)
  if (idx >= 0) store.processingActivity.lawfulBasis.items.splice(idx, 1)
  else store.processingActivity.lawfulBasis.items.push(id)
}
</script>

<template>
  <div class="module">
    <div class="module-header">
      <h3 class="module-title">RoPA Editor</h3>
      <p class="module-subtitle">Article 30 record. Edit fields and check gaps on the left.</p>
    </div>

    <div class="card">
      <div class="card-head">
        <h4 class="card-title">Basics</h4>
        <span class="hint">Saved locally</span>
      </div>
      <div class="grid">
        <div class="field">
          <label class="label">Processing activity name</label>
          <input
            v-model="store.processingActivity.activityName"
            class="input"
            type="text"
            placeholder="Eg. Customer support tickets"
          />
        </div>
        <div class="field">
          <label class="label">Role</label>
          <select v-model="store.processingActivity.role" class="select">
            <option value="controller">Controller</option>
            <option value="processor">Processor</option>
            <option value="joint">Joint controller</option>
          </select>
        </div>
      </div>
    </div>

    <div class="card">
      <div class="card-head">
        <h4 class="card-title">Contacts</h4>
        <span class="hint">Art 30(1)(a) or 30(2)(a)</span>
      </div>

      <div v-if="isControllerLike" class="stack">
        <h5 class="subhead">Controller</h5>
        <div class="grid">
          <div class="field">
            <label class="label">Name</label>
            <input v-model="store.processingActivity.contacts.controller.name" class="input" type="text" />
          </div>
          <div class="field">
            <label class="label">Email</label>
            <input v-model="store.processingActivity.contacts.controller.email" class="input" type="email" />
          </div>
          <div class="field full">
            <label class="label">Address</label>
            <input v-model="store.processingActivity.contacts.controller.address" class="input" type="text" />
          </div>
        </div>

        <div v-if="role === 'joint'" class="stack">
          <h5 class="subhead">Joint controllers</h5>
          <div class="field">
            <label class="label">Status</label>
            <select v-model="store.processingActivity.contacts.jointControllers.status" class="select">
              <option value="unknown">Unknown</option>
              <option value="some">Present</option>
              <option value="none">None</option>
            </select>
          </div>

          <div v-if="store.processingActivity.contacts.jointControllers.status === 'some'" class="list">
            <div
              v-for="(jc, idx) in store.processingActivity.contacts.jointControllers.entries"
              :key="idx"
              class="list-item"
            >
              <div class="grid">
                <div class="field">
                  <label class="label">Name</label>
                  <input v-model="jc.name" class="input" type="text" />
                </div>
                <div class="field">
                  <label class="label">Email</label>
                  <input v-model="jc.email" class="input" type="email" />
                </div>
                <div class="field full">
                  <label class="label">Address</label>
                  <input v-model="jc.address" class="input" type="text" />
                </div>
              </div>
              <button class="btn btn-secondary" @click="removeContactEntry('joint', idx)">Remove</button>
            </div>
            <button class="btn btn-primary" @click="addContactEntry('joint')">Add joint controller</button>
          </div>
        </div>
      </div>

      <div v-else-if="isProcessor" class="stack">
        <h5 class="subhead">Processor</h5>
        <div class="grid">
          <div class="field">
            <label class="label">Name</label>
            <input v-model="store.processingActivity.contacts.processor.name" class="input" type="text" />
          </div>
          <div class="field">
            <label class="label">Email</label>
            <input v-model="store.processingActivity.contacts.processor.email" class="input" type="email" />
          </div>
          <div class="field full">
            <label class="label">Address</label>
            <input v-model="store.processingActivity.contacts.processor.address" class="input" type="text" />
          </div>
        </div>

        <h5 class="subhead">Controllers on behalf of</h5>
        <div class="field">
          <label class="label">Status</label>
          <select v-model="store.processingActivity.contacts.controllersOnBehalfOf.status" class="select">
            <option value="unknown">Unknown</option>
            <option value="some">Present</option>
            <option value="none">None</option>
          </select>
        </div>

        <div v-if="store.processingActivity.contacts.controllersOnBehalfOf.status === 'some'" class="list">
          <div v-for="(c, idx) in store.processingActivity.contacts.controllersOnBehalfOf.entries" :key="idx" class="list-item">
            <div class="grid">
              <div class="field">
                <label class="label">Name</label>
                <input v-model="c.name" class="input" type="text" />
              </div>
              <div class="field">
                <label class="label">Email</label>
                <input v-model="c.email" class="input" type="email" />
              </div>
              <div class="field full">
                <label class="label">Address</label>
                <input v-model="c.address" class="input" type="text" />
              </div>
            </div>
            <button class="btn btn-secondary" @click="removeContactEntry('onBehalfOf', idx)">Remove</button>
          </div>
          <button class="btn btn-primary" @click="addContactEntry('onBehalfOf')">Add controller</button>
        </div>
      </div>

      <div class="stack">
        <h5 class="subhead">Representative (where applicable)</h5>
        <div class="field">
          <label class="label">Status</label>
          <select v-model="store.processingActivity.contacts.representative.status" class="select">
            <option value="unknown">Unknown</option>
            <option value="some">Present</option>
            <option value="none">None</option>
          </select>
        </div>
        <div v-if="store.processingActivity.contacts.representative.status === 'some'" class="grid">
          <div class="field">
            <label class="label">Name</label>
            <input v-model="store.processingActivity.contacts.representative.name" class="input" type="text" />
          </div>
          <div class="field">
            <label class="label">Email</label>
            <input v-model="store.processingActivity.contacts.representative.email" class="input" type="email" />
          </div>
          <div class="field full">
            <label class="label">Address</label>
            <input v-model="store.processingActivity.contacts.representative.address" class="input" type="text" />
          </div>
        </div>

        <h5 class="subhead">Data protection officer (where applicable)</h5>
        <div class="field">
          <label class="label">Status</label>
          <select v-model="store.processingActivity.contacts.dpo.status" class="select">
            <option value="unknown">Unknown</option>
            <option value="some">Present</option>
            <option value="none">None</option>
          </select>
        </div>
        <div v-if="store.processingActivity.contacts.dpo.status === 'some'" class="grid">
          <div class="field">
            <label class="label">Name</label>
            <input v-model="store.processingActivity.contacts.dpo.name" class="input" type="text" />
          </div>
          <div class="field">
            <label class="label">Email</label>
            <input v-model="store.processingActivity.contacts.dpo.email" class="input" type="email" />
          </div>
          <div class="field full">
            <label class="label">Address</label>
            <input v-model="store.processingActivity.contacts.dpo.address" class="input" type="text" />
          </div>
        </div>
      </div>
    </div>

    <div class="card">
      <div class="card-head">
        <h4 class="card-title">Purposes</h4>
        <span class="hint">Art 30(1)(b)</span>
      </div>
      <div class="field">
        <label class="label">Status</label>
        <select v-model="store.processingActivity.purposes.status" class="select">
          <option value="unknown">Unknown</option>
          <option value="some">Specified</option>
        </select>
      </div>
      <div class="field">
        <label class="label">Purposes (one per line)</label>
        <textarea
          v-model="purposesText"
          class="textarea"
          rows="4"
          :disabled="store.processingActivity.purposes.status !== 'some'"
          placeholder="Eg. Customer support; account management; billing"
        ></textarea>
        <p v-if="store.processingActivity.purposes.status !== 'some'" class="helper">Set status to "Specified" to enter purposes.</p>
      </div>
    </div>

    <div class="card">
      <div class="card-head">
        <h4 class="card-title">Categories</h4>
        <span class="hint">Art 30(1)(c) or 30(2)(b)</span>
      </div>

      <div class="stack">
        <h5 class="subhead">Data subjects</h5>
        <div class="field">
          <label class="label">Status</label>
          <select v-model="store.processingActivity.categories.dataSubjects.status" class="select">
            <option value="unknown">Unknown</option>
            <option value="some">Specified</option>
            <option value="none">None</option>
          </select>
        </div>
        <div class="field">
          <label class="label">Categories (one per line)</label>
          <textarea
            v-model="dataSubjectsText"
            class="textarea"
            rows="3"
            :disabled="store.processingActivity.categories.dataSubjects.status !== 'some'"
            placeholder="Eg. Customers; employees; website visitors"
          ></textarea>
        </div>
      </div>

      <div class="stack">
        <h5 class="subhead">Personal data (categories)</h5>
        <div class="field">
          <label class="label">Status</label>
          <select v-model="store.processingActivity.categories.personalData.status" class="select">
            <option value="unknown">Unknown</option>
            <option value="some">Specified</option>
            <option value="none">None</option>
          </select>
        </div>
        <div class="field">
          <label class="label">Categories (one per line)</label>
          <textarea
            v-model="personalDataText"
            class="textarea"
            rows="3"
            :disabled="store.processingActivity.categories.personalData.status !== 'some'"
            placeholder="Eg. Contact details; identifiers; usage data"
          ></textarea>
        </div>
      </div>

      <div v-if="isProcessor" class="stack">
        <h5 class="subhead">Processing categories (on behalf of each controller)</h5>
        <div class="field">
          <label class="label">Status</label>
          <select v-model="store.processingActivity.categories.processingCategories.status" class="select">
            <option value="unknown">Unknown</option>
            <option value="some">Specified</option>
            <option value="none">None</option>
          </select>
        </div>
        <div class="field">
          <label class="label">Categories (one per line)</label>
          <textarea
            v-model="processingCategoriesText"
            class="textarea"
            rows="3"
            :disabled="store.processingActivity.categories.processingCategories.status !== 'some'"
            placeholder="Eg. Hosting; customer support; analytics"
          ></textarea>
        </div>
      </div>
    </div>

    <div class="card">
      <div class="card-head">
        <h4 class="card-title">Recipients</h4>
        <span class="hint">Art 30(1)(d)</span>
      </div>
      <div class="field">
        <label class="label">Status</label>
        <select v-model="store.processingActivity.recipients.status" class="select">
          <option value="unknown">Unknown</option>
          <option value="some">Specified</option>
          <option value="none">None</option>
        </select>
      </div>
      <div class="field">
        <label class="label">Recipient categories (one per line)</label>
        <textarea
          v-model="recipientsText"
          class="textarea"
          rows="3"
          :disabled="store.processingActivity.recipients.status !== 'some'"
          placeholder="Eg. Payroll provider; cloud hosting; regulators"
        ></textarea>
      </div>
    </div>

    <div class="card">
      <div class="card-head">
        <h4 class="card-title">Transfers</h4>
        <span class="hint">Art 30(1)(e) or 30(2)(c)</span>
      </div>
      <div class="field">
        <label class="label">Status</label>
        <select v-model="store.processingActivity.transfers.status" class="select">
          <option value="unknown">Unknown</option>
          <option value="some">Transfers occur</option>
          <option value="none">No transfers</option>
        </select>
      </div>
      <div v-if="store.processingActivity.transfers.status === 'some'" class="stack">
        <div class="field">
          <label class="label">Third countries / international organisations (one per line)</label>
          <textarea v-model="transferLocationsText" class="textarea" rows="3" placeholder="Eg. United States; Vendor X"></textarea>
        </div>
        <div class="field">
          <label class="label">Safeguards documentation (high-level)</label>
          <textarea
            v-model="store.processingActivity.transfers.safeguards"
            class="textarea"
            rows="3"
            placeholder="Eg. SCCs; transfer impact assessment; additional measures"
          ></textarea>
        </div>
      </div>
    </div>

    <div class="card">
      <div class="card-head">
        <h4 class="card-title">Retention</h4>
        <span class="hint">Art 30(1)(f)</span>
      </div>
      <div class="field">
        <label class="label">Status</label>
        <select v-model="store.processingActivity.retention.status" class="select">
          <option value="unknown">Unknown</option>
          <option value="some">Defined</option>
          <option value="none">Not available</option>
        </select>
      </div>
      <div class="field">
        <label class="label">Time limits for erasure (high-level)</label>
        <textarea
          v-model="store.processingActivity.retention.timeLimits"
          class="textarea"
          rows="3"
          :disabled="store.processingActivity.retention.status !== 'some'"
          placeholder="Eg. Tickets retained for 24 months after closure"
        ></textarea>
      </div>
    </div>

    <div class="card">
      <div class="card-head">
        <h4 class="card-title">Security</h4>
        <span class="hint">Art 30(1)(g) and unlocks Art 32 checks</span>
      </div>
      <div class="field">
        <label class="label">Status</label>
        <select v-model="store.processingActivity.security.status" class="select">
          <option value="unknown">Unknown</option>
          <option value="some">Described</option>
          <option value="none">Not available</option>
        </select>
      </div>
      <div class="field">
        <label class="label">General description (high-level)</label>
        <textarea
          v-model="store.processingActivity.security.generalDescription"
          class="textarea"
          rows="4"
          :disabled="store.processingActivity.security.status !== 'some'"
          placeholder="Eg. Access controls, encryption in transit, logging, backups"
        ></textarea>
      </div>
    </div>

    <div class="card">
      <div class="card-head">
        <h4 class="card-title">Other Facts (v0 demo)</h4>
        <span class="hint">Used only for simple blocked/unblocked flags</span>
      </div>
      <div class="field">
        <label class="label">Lawful basis (Art 6) status</label>
        <select v-model="store.processingActivity.lawfulBasis.status" class="select">
          <option value="unknown">Unknown</option>
          <option value="some">Selected</option>
          <option value="none">Not applicable</option>
        </select>
      </div>
      <div v-if="store.processingActivity.lawfulBasis.status === 'some'" class="chips">
        <button
          v-for="opt in lawfulBasisOptions"
          :key="opt.id"
          class="chip"
          :class="{ active: store.processingActivity.lawfulBasis.items.includes(opt.id) }"
          @click="toggleLawfulBasis(opt.id)"
        >
          {{ opt.label }}
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.module {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.module-header {
  padding-bottom: 16px;
  border-bottom: 1px solid rgb(var(--border) / 1);
}

.module-title {
  font-family: 'Fraunces', serif;
  font-size: 1.125rem;
  font-weight: 600;
  color: rgb(var(--ink) / 1);
  margin: 0 0 8px 0;
}

.module-subtitle {
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.875rem;
  color: rgb(var(--muted) / 1);
  margin: 0;
}

.card {
  padding: 16px;
  background-color: rgb(var(--panel) / 1);
  border-radius: 16px;
  border: 1px solid rgb(var(--border) / 1);
}

.card-head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 12px;
  padding-bottom: 12px;
  border-bottom: 1px solid rgb(var(--border) / 1);
  margin-bottom: 12px;
}

.card-title {
  font-family: 'Fraunces', serif;
  font-size: 1rem;
  font-weight: 600;
  margin: 0;
}

.hint {
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.75rem;
  color: rgb(var(--muted) / 1);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.field.full {
  grid-column: 1 / -1;
}

.label {
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.875rem;
  font-weight: 500;
  color: rgb(var(--ink) / 1);
}

.input,
.select,
.textarea {
  padding: 10px 14px;
  border-radius: 10px;
  border: 1px solid rgb(var(--border) / 1);
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.875rem;
  color: rgb(var(--ink) / 1);
  background-color: rgb(var(--bg) / 1);
}

.input:focus,
.select:focus,
.textarea:focus {
  outline: none;
  border-color: rgb(var(--primary) / 1);
}

.textarea {
  resize: vertical;
}

.helper {
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.8125rem;
  color: rgb(var(--muted) / 1);
  margin: 6px 0 0 0;
}

.stack {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 12px;
}

.subhead {
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.875rem;
  font-weight: 700;
  color: rgb(var(--ink) / 1);
  margin: 0;
}

.list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.list-item {
  padding: 12px;
  background-color: rgb(var(--bg) / 1);
  border-radius: 12px;
  border: 1px solid rgb(var(--border) / 1);
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.chip {
  padding: 8px 12px;
  border-radius: 999px;
  border: 1px solid rgb(var(--border) / 1);
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.8125rem;
  background-color: rgb(var(--bg) / 1);
  cursor: pointer;
}

.chip.active {
  background-color: rgb(var(--primary) / 1);
  border-color: rgb(var(--primary) / 1);
  color: rgb(var(--primary-ink) / 1);
}

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 10px 14px;
  border-radius: 12px;
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-primary {
  background-color: rgb(var(--primary) / 1);
  border: 1px solid rgb(var(--primary) / 1);
  color: rgb(var(--primary-ink) / 1);
}

.btn-primary:hover {
  background-color: rgb(var(--primary-hover) / 1);
}

.btn-secondary {
  background-color: transparent;
  border: 1px solid rgb(var(--border) / 1);
  color: rgb(var(--ink) / 1);
}

.btn-secondary:hover {
  background-color: rgb(var(--panel-2) / 1);
}

@media (max-width: 760px) {
  .grid {
    grid-template-columns: 1fr;
  }
}
</style>
