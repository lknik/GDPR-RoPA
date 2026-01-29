

const FIELDS = [
  { key: 'name', label: 'Name', weight: 1, check: r => Boolean(r.name?.trim()) },
  { key: 'purposes', label: 'Purposes (Art 30.1.b)', weight: 2, check: r => r.purposes?.items?.length > 0 },
  { key: 'data_subjects', label: 'Data subjects (Art 30.1.c)', weight: 2, check: r => r.data_subject_categories?.items?.length > 0 },
  { key: 'data_categories', label: 'Data categories (Art 30.1.c)', weight: 2, check: r => r.personal_data_categories?.items?.length > 0 },
  { key: 'recipients', label: 'Recipients (Art 30.1.d)', weight: 2, check: r => r.recipients?.status === 'none' || r.recipients?.items?.length > 0 },
  { key: 'transfers', label: 'Transfers (Art 30.1.e)', weight: 2, check: r => r.international_transfers?.flag !== 'unknown' },
  { key: 'retention', label: 'Retention (Art 30.1.f)', weight: 2, check: r => r.retention_refs?.length > 0 },
  { key: 'security', label: 'Security (Art 30.1.g)', weight: 2, check: r => r.security_controls_refs?.length > 0 },
  { key: 'business_owner', label: 'Business owner', weight: 1, check: r => Boolean(r.business_owner?.value?.trim()) },
  { key: 'operations', label: 'Linked operations', weight: 1, check: r => r.linked_operation_chain_refs?.length > 0 }
]

export function calculateRopaCompletion(ropa) {
  if (!ropa) return { percent: 0, missing: [], completed: [] }

  let totalWeight = 0
  let completedWeight = 0
  const missing = []
  const completed = []

  for (const field of FIELDS) {
    totalWeight += field.weight
    if (field.check(ropa)) {
      completedWeight += field.weight
      completed.push(field.label)
    } else {
      missing.push(field.label)
    }
  }

  const percent = totalWeight > 0 ? Math.round((completedWeight / totalWeight) * 100) : 0

  return { percent, missing, completed }
}

export function completionStatus(percent) {
  if (percent === 0) return 'empty'
  if (percent === 100) return 'complete'
  return 'partial'
}
