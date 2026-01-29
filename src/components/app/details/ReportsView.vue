<script setup>
import { computed } from 'vue'
import { useAppStore } from '../../../stores/appStore'
import { validateRopaForApproval } from '../../../lib/domain/validateRopa'

const store = useAppStore()

const ropaCompleteness = computed(() => {
  return store.ropaEntries.map(r => {
    const res = validateRopaForApproval(r, { chainsById: store.chainById, chainVersionsById: store.chainVersionById })
    return {
      ropa_id: r.ropa_id,
      name: r.name,
      status: r.status,
      ok: res.ok,
      errorCount: res.errors.length,
      errors: res.errors
    }
  })
})

function parseIso(iso) {
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? null : d
}

const reviewDue = computed(() => {
  const now = new Date()
  return store.ropaEntries
    .filter(r => r.status === 'active')
    .filter(r => {
      const d = parseIso(r.next_review_due_at)
      return d ? d.getTime() <= now.getTime() : false
    })
})

const transfersReport = computed(() => {
  return store.transferCatalog.map(t => {
    const ropas = store.ropaEntries.filter(r => (r.international_transfers?.transfer_refs || []).includes(t.transfer_id))
    return { transfer: t, ropas }
  })
})

const vendorReport = computed(() => {
  const vendors = store.parties.filter(p => ['vendor', 'processor', 'sub_processor', 'recipient'].includes(p.party_type))

  function ropaUsesParty(ropa, partyId) {
    const direct = Array.isArray(ropa?.recipients?.items) ? ropa.recipients.items : []
    const directHit = direct.some(it => it && typeof it === 'object' && it.ref_type === 'party' && it.party_id === partyId)
    const derived = store.derivedByRopaId[ropa.ropa_id]
    const derivedHit = Array.isArray(derived?.recipients) && derived.recipients.includes(partyId)
    return directHit || derivedHit
  }

  return vendors.map(v => {
    const ropas = store.ropaEntries.filter(r => ropaUsesParty(r, v.party_id))
    const systems = new Set()
    for (const r of ropas) {
      const d = store.derivedByRopaId[r.ropa_id]
      for (const sysId of d?.systems || []) systems.add(sysId)
    }
    return { vendor: v, ropas, systems: Array.from(systems) }
  })
})

const highRiskIndicators = computed(() => {
  return store.ropaEntries
    .filter(r => r.status === 'active' || r.status === 'in_review')
    .map(r => {
      const flags = []
      if (r.special_categories?.flag === 'yes') flags.push('special_categories')
      if (r.criminal_data?.flag === 'yes') flags.push('criminal_data')
      if (r.governance?.data_volume_scale === 'high') flags.push('large_scale')
      if (r.governance?.automated_decision_making?.flag === 'yes') flags.push('automated_decision')
      if (r.governance?.profiling?.flag === 'yes') flags.push('profiling')
      if (r.international_transfers?.flag === 'yes') flags.push('cross_border')
      return { ropa: r, flags }
    })
    .filter(x => x.flags.length > 0)
})

