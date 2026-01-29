const ROLE_POWER = { viewer: 0, editor: 1, approver: 2, admin: 3 }

export function hasPower(role, needed) {
  return (ROLE_POWER[role] ?? 0) >= (ROLE_POWER[needed] ?? 0)
}

export function canEditDrafts(actorRole) {
  return hasPower(actorRole, 'editor')
}

export function canApprove(actorRole) {
  return hasPower(actorRole, 'approver')
}

export function violatesSelfApproval({ changedBy, approverId, policy }) {
  if (!policy?.segregationOfDuties?.preventSelfApproval) return false
  if (!approverId) return false
  return Boolean(changedBy && approverId && changedBy === approverId)
}
