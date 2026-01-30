<script setup>
import { computed } from 'vue'

const props = defineProps({
  step: { type: Object, required: true },
  selected: { type: Boolean, default: false },
  connecting: { type: Object, default: null },
  connections: { type: Array, default: () => [] },
  allSteps: { type: Array, default: () => [] },
  readonly: { type: Boolean, default: false }
})

const emit = defineEmits(['start-connecting', 'complete-connection'])

const stepIcons = {
  collect: '📥',
  process: '⚙️',
  store: '💾',
  disclose: '📤',
  delete: '🗑️',
  archive: '📦'
}

const stepColors = {
  collect: 'var(--primary)',
  process: '107 114 128', 
  store: '59 130 246', 
  disclose: '217 119 6', 
  delete: '220 38 38', 
  archive: '107 114 128' 
}

const icon = computed(() => stepIcons[props.step.type] || '⚙️')
const color = computed(() => stepColors[props.step.type] || 'var(--primary)')

const isConnectingFrom = computed(() => {
  return props.connecting?.from === props.step.id
})

const canReceiveConnection = computed(() => {
  if (!props.connecting) return false
  if (props.connecting.from === props.step.id) return false
  return true
})

const hasIncoming = computed(() => {
  return props.connections.some(c => c.to === props.step.id)
})

const hasOutgoing = computed(() => {
  return props.connections.some(c => c.from === props.step.id)
})

function handleClick(e) {
  if (props.connecting && canReceiveConnection.value) {
    e.stopPropagation()
    emit('complete-connection')
  }
}

function handleConnectClick(e) {
  e.stopPropagation()
  emit('start-connecting')
}
</script>

<template>
  <div
    class="flow-step"
    :class="{
      'flow-step--selected': selected,
      'flow-step--connecting-from': isConnectingFrom,
      'flow-step--can-connect': canReceiveConnection,
      'flow-step--has-incoming': hasIncoming,
      'flow-step--has-outgoing': hasOutgoing
    }"
    :style="{ '--step-color': color }"
    @click="handleClick"
  >
    <div class="step-icon">{{ icon }}</div>
    <div class="step-content">
      <div class="step-label">{{ step.label || 'Untitled' }}</div>
      <div v-if="step.description" class="step-description">{{ step.description }}</div>
    </div>

    <!-- Connection handles -->
    <button
      v-if="!readonly && !connecting"
      class="step-connect-handle step-connect-handle--out"
      @click="handleConnectClick"
      title="Connect to another step"
    >
      →
    </button>

    <!-- Visual indicator when this step can receive a connection -->
    <div v-if="canReceiveConnection" class="step-connect-target">
      Click to connect
    </div>
  </div>
</template>

<style scoped>
.flow-step {
  position: relative;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 14px;
  background: rgb(var(--bg) / 1);
  border: 1px solid rgb(var(--border) / 1);
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.16s ease;
  min-width: 140px;
}

.flow-step:hover {
  border-color: rgb(var(--step-color) / 0.5);
  box-shadow: 0 2px 8px rgb(0 0 0 / 0.05);
}

.flow-step--selected {
  border-color: rgb(var(--step-color) / 1);
  background: rgb(var(--step-color) / 0.05);
  box-shadow: 0 0 0 3px rgb(var(--step-color) / 0.15);
}

.flow-step--connecting-from {
  border-color: rgb(var(--primary) / 1);
  background: rgb(var(--primary) / 0.1);
  box-shadow: 0 0 0 3px rgb(var(--primary) / 0.2);
}

.flow-step--can-connect {
  border-style: dashed;
  border-color: rgb(var(--primary) / 0.6);
}

.flow-step--can-connect:hover {
  border-color: rgb(var(--primary) / 1);
  background: rgb(var(--primary) / 0.1);
}

.step-icon {
  font-size: 1.25rem;
  flex-shrink: 0;
}

.step-content {
  flex: 1;
  min-width: 0;
}

.step-label {
  font-size: 0.875rem;
  font-weight: 500;
  color: rgb(var(--ink) / 1);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.step-description {
  font-size: 0.75rem;
  color: rgb(var(--muted) / 1);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  margin-top: 2px;
}

.step-connect-handle {
  position: absolute;
  right: -8px;
  top: 50%;
  transform: translateY(-50%);
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgb(var(--primary) / 1);
  color: white;
  border: 2px solid white;
  border-radius: 50%;
  font-size: 0.75rem;
  cursor: pointer;
  opacity: 0;
  transition: all 0.16s ease;
  z-index: 5;
}

.flow-step:hover .step-connect-handle {
  opacity: 1;
}

.step-connect-handle:hover {
  transform: translateY(-50%) scale(1.1);
}

.step-connect-target {
  position: absolute;
  inset: -2px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgb(var(--primary) / 0.1);
  border: 2px dashed rgb(var(--primary) / 0.6);
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 500;
  color: rgb(var(--primary) / 1);
  pointer-events: none;
}

.flow-step--has-incoming::before {
  content: '';
  position: absolute;
  left: -6px;
  top: 50%;
  transform: translateY(-50%);
  width: 8px;
  height: 8px;
  background: rgb(var(--primary) / 1);
  border-radius: 50%;
}

.flow-step--has-outgoing::after {
  content: '';
  position: absolute;
  right: -6px;
  top: 50%;
  transform: translateY(-50%);
  width: 8px;
  height: 8px;
  background: rgb(var(--step-color) / 1);
  border-radius: 50%;
}
</style>
