<script setup>
import { ref, computed, reactive, watch } from 'vue'
import { useAppStore } from '../../../stores/appStore'
import StepBasics from './steps/StepBasics.vue'
import StepFlow from './steps/StepFlow.vue'
import StepPeople from './steps/StepPeople.vue'
import StepData from './steps/StepData.vue'
import StepSafeguards from './steps/StepSafeguards.vue'
import StepReview from './steps/StepReview.vue'

const store = useAppStore()
const emit = defineEmits(['complete', 'cancel'])

const STEPS = [
  { id: 'basics', label: 'Basics', component: StepBasics },
  { id: 'flow', label: 'Data Flow', component: StepFlow },
  { id: 'people', label: 'People', component: StepPeople },
  { id: 'data', label: 'Data', component: StepData },
  { id: 'safeguards', label: 'Safeguards', component: StepSafeguards },
  { id: 'review', label: 'Review', component: StepReview }
]

const currentStepIndex = ref(0)
const currentStep = computed(() => STEPS[currentStepIndex.value])

const activity = reactive({
  name: '',
  description: '',
  role: 'controller',
  businessOwner: '',
  processOwner: '',

  
  flow: {
    lanes: [],
    steps: [],
    connections: []
  },

  
  dataSubjects: [],
  recipients: [],

  
  dataCategories: [],
  sensitiveData: { flag: 'unknown', details: '' },
  criminalData: { flag: 'unknown', details: '' },

  
  retention: { status: 'unknown', refs: [] },
  security: { refs: [] },
  transfers: { flag: 'unknown', refs: [] },

  
  dataVolumeScale: 'unknown',
  frequency: 'unknown',
  automatedDecisionMaking: { flag: 'unknown', description: '' },
  profiling: { flag: 'unknown', description: '' },
  dpiaRequired: { flag: 'unknown' }
})

const validation = computed(() => {
  const v = {
    basics: Boolean(activity.name.trim()),
    flow: true, 
    people: true, 
    data: true, 
    safeguards: true, 
    review: true 
  }
  return v
})

const canGoNext = computed(() => {
  return validation.value[currentStep.value.id]
})

const canGoBack = computed(() => currentStepIndex.value > 0)
const isLastStep = computed(() => currentStepIndex.value === STEPS.length - 1)

function goNext() {
  if (!canGoNext.value) return
  if (currentStepIndex.value < STEPS.length - 1) {
    currentStepIndex.value++
  }
}

function goBack() {
  if (currentStepIndex.value > 0) {
    currentStepIndex.value--
  }
}

function goToStep(index) {
  // Can only go to steps we've visited or the next step
  if (index <= currentStepIndex.value + 1 && index >= 0 && index < STEPS.length) {
    currentStepIndex.value = index
  }
}

async function createActivity() {
  
  const ropa = await store.createRopa()
  if (!ropa) return

  
  await store.updateRopa(ropa.ropa_id, {
    name: activity.name.trim() || 'Untitled Activity',
    description: activity.description.trim(),
    role: activity.role,
    business_owner: {
      status: activity.businessOwner.trim() ? 'some' : 'unknown',
      value: activity.businessOwner.trim()
    },
    process_owner: {
      status: activity.processOwner.trim() ? 'some' : 'unknown',
      value: activity.processOwner.trim()
    },
    data_subject_categories: {
      status: activity.dataSubjects.length > 0 ? 'some' : 'unknown',
      items: activity.dataSubjects
    },
    personal_data_categories: {
      status: activity.dataCategories.length > 0 ? 'some' : 'unknown',
      items: activity.dataCategories
    },
    recipients: {
      status: activity.recipients.length > 0 ? 'some' : 'unknown',
      items: activity.recipients.map(r => ({
        ref_type: 'text',
        label: r.name,
        recipient_type: r.type || 'recipient'
      }))
    },
    special_categories: activity.sensitiveData,
    criminal_data: activity.criminalData,
    international_transfers: {
      flag: activity.transfers.flag,
      transfer_refs: activity.transfers.refs
    },
    retention_refs: activity.retention.refs,
    security_controls_refs: activity.security.refs,
    governance: {
      scope_notes: '',
      data_volume_scale: activity.dataVolumeScale,
      frequency: activity.frequency,
      data_source_types: [],
      automated_decision_making: activity.automatedDecisionMaking,
      profiling: activity.profiling,
      lawful_basis_refs: [],
      dpia_required: activity.dpiaRequired,
      dpia_refs: [],
      related_policies_refs: []
    }
  }, { summary: 'Created via activity creator wizard' })

  
  if (activity.flow.steps.length > 0) {
    await createOperationsFromFlow(ropa.ropa_id)
  }

  emit('complete', ropa)
}

