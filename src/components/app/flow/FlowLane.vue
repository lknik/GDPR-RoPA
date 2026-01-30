<script setup>
import { ref, computed } from 'vue'
import FlowStep from './FlowStep.vue'

const props = defineProps({
  lane: { type: Object, required: true },
  steps: { type: Array, default: () => [] },
  connections: { type: Array, default: () => [] },
  allSteps: { type: Array, default: () => [] },
  selectedStepId: { type: String, default: null },
  connecting: { type: Object, default: null },
  readonly: { type: Boolean, default: false },
  canMoveUp: { type: Boolean, default: false },
  canMoveDown: { type: Boolean, default: false }
})

const emit = defineEmits([
  'update:lane',
  'remove',
  'move-up',
  'move-down',
  'add-step',
  'select-step',
  'start-connecting',
  'complete-connection',
  'move-step-to-lane'
])

const isEditing = ref(false)
const editLabel = ref('')
const showStepMenu = ref(false)

function startEditing() {
  if (props.readonly) return
  editLabel.value = props.lane.label
  isEditing.value = true
}

function saveLabel() {
  emit('update:lane', { label: editLabel.value.trim() || 'Untitled Lane' })
  isEditing.value = false
}

function cancelEditing() {
  isEditing.value = false
}

function handleKeydown(e) {
  if (e.key === 'Enter') {
    e.preventDefault()
    saveLabel()
  } else if (e.key === 'Escape') {
    cancelEditing()
  }
}

const stepTypes = [
  { value: 'collect', label: 'Collect', icon: '📥', description: 'Receive data from a source' },
  { value: 'process', label: 'Process', icon: '⚙️', description: 'Transform or analyze data' },
  { value: 'store', label: 'Store', icon: '💾', description: 'Persist data in a system' },
  { value: 'disclose', label: 'Disclose', icon: '📤', description: 'Share data with a recipient' },
  { value: 'delete', label: 'Delete', icon: '🗑️', description: 'Remove data permanently' },
  { value: 'archive', label: 'Archive', icon: '📦', description: 'Move data to long-term storage' }
]

function addStepOfType(type) {
  showStepMenu.value = false
  emit('add-step', type)
}

const isConnectingFrom = computed(() => {
  if (!props.connecting) return false
  return props.steps.some(s => s.id === props.connecting.from)
})
</script>

<template>
  <div
    class="flow-lane"
    :class="{
      'flow-lane--connecting': connecting,
      'flow-lane--connecting-from': isConnectingFrom
    }"
  >
    <div class="lane-header">
      <div class="lane-controls">
        <button
          v-if="canMoveUp && !readonly"
          class="lane-move-btn"
          @click.stop="$emit('move-up')"
          title="Move lane up"
        >
          ↑
        </button>
        <button
          v-if="canMoveDown && !readonly"
          class="lane-move-btn"
          @click.stop="$emit('move-down')"
          title="Move lane down"
        >
          ↓
        </button>
      </div>

      <div class="lane-label" @click.stop="startEditing">
        <template v-if="isEditing">
          <input
            v-model="editLabel"
            type="text"
            class="lane-label-input"
            @blur="saveLabel"
            @keydown="handleKeydown"
            autofocus
          />
        </template>
        <template v-else>
          <span class="lane-label-text">{{ lane.label }}</span>
          <button v-if="!readonly" class="lane-edit-btn" title="Edit label">
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <path d="M8.5 2L10 3.5M1 11L1.5 8.5L9 1L11 3L2.5 11.5L1 11Z" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </button>
        </template>
      </div>

      <button
        v-if="!readonly"
        class="lane-remove-btn"
        @click.stop="$emit('remove')"
        title="Remove lane"
      >
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <path d="M10.5 3.5L3.5 10.5M3.5 3.5L10.5 10.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
        </svg>
      </button>
    </div>

    <div class="lane-content">
      <div class="lane-steps">
        <FlowStep
          v-for="step in steps"
          :key="step.id"
          :step="step"
          :selected="selectedStepId === step.id"
          :connecting="connecting"
          :connections="connections"
          :all-steps="allSteps"
          :readonly="readonly"
          @click.stop="$emit('select-step', step.id)"
          @start-connecting="$emit('start-connecting', step.id)"
          @complete-connection="$emit('complete-connection', step.id)"
        />

        <div v-if="steps.length === 0" class="lane-empty">
          No steps yet
        </div>
      </div>

      <div v-if="!readonly" class="lane-add" @click.stop>
        <button
          class="lane-add-btn"
          @click="showStepMenu = !showStepMenu"
        >
          + Add Step
        </button>

        <Transition name="fade">
          <div v-if="showStepMenu" class="step-menu" @click.stop>
            <div class="step-menu-header">Select step type:</div>
            <button
              v-for="type in stepTypes"
              :key="type.value"
              class="step-menu-item"
              @click="addStepOfType(type.value)"
            >
              <span class="step-menu-icon">{{ type.icon }}</span>
              <span class="step-menu-label">{{ type.label }}</span>
              <span class="step-menu-desc">{{ type.description }}</span>
            </button>
          </div>
        </Transition>
      </div>
    </div>
  </div>
