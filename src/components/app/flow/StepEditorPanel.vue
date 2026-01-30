<script setup>
import { ref, computed, watch } from 'vue'

const props = defineProps({
  step: { type: Object, required: true },
  stepTypes: { type: Array, default: () => [] }
})

const emit = defineEmits(['update', 'remove', 'close'])

const localStep = ref({ ...props.step })

watch(() => props.step, (newStep) => {
  localStep.value = { ...newStep }
}, { immediate: true })

let updateTimeout = null
function scheduleUpdate() {
  if (updateTimeout) clearTimeout(updateTimeout)
  updateTimeout = setTimeout(() => {
    emit('update', {
      label: localStep.value.label,
      description: localStep.value.description,
      type: localStep.value.type
    })
  }, 300)
}

function updateField(field, value) {
  localStep.value[field] = value
  scheduleUpdate()
}

function updateType(type) {
  localStep.value.type = type
  emit('update', { type })
}

function confirmRemove() {
  if (confirm('Remove this step? This cannot be undone.')) {
    emit('remove')
  }
}

const currentType = computed(() => {
  return props.stepTypes.find(t => t.value === localStep.value.type)
})
</script>

<template>
  <div class="step-editor-panel" @click.stop>
    <div class="panel-header">
      <h3 class="panel-title">Edit Step</h3>
      <button class="panel-close" @click="$emit('close')">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path d="M12 4L4 12M4 4L12 12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
        </svg>
      </button>
    </div>

    <div class="panel-body">
      <div class="field">
        <label class="field-label">Step name</label>
        <input
          :value="localStep.label"
          @input="updateField('label', $event.target.value)"
          type="text"
          class="c-input"
          placeholder="What does this step do?"
        />
      </div>

      <div class="field">
        <label class="field-label">Description</label>
        <textarea
          :value="localStep.description"
          @input="updateField('description', $event.target.value)"
          class="c-textarea"
          rows="2"
          placeholder="Optional details about this step..."
        ></textarea>
      </div>

      <div class="field">
        <label class="field-label">Step type</label>
        <div class="type-grid">
          <button
            v-for="type in stepTypes"
            :key="type.value"
            class="type-option"
            :class="{ 'type-option--selected': localStep.type === type.value }"
            @click="updateType(type.value)"
          >
            <span class="type-icon">{{ type.icon }}</span>
            <span class="type-label">{{ type.label }}</span>
          </button>
        </div>
      </div>

      <div class="field-divider"></div>

      <div class="field">
        <label class="field-label">Step ID</label>
        <code class="step-id">{{ step.id }}</code>
      </div>
    </div>

    <div class="panel-footer">
      <button class="c-btn c-btn-quiet delete-btn" @click="confirmRemove">
        Remove Step
      </button>
    </div>
  </div>
</template>

<style scoped>
.step-editor-panel {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  width: 320px;
  background: rgb(var(--panel) / 1);
  border-left: 1px solid rgb(var(--border) / 1);
  display: flex;
  flex-direction: column;
  z-index: 20;
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
  border-bottom: 1px solid rgb(var(--border) / 1);
}

.panel-title {
  font-family: var(--font-serif);
  font-size: 1rem;
  font-weight: 500;
  color: rgb(var(--ink) / 1);
  margin: 0;
}

.panel-close {
  width: 28px;
  height: 28px;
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

.panel-close:hover {
  background: rgb(var(--panel-2) / 1);
  color: rgb(var(--ink) / 1);
}

.panel-body {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
}

.field {
  margin-bottom: 16px;
}

.field:last-child {
  margin-bottom: 0;
}

.field-label {
  display: block;
  font-size: 0.8125rem;
  font-weight: 600;
  color: rgb(var(--ink) / 1);
  margin-bottom: 6px;
}

.field-divider {
  height: 1px;
  background: rgb(var(--border) / 1);
  margin: 20px 0;
}

.type-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 6px;
}

.type-option {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 10px 8px;
  border: 1px solid rgb(var(--border) / 1);
  border-radius: 8px;
  background: rgb(var(--bg) / 1);
  cursor: pointer;
  transition: all 0.16s ease;
}

.type-option:hover {
  border-color: rgb(var(--primary) / 0.5);
  background: rgb(var(--panel) / 1);
}

.type-option--selected {
  border-color: rgb(var(--primary) / 1);
  background: rgb(var(--primary) / 0.1);
}

.type-icon {
  font-size: 1.125rem;
}

.type-label {
  font-size: 0.75rem;
  font-weight: 500;
  color: rgb(var(--ink) / 1);
}

.type-option--selected .type-label {
  color: rgb(var(--primary) / 1);
}

.step-id {
  display: block;
  font-size: 0.75rem;
  color: rgb(var(--muted) / 1);
  background: rgb(var(--panel-2) / 1);
  padding: 6px 10px;
  border-radius: 6px;
  word-break: break-all;
}

.panel-footer {
  padding: 14px 16px;
  border-top: 1px solid rgb(var(--border) / 1);
}

.delete-btn {
  width: 100%;
  color: rgb(220 38 38 / 1);
  border-color: rgb(220 38 38 / 0.3);
}

.delete-btn:hover {
  background: rgb(220 38 38 / 0.1);
  border-color: rgb(220 38 38 / 0.5);
}
</style>