const changeLog = computed(() => {
  const now = Date.now()
  const since = now - 90 * 24 * 60 * 60 * 1000
  const recent = store.auditLog.filter(e => {
    const d = parseIso(e.timestamp)
    return d ? d.getTime() >= since : false
  })

  const counts = {}
  for (const e of recent) {
    const key = `${e.action_type}:${e.object_type}`
    counts[key] = (counts[key] || 0) + 1
  }

  return {
    total: recent.length,
    counts: Object.entries(counts)
      .map(([k, v]) => ({ key: k, count: v }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 12)
  }
})

function nameForSystem(id) {
  const s = store.systemById[id]
  return s ? s.name || id : id
}
</script>

<template>
  <div class="c-card">
    <div class="c-card-head">
      <h3 class="c-card-title">RoPA completeness</h3>
      <span class="c-kicker">approval gate preview</span>
    </div>

    <table class="c-table">
      <thead>
        <tr>
          <th>RoPA</th>
          <th>Status</th>
          <th>Complete</th>
          <th>Errors</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="r in ropaCompleteness" :key="r.ropa_id" style="cursor: pointer" @click="store.setActiveArea('ropa'); store.select('ropa_id', r.ropa_id)">
          <td>
            <div style="font-weight: 650">{{ r.name || 'Untitled' }}</div>
            <div class="c-kicker" style="margin-top: 2px">{{ r.ropa_id }}</div>
          </td>
          <td><span class="c-badge">{{ r.status }}</span></td>
          <td>
            <span class="c-badge" :class="r.ok ? 'c-badge-ok' : 'c-badge-warn'">{{ r.ok ? 'yes' : 'no' }}</span>
          </td>
          <td>{{ r.errorCount }}</td>
        </tr>
      </tbody>
    </table>
  </div>

  <div class="c-card">
    <div class="c-card-head">
      <h3 class="c-card-title">Reviews due</h3>
      <span class="c-badge">{{ reviewDue.length }}</span>
    </div>

    <div v-if="reviewDue.length === 0" class="c-empty">No active RoPAs are due.</div>
    <table v-else class="c-table">
      <thead>
        <tr>
          <th>RoPA</th>
          <th>Due</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="r in reviewDue" :key="r.ropa_id" style="cursor: pointer" @click="store.setActiveArea('ropa'); store.select('ropa_id', r.ropa_id)">
          <td>{{ r.name || r.ropa_id }}</td>
          <td><code>{{ r.next_review_due_at }}</code></td>
        </tr>
      </tbody>
    </table>
  </div>

  <div class="c-card">
    <div class="c-card-head">
      <h3 class="c-card-title">Transfers</h3>
      <span class="c-kicker">by transfer record</span>
    </div>

    <div v-if="store.transferCatalog.length === 0" class="c-empty">No transfer records in catalog.</div>
    <table v-else class="c-table">
      <thead>
        <tr>
          <th>Transfer</th>
          <th>Linked RoPAs</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in transfersReport" :key="row.transfer.transfer_id">
          <td>
            <div style="font-weight: 650">{{ row.transfer.name || row.transfer.transfer_id }}</div>
            <div class="c-kicker" style="margin-top: 2px">{{ row.transfer.transfer_id }}</div>
          </td>
          <td>{{ row.ropas.length }}</td>
        </tr>
      </tbody>
    </table>
  </div>

  <div class="c-card">
    <div class="c-card-head">
      <h3 class="c-card-title">Vendors and recipients</h3>
      <span class="c-kicker">linked processing activities and systems</span>
    </div>

    <div v-if="vendorReport.length === 0" class="c-empty">No parties in catalog.</div>
    <table v-else class="c-table">
      <thead>
        <tr>
          <th>Party</th>
          <th>RoPAs</th>
          <th>Systems</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in vendorReport" :key="row.vendor.party_id">
          <td>
            <div style="font-weight: 650">{{ row.vendor.name || row.vendor.party_id }}</div>
            <div class="c-kicker" style="margin-top: 2px">{{ row.vendor.party_type }}</div>
          </td>
          <td>{{ row.ropas.length }}</td>
          <td>{{ row.systems.map(nameForSystem).slice(0, 3).join(', ') }}<span v-if="row.systems.length > 3">…</span></td>
        </tr>
      </tbody>
    </table>
  </div>

  <div class="c-card">
    <div class="c-card-head">
      <h3 class="c-card-title">High-risk indicators</h3>
      <span class="c-kicker">flags</span>
    </div>

    <div v-if="highRiskIndicators.length === 0" class="c-empty">No indicators flagged.</div>
    <table v-else class="c-table">
      <thead>
        <tr>
          <th>RoPA</th>
          <th>Indicators</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="x in highRiskIndicators" :key="x.ropa.ropa_id" style="cursor: pointer" @click="store.setActiveArea('ropa'); store.select('ropa_id', x.ropa.ropa_id)">
          <td>{{ x.ropa.name || x.ropa.ropa_id }}</td>
          <td>{{ x.flags.join(', ') }}</td>
        </tr>
      </tbody>
    </table>
  </div>

  <div class="c-card">
    <div class="c-card-head">
      <h3 class="c-card-title">Change log</h3>
      <span class="c-kicker">last 90 days</span>
    </div>

    <div class="c-row" style="justify-content: space-between">
      <span class="c-badge">events: {{ changeLog.total }}</span>
    </div>

    <table class="c-table" style="margin-top: 10px">
      <thead>
        <tr>
          <th>Action</th>
          <th>Count</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="c in changeLog.counts" :key="c.key">
          <td>{{ c.key }}</td>
          <td>{{ c.count }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