</template>

<style scoped>
.flow-lane {
  border: 1px solid rgb(var(--border) / 1);
  border-radius: 12px;
  background: rgb(var(--panel) / 0.5);
  margin-bottom: -1px;
}

.flow-lane:first-child {
  border-top-left-radius: 12px;
  border-top-right-radius: 12px;
}

.flow-lane:last-child {
  border-bottom-left-radius: 12px;
  border-bottom-right-radius: 12px;
  margin-bottom: 0;
}

.flow-lane--connecting {
  background: rgb(var(--primary) / 0.02);
}

.lane-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 14px;
  border-bottom: 1px solid rgb(var(--border) / 0.5);
  background: rgb(var(--panel) / 1);
}

.flow-lane:first-child .lane-header {
  border-top-left-radius: 11px;
  border-top-right-radius: 11px;
}

.lane-controls {
  display: flex;
  gap: 2px;
}

.lane-move-btn {
  width: 22px;
  height: 22px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: transparent;
  color: rgb(var(--muted) / 1);
  cursor: pointer;
  border-radius: 4px;
  font-size: 0.75rem;
  transition: all 0.16s ease;
}

.lane-move-btn:hover {
  background: rgb(var(--panel-2) / 1);
  color: rgb(var(--ink) / 1);
}

.lane-label {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

.lane-label-text {
  font-size: 0.8125rem;
  font-weight: 600;
  color: rgb(var(--ink) / 1);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.lane-label-input {
  font-size: 0.8125rem;
  font-weight: 600;
  color: rgb(var(--ink) / 1);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  border: none;
  background: rgb(var(--bg) / 1);
  padding: 4px 8px;
  border-radius: 4px;
  outline: none;
}

.lane-label-input:focus {
  box-shadow: 0 0 0 2px rgb(var(--primary) / 0.3);
}

.lane-edit-btn {
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: transparent;
  color: rgb(var(--muted) / 1);
  cursor: pointer;
  border-radius: 4px;
  opacity: 0;
  transition: all 0.16s ease;
}

.lane-label:hover .lane-edit-btn {
  opacity: 1;
}

.lane-edit-btn:hover {
  background: rgb(var(--panel-2) / 1);
  color: rgb(var(--ink) / 1);
}

.lane-remove-btn {
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: transparent;
  color: rgb(var(--muted) / 1);
  cursor: pointer;
  border-radius: 6px;
  transition: all 0.16s ease;
}

.lane-remove-btn:hover {
  background: rgb(220 38 38 / 0.1);
  color: rgb(220 38 38 / 1);
}

.lane-content {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 16px;
  min-height: 80px;
}

.lane-steps {
  flex: 1;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
}

.lane-empty {
  font-size: 0.8125rem;
  color: rgb(var(--muted) / 1);
  font-style: italic;
}

.lane-add {
  position: relative;
}

.lane-add-btn {
  padding: 8px 14px;
  border: 1px dashed rgb(var(--border) / 1);
  border-radius: 8px;
  background: transparent;
  font-size: 0.8125rem;
  color: rgb(var(--muted) / 1);
  cursor: pointer;
  transition: all 0.16s ease;
  white-space: nowrap;
}

.lane-add-btn:hover {
  border-color: rgb(var(--primary) / 0.5);
  color: rgb(var(--primary) / 1);
  background: rgb(var(--primary) / 0.05);
}

.step-menu {
  position: absolute;
  top: 100%;
  right: 0;
  margin-top: 8px;
  background: rgb(var(--panel) / 1);
  border: 1px solid rgb(var(--border) / 1);
  border-radius: 12px;
  box-shadow: 0 10px 24px rgb(0 0 0 / 0.1);
  z-index: 10;
  min-width: 240px;
  overflow: hidden;
}

.step-menu-header {
  padding: 10px 14px;
  font-size: 0.75rem;
  font-weight: 600;
  color: rgb(var(--muted) / 1);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  border-bottom: 1px solid rgb(var(--border) / 1);
}

.step-menu-item {
  display: grid;
  grid-template-columns: auto 1fr;
  grid-template-rows: auto auto;
  gap: 2px 10px;
  width: 100%;
  padding: 10px 14px;
  border: none;
  background: transparent;
  text-align: left;
  cursor: pointer;
  transition: background 0.16s ease;
}

.step-menu-item:hover {
  background: rgb(var(--primary) / 0.05);
}

.step-menu-icon {
  grid-row: span 2;
  font-size: 1.125rem;
  align-self: center;
}

.step-menu-label {
  font-size: 0.875rem;
  font-weight: 500;
  color: rgb(var(--ink) / 1);
}

.step-menu-desc {
  font-size: 0.75rem;
  color: rgb(var(--muted) / 1);
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.15s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
