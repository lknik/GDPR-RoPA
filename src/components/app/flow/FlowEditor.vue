<script setup>
import { ref, computed, nextTick } from 'vue'
import FlowLane from './FlowLane.vue'
import FlowStep from './FlowStep.vue'
import StepEditorPanel from './StepEditorPanel.vue'

const props = defineProps({
  lanes: { type: Array, default: () => [] },
  steps: { type: Array, default: () => [] },
  connections: { type: Array, default: () => [] },
  readonly: { type: Boolean, default: false }
})

const emit = defineEmits(['update:lanes', 'update:steps', 'update:connections'])

const selectedStepId = ref(null)
const draggingStepId = ref(null)
const connecting = ref(null)

const selectedStep = computed(() => {
  if (!selectedStepId.value) return null
  return props.steps.find(s => s.id === selectedStepId.value)
})

let idCounter = 0
function generateId(prefix) {
  return `${prefix}_${Date.now()}_${++idCounter}`
}

function addLane() {
  const newLane = {
    id: generateId('lane'),
    label: `Lane ${props.lanes.length + 1}`
  }
  emit('update:lanes', [...props.lanes, newLane])
}

function updateLane(laneId, updates) {
  const updated = props.lanes.map(lane =>
    lane.id === laneId ? { ...lane, ...updates } : lane
  )
  emit('update:lanes', updated)
}

function removeLane(laneId) {
  
  const stepsToRemove = props.steps.filter(s => s.laneId === laneId).map(s => s.id)
  const newSteps = props.steps.filter(s => s.laneId !== laneId)
  const newConnections = props.connections.filter(
    c => !stepsToRemove.includes(c.from) && !stepsToRemove.includes(c.to)
  )
  emit('update:lanes', props.lanes.filter(l => l.id !== laneId))
  emit('update:steps', newSteps)
  emit('update:connections', newConnections)
}

function moveLane(laneId, direction) {
  const index = props.lanes.findIndex(l => l.id === laneId)
  if (index < 0) return
  const newIndex = index + direction
  if (newIndex < 0 || newIndex >= props.lanes.length) return

  const newLanes = [...props.lanes]
  const [lane] = newLanes.splice(index, 1)
  newLanes.splice(newIndex, 0, lane)
  emit('update:lanes', newLanes)
}

function addStep(laneId, type = 'process') {
  const newStep = {
    id: generateId('step'),
    laneId,
    type,
    label: getDefaultLabel(type),
    description: ''
  }
  emit('update:steps', [...props.steps, newStep])
  nextTick(() => {
    selectedStepId.value = newStep.id
  })
}

function getDefaultLabel(type) {
  const labels = {
    collect: 'Collect data',
    process: 'Process',
    store: 'Store',
    disclose: 'Disclose',
    delete: 'Delete',
    archive: 'Archive'
  }
  return labels[type] || 'New step'
}

function updateStep(stepId, updates) {
  const updated = props.steps.map(step =>
    step.id === stepId ? { ...step, ...updates } : step
  )
  emit('update:steps', updated)
}

function removeStep(stepId) {
  const newSteps = props.steps.filter(s => s.id !== stepId)
  const newConnections = props.connections.filter(
    c => c.from !== stepId && c.to !== stepId
  )
  emit('update:steps', newSteps)
  emit('update:connections', newConnections)
  if (selectedStepId.value === stepId) {
    selectedStepId.value = null
  }
}

function moveStepToLane(stepId, newLaneId) {
  updateStep(stepId, { laneId: newLaneId })
}

function startConnecting(stepId) {
  if (props.readonly) return
  connecting.value = { from: stepId }
}

function completeConnection(toStepId) {
  if (!connecting.value || connecting.value.from === toStepId) {
    connecting.value = null
    return
  }

  
  const exists = props.connections.some(
    c => c.from === connecting.value.from && c.to === toStepId
  )

  if (!exists) {
    emit('update:connections', [...props.connections, {
      id: generateId('conn'),
      from: connecting.value.from,
      to: toStepId
    }])
  }

  connecting.value = null
}

function removeConnection(connectionId) {
  emit('update:connections', props.connections.filter(c => c.id !== connectionId))
}

function cancelConnecting() {
  connecting.value = null
}

function selectStep(stepId) {
  selectedStepId.value = stepId
}

function deselectStep() {
  selectedStepId.value = null
}