async function createOperationsFromFlow(ropaId) {
  
  const ropa = store.ropaById[ropaId]
  if (!ropa?.linked_operation_chain_refs?.[0]) return

  const chainId = ropa.linked_operation_chain_refs[0]
  const chain = store.chainById[chainId]
  if (!chain) return

  
  const version = await store.ensureEditableFlowVersion(chainId)
  if (!version) return

  
  const stepIdMap = new Map()

  for (const flowStep of activity.flow.steps) {
    const step = await store.createOperationStep()
    if (!step) continue

    stepIdMap.set(flowStep.id, step.operation_step_id)

    
    const stepVersion = store.stepVersionById[step.current_version_id]
    if (stepVersion) {
      await store.updateStepVersion(stepVersion.version_id, {
        payload: {
          ...stepVersion.payload,
          step_type: flowStep.type || 'process',
          description: flowStep.description || flowStep.label || ''
        }
      })
    }

    await store.updateOperationStep(step.operation_step_id, {
      title: flowStep.label || `Step ${flowStep.id}`
    }, { summary: 'Set title from creator' })
  }

  
  const lanes = activity.flow.lanes.map(lane => ({
    lane_id: lane.id,
    name: lane.label,
    operations: activity.flow.steps
      .filter(s => s.laneId === lane.id)
      .map(s => stepIdMap.get(s.id))
      .filter(Boolean)
  }))

  
  await store.updateChainVersion(version.version_id, {
    payload: {
      ...version.payload,
      lanes: lanes.length > 0 ? lanes : [{ lane_id: 'lane_main', name: 'Main', operations: [] }]
    }
  })
}

function cancel() {
  emit('cancel')
}

import { provide } from 'vue'
provide('creatorActivity', activity)
provide('creatorStore', store)
</script>

<template>
  <div class="creator">
    <div class="creator-header">
      <h1 class="creator-title">Create Processing Activity</h1>
      <p class="creator-subtitle">We'll guide you through documenting this data processing activity.</p>
    </div>

    <div class="creator-progress">
      <button
        v-for="(step, index) in STEPS"
        :key="step.id"
        class="progress-step"
        :class="{
          'progress-step--active': index === currentStepIndex,
          'progress-step--completed': index < currentStepIndex,
          'progress-step--clickable': index <= currentStepIndex
        }"
        @click="goToStep(index)"
        :disabled="index > currentStepIndex + 1"
      >
        <span class="progress-step-number">{{ index + 1 }}</span>
        <span class="progress-step-label">{{ step.label }}</span>
      </button>
    </div>

    <div class="creator-body">
      <Transition name="slide" mode="out-in">
        <component
          :is="currentStep.component"
          :key="currentStep.id"
          :activity="activity"
        />
      </Transition>
    </div>

    <div class="creator-footer">
      <button class="c-btn c-btn-quiet" @click="cancel">
        Cancel
      </button>

      <div class="creator-footer-nav">
        <button
          v-if="canGoBack"
          class="c-btn c-btn-secondary"
          @click="goBack"
        >
          Back
        </button>

        <button
          v-if="!isLastStep"
          class="c-btn c-btn-primary"
          :disabled="!canGoNext"
          @click="goNext"
        >
          Continue
        </button>

        <button
          v-else
          class="c-btn c-btn-primary"
          @click="createActivity"
        >
          Create Activity
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.creator {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
  max-width: 900px;
  padding: 24px;
  margin: 0 auto;
  background: rgb(var(--bg) / 1);
}

.creator-header {
  text-align: center;
  padding: 24px 20px;
  border-bottom: 1px solid rgb(var(--border) / 1);
}

.creator-title {
  font-family: var(--font-serif);
  font-size: 1.5rem;
  font-weight: 500;
  color: rgb(var(--ink) / 1);
  margin: 0 0 8px;
}

.creator-subtitle {
  font-size: 0.9375rem;
  color: rgb(var(--muted) / 1);
  margin: 0;
}

.creator-progress {
  display: flex;
  justify-content: center;
  gap: 4px;
  padding: 20px;
  background: rgb(var(--panel) / 1);
  border-bottom: 1px solid rgb(var(--border) / 1);
}

.progress-step {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  border: none;
  background: transparent;
  border-radius: 999px;
  cursor: default;
  opacity: 0.4;
  transition: all 0.2s ease;
}

.progress-step--clickable {
  cursor: pointer;
}

.progress-step--clickable:hover {
  background: rgb(var(--panel-2) / 0.5);
}

.progress-step--active {
  opacity: 1;
  background: rgb(var(--primary) / 0.1);
}

.progress-step--completed {
  opacity: 0.7;
}

.progress-step-number {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: rgb(var(--border) / 1);
  font-size: 0.75rem;
  font-weight: 600;
  color: rgb(var(--muted) / 1);
}

.progress-step--active .progress-step-number {
  background: rgb(var(--primary) / 1);
  color: rgb(var(--primary-ink) / 1);
}

.progress-step--completed .progress-step-number {
  background: rgb(var(--primary) / 0.3);
  color: rgb(var(--primary) / 1);
}

.progress-step-label {
  font-size: 0.8125rem;
  font-weight: 500;
  color: rgb(var(--ink) / 1);
}

.creator-body {
  flex: 1;
  overflow-y: auto;
  padding: 32px 24px;
}

.creator-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
  border-top: 1px solid rgb(var(--border) / 1);
  background: rgb(var(--panel) / 1);
}

.creator-footer-nav {
  display: flex;
  gap: 12px;
}

.slide-enter-active,
.slide-leave-active {
  transition: all 0.25s ease;
}

.slide-enter-from {
  opacity: 0;
  transform: translateX(20px);
}

.slide-leave-to {
  opacity: 0;
  transform: translateX(-20px);
}
</style>
