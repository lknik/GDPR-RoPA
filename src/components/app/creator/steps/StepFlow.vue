<script setup>
import { inject, ref, computed } from 'vue'
import FlowEditor from '../../flow/FlowEditor.vue'

const activity = inject('creatorActivity')
const store = inject('creatorStore')

const showHelp = ref(true)

function dismissHelp() {
  showHelp.value = false
}
</script>

<template>
  <div class="step-flow">
    <div class="step-intro">
      <h2 class="step-title">How does data flow through this activity?</h2>
      <p class="step-description">
        Build a visual representation of how personal data moves through your processing.
        This helps identify all the systems and parties involved.
      </p>
    </div>

    <div v-if="showHelp" class="help-banner">
      <div class="help-content">
        <strong>How to use the flow editor:</strong>
        <ul>
          <li><strong>Lanes</strong> represent different actors or systems (e.g., "Customer", "CRM System", "Support Team")</li>
          <li><strong>Steps</strong> are individual processing operations within each lane</li>
          <li><strong>Connections</strong> show how data flows between steps</li>
        </ul>
        <p>Start by adding a lane, then add steps within it. You can skip this and add the flow later.</p>
      </div>
      <button class="help-dismiss" @click="dismissHelp">Got it</button>
    </div>

    <div class="flow-container">
      <FlowEditor
        :lanes="activity.flow.lanes"
        :steps="activity.flow.steps"
        :connections="activity.flow.connections"
        @update:lanes="activity.flow.lanes = $event"
        @update:steps="activity.flow.steps = $event"
        @update:connections="activity.flow.connections = $event"
      />
    </div>

    <div class="step-footer">
      <p class="step-hint">
        Don't worry about getting it perfect - you can always edit the flow later.
      </p>
    </div>
  </div>
</template>

<style scoped>
.step-flow {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 500px;
}

.step-intro {
  margin-bottom: 20px;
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

.help-banner {
  display: flex;
  gap: 16px;
  padding: 16px;
  background: rgb(var(--primary) / 0.05);
  border: 1px solid rgb(var(--primary) / 0.2);
  border-radius: 12px;
  margin-bottom: 20px;
}

.help-content {
  flex: 1;
  font-size: 0.875rem;
  color: rgb(var(--ink) / 1);
  line-height: 1.5;
}

.help-content strong {
  color: rgb(var(--primary) / 1);
}

.help-content ul {
  margin: 8px 0;
  padding-left: 20px;
}

.help-content li {
  margin-bottom: 4px;
}

.help-content p {
  margin: 8px 0 0;
  color: rgb(var(--muted) / 1);
}

.help-dismiss {
  align-self: flex-start;
  padding: 6px 12px;
  border: 1px solid rgb(var(--primary) / 0.3);
  border-radius: 8px;
  background: transparent;
  color: rgb(var(--primary) / 1);
  font-size: 0.8125rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.16s ease;
}

.help-dismiss:hover {
  background: rgb(var(--primary) / 0.1);
}

.flow-container {
  flex: 1;
  min-height: 400px;
  border: 1px solid rgb(var(--border) / 1);
  border-radius: 14px;
  overflow: hidden;
  background: rgb(var(--bg) / 1);
}

.step-footer {
  margin-top: 16px;
}

.step-hint {
  font-size: 0.8125rem;
  color: rgb(var(--muted) / 1);
  text-align: center;
  margin: 0;
}
</style>