function getStepsForLane(laneId) {
  return props.steps.filter(s => s.laneId === laneId)
}

const stepTypes = [
  { value: 'collect', label: 'Collect', icon: '📥' },
  { value: 'process', label: 'Process', icon: '⚙️' },
  { value: 'store', label: 'Store', icon: '💾' },
  { value: 'disclose', label: 'Disclose', icon: '📤' },
  { value: 'delete', label: 'Delete', icon: '🗑️' },
  { value: 'archive', label: 'Archive', icon: '📦' }
]
</script>

<template>
  <div class="flow-editor" @click="deselectStep">
    <div class="flow-toolbar">
      <button class="c-btn c-btn-primary" @click.stop="addLane" :disabled="readonly">
        + Add Lane
      </button>

      <div class="toolbar-spacer"></div>

      <div v-if="connecting" class="connecting-indicator">
        <span>Click a step to connect</span>
        <button class="c-btn c-btn-quiet c-btn-sm" @click="cancelConnecting">Cancel</button>
      </div>
    </div>

    <div class="flow-canvas">
      <div v-if="lanes.length === 0" class="flow-empty">
        <div class="flow-empty-content">
          <p class="flow-empty-title">No lanes yet</p>
          <p class="flow-empty-description">
            Click <strong>+ Add Lane</strong> to start building your data flow.
            Lanes represent different actors or systems.
          </p>
          <button class="c-btn c-btn-primary" @click.stop="addLane" :disabled="readonly">
            + Add Lane
          </button>
        </div>
      </div>

      <div v-else class="flow-lanes">
        <FlowLane
          v-for="(lane, index) in lanes"
          :key="lane.id"
          :lane="lane"
          :steps="getStepsForLane(lane.id)"
          :connections="connections"
          :all-steps="steps"
          :selected-step-id="selectedStepId"
          :connecting="connecting"
          :readonly="readonly"
          :can-move-up="index > 0"
          :can-move-down="index < lanes.length - 1"
          @update:lane="updateLane(lane.id, $event)"
          @remove="removeLane(lane.id)"
          @move-up="moveLane(lane.id, -1)"
          @move-down="moveLane(lane.id, 1)"
          @add-step="addStep(lane.id, $event)"
          @select-step="selectStep"
          @start-connecting="startConnecting"
          @complete-connection="completeConnection"
          @move-step-to-lane="moveStepToLane"
        />
      </div>
    </div>

    <!-- Step Editor Panel -->
    <Transition name="slide-panel">
      <StepEditorPanel
        v-if="selectedStep"
        :step="selectedStep"
        :step-types="stepTypes"
        @update="updateStep(selectedStep.id, $event)"
        @remove="removeStep(selectedStep.id)"
        @close="deselectStep"
      />
    </Transition>
  </div>
</template>

<style scoped>
.flow-editor {
  display: flex;
  flex-direction: column;
  height: 100%;
  position: relative;
}

.flow-toolbar {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  border-bottom: 1px solid rgb(var(--border) / 1);
  background: rgb(var(--panel) / 1);
}

.toolbar-spacer {
  flex: 1;
}

.connecting-indicator {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 6px 12px;
  background: rgb(var(--primary) / 0.1);
  border: 1px solid rgb(var(--primary) / 0.3);
  border-radius: 8px;
  font-size: 0.8125rem;
  color: rgb(var(--primary) / 1);
}

.flow-canvas {
  flex: 1;
  overflow: auto;
  padding: 20px;
}

.flow-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  min-height: 300px;
}

.flow-empty-content {
  text-align: center;
  max-width: 360px;
}

.flow-empty-title {
  font-family: var(--font-serif);
  font-size: 1.125rem;
  font-weight: 500;
  color: rgb(var(--ink) / 1);
  margin: 0 0 8px;
}

.flow-empty-description {
  font-size: 0.875rem;
  color: rgb(var(--muted) / 1);
  margin: 0 0 16px;
  line-height: 1.5;
}

.flow-lanes {
  display: flex;
  flex-direction: column;
  gap: 0;
}

.slide-panel-enter-active,
.slide-panel-leave-active {
  transition: all 0.25s ease;
}

.slide-panel-enter-from,
.slide-panel-leave-to {
  opacity: 0;
  transform: translateX(20px);
}

.c-btn-sm {
  padding: 4px 10px;
  font-size: 0.75rem;
}
</style>
