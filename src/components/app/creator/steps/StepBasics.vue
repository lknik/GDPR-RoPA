<script setup>
import { inject } from 'vue'

const activity = inject('creatorActivity')

const roleOptions = [
  {
    value: 'controller',
    label: 'Controller',
    description: 'You decide what data to collect and how to use it'
  },
  {
    value: 'processor',
    label: 'Processor',
    description: 'You process data on behalf of another organization'
  },
  {
    value: 'joint',
    label: 'Joint Controller',
    description: 'You share decision-making with another organization'
  }
]
</script>

<template>
  <div class="step-basics">
    <div class="step-intro">
      <h2 class="step-title">Let's start with the basics</h2>
      <p class="step-description">
        Give this processing activity a name and brief description so you can easily identify it later.
      </p>
    </div>

    <div class="form-section">
      <div class="field">
        <label class="field-label">What should we call this activity?</label>
        <input
          v-model="activity.name"
          type="text"
          class="c-input c-input--large"
          placeholder="e.g., Customer Support Email Handling"
          autofocus
        />
        <p class="field-help">
          Choose a clear, descriptive name that identifies the processing purpose.
        </p>
      </div>

      <div class="field">
        <label class="field-label">Describe it briefly</label>
        <textarea
          v-model="activity.description"
          class="c-textarea"
          rows="3"
          placeholder="What does this processing activity involve? This helps you remember the context later."
        ></textarea>
      </div>
    </div>

    <div class="form-section">
      <div class="field">
        <label class="field-label">What's your role in this processing?</label>
        <p class="field-help" style="margin-bottom: 12px;">
          This determines which GDPR obligations apply to you.
        </p>

        <div class="role-cards">
          <button
            v-for="option in roleOptions"
            :key="option.value"
            class="role-card"
            :class="{ 'role-card--selected': activity.role === option.value }"
            @click="activity.role = option.value"
            type="button"
          >
            <span class="role-card-label">{{ option.label }}</span>
            <span class="role-card-description">{{ option.description }}</span>
          </button>
        </div>
      </div>
    </div>

    <div class="form-section form-section--optional">
      <div class="section-header">
        <span class="section-title">Ownership (optional)</span>
        <span class="section-badge">Can be added later</span>
      </div>

      <div class="field-row">
        <div class="field">
          <label class="field-label">Business owner</label>
          <input
            v-model="activity.businessOwner"
            type="text"
            class="c-input"
            placeholder="Person or team responsible"
          />
        </div>

        <div class="field">
          <label class="field-label">Process owner</label>
          <input
            v-model="activity.processOwner"
            type="text"
            class="c-input"
            placeholder="Person or team who manages this"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.step-basics {
  max-width: 640px;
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
  margin-bottom: 32px;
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

.section-badge {
  font-size: 0.75rem;
  color: rgb(var(--muted) / 1);
  padding: 2px 8px;
  background: rgb(var(--panel-2) / 1);
  border-radius: 4px;
}

.field {
  margin-bottom: 20px;
}

.field:last-child {
  margin-bottom: 0;
}

.field-label {
  display: block;
  font-size: 0.9375rem;
  font-weight: 500;
  color: rgb(var(--ink) / 1);
  margin-bottom: 8px;
}

.field-help {
  font-size: 0.8125rem;
  color: rgb(var(--muted) / 1);
  margin: 8px 0 0;
  line-height: 1.4;
}

.field-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.c-input--large {
  font-size: 1rem;
  padding: 14px 16px;
}

.role-cards {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.role-card {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 6px;
  padding: 16px;
  border: 1px solid rgb(var(--border) / 1);
  border-radius: 12px;
  background: rgb(var(--bg) / 1);
  cursor: pointer;
  transition: all 0.16s ease;
  text-align: left;
}

.role-card:hover {
  border-color: rgb(var(--primary) / 0.5);
  background: rgb(var(--panel) / 1);
}

.role-card--selected {
  border-color: rgb(var(--primary) / 1);
  background: rgb(var(--primary) / 0.05);
}

.role-card-label {
  font-size: 0.9375rem;
  font-weight: 600;
  color: rgb(var(--ink) / 1);
}

.role-card-description {
  font-size: 0.8125rem;
  color: rgb(var(--muted) / 1);
  line-height: 1.4;
}

.role-card--selected .role-card-label {
  color: rgb(var(--primary) / 1);
}
</style>
