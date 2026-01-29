<script setup>
import { computed } from 'vue'
import { useAppStore } from '../../../stores/appStore'
import TooltipIcon from '../TooltipIcon.vue'

const store = useAppStore()

const actor = computed(() => store.settings.actor)
const policy = computed(() => store.settings.governancePolicy)

function setActorPatch(patch) {
  store.updateSettings({
    actor: { ...store.settings.actor, ...patch }
  }, { summary: 'Updated actor settings' })
}

function setPolicyPatch(patch) {
  store.updateSettings({
    governancePolicy: { ...store.settings.governancePolicy, ...patch }
  }, { summary: 'Updated governance policy' })
}

function toggleTrigger(id) {
  const current = store.settings.governancePolicy?.materialChangeTriggers || {}
  setPolicyPatch({
    materialChangeTriggers: { ...current, [id]: !current[id] }
  })
}
</script>

<template>
  <div class="c-card">
    <div class="c-card-head">
      <h3 class="c-card-title">Actor</h3>
      <span class="c-kicker">local only</span>
    </div>

    <div class="c-grid-2">
      <div class="c-field">
        <label class="c-label">Display name</label>
        <input class="c-input" :value="actor.display_name" type="text" @input="setActorPatch({ display_name: $event.target.value })" />
      </div>
      <div class="c-field">
        <label class="c-label">Role</label>
        <div class="c-row" style="justify-content: space-between">
          <span class="c-help">Role controls what actions are shown.</span>
          <TooltipIcon text="Viewer: read-only. Editor: create/edit drafts. Approver: approve versions and RoPAs. Admin: includes hard delete for eligible drafts and workspace admin." />
        </div>
        <select class="c-select" :value="actor.role" @change="setActorPatch({ role: $event.target.value })">
          <option value="viewer">viewer</option>
          <option value="editor">editor</option>
          <option value="approver">approver</option>
          <option value="admin">admin</option>
        </select>
        <p class="c-help">UI enforcement only. No authentication in web-only v0.</p>
      </div>
    </div>

    <div class="c-field">
      <label class="c-label">Actor ID</label>
      <input class="c-input" :value="actor.actor_id" type="text" disabled />
    </div>
  </div>

  <div class="c-card">
    <div class="c-card-head">
      <h3 class="c-card-title">Governance policy</h3>
      <span class="c-kicker">controls workflow behavior</span>
    </div>

    <div class="c-grid-2">
      <div class="c-field">
        <label class="c-label">Review cadence</label>
        <select
          class="c-select"
          :value="policy.reviewCadence"
          @change="setPolicyPatch({ reviewCadence: $event.target.value })"
        >
          <option value="annual">annual</option>
        </select>
        <p class="c-help">Used by the "Schedule annual review" action.</p>
      </div>
      <div class="c-field">
        <label class="c-label">Segregation of duties</label>
        <label class="c-row" style="gap: 8px">
          <input
            type="checkbox"
            :checked="policy.segregationOfDuties?.preventSelfApproval"
            @change="setPolicyPatch({ segregationOfDuties: { ...policy.segregationOfDuties, preventSelfApproval: $event.target.checked } })"
          />
          <span class="c-help">Prevent self-approval (recommended)</span>
        </label>
      </div>
    </div>

    <div class="c-field" style="margin-top: 8px">
      <label class="c-label">Impact review policy</label>
      <label class="c-row" style="gap: 8px">
        <input
          type="checkbox"
          :checked="policy.impactReviewPolicy?.requireReviewBeforeActivation"
          @change="setPolicyPatch({ impactReviewPolicy: { ...policy.impactReviewPolicy, requireReviewBeforeActivation: $event.target.checked } })"
        />
        <span class="c-help">Require review tasks to be closed before activating new operation versions</span>
        <TooltipIcon text="When enabled: approving a step/flow that impacts active RoPAs creates review tasks and blocks activation until tasks are closed." />
      </label>
    </div>

    <div class="c-field" style="margin-top: 8px">
      <label class="c-label">Material change triggers (RoPA)</label>
      <div class="c-row" style="gap: 8px">
        <button class="c-btn c-btn-secondary" @click="toggleTrigger('purpose_change')">
          purpose_change: {{ policy.materialChangeTriggers?.purpose_change ? 'on' : 'off' }}
        </button>
        <button class="c-btn c-btn-secondary" @click="toggleTrigger('new_recipient_or_disclosure')">
          new_recipient_or_disclosure: {{ policy.materialChangeTriggers?.new_recipient_or_disclosure ? 'on' : 'off' }}
        </button>
        <button class="c-btn c-btn-secondary" @click="toggleTrigger('new_international_transfer')">
          new_international_transfer: {{ policy.materialChangeTriggers?.new_international_transfer ? 'on' : 'off' }}
        </button>
        <button class="c-btn c-btn-secondary" @click="toggleTrigger('significant_retention_change')">
          significant_retention_change: {{ policy.materialChangeTriggers?.significant_retention_change ? 'on' : 'off' }}
        </button>
      </div>
      <p class="c-help">v0 uses these to drive review tasks and state changes when operations are activated.</p>
    </div>
  </div>

  <div class="c-card">
    <div class="c-card-head">
      <h3 class="c-card-title">Operational notes</h3>
      <span class="c-kicker">limitations</span>
    </div>
    <div class="c-empty">
      This build is web-only and local-first. RBAC and audit logging are enforced in UI and stored locally. For real multi-user governance, add authentication and server-side controls later.
    </div>
  </div>
</template>
