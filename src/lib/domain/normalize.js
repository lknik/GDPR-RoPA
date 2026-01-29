
export function normalizeStatus(value) {
  if (value === 'some' || value === 'none' || value === 'unknown') return value
  return 'unknown'
}

export function normalizeFlag(value) {
  if (value === 'yes' || value === 'no' || value === 'unknown') return value
  return 'unknown'
}

export function normalizeStringArray(value) {
  if (!Array.isArray(value)) return []
  return value.map(v => String(v || '').trim()).filter(Boolean)
}

export function mergeContact(target, source) {
  if (!source || typeof source !== 'object') return
  if (typeof source.name === 'string') target.name = source.name
  if (typeof source.email === 'string') target.email = source.email
  if (typeof source.address === 'string') target.address = source.address
}

export function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0
}
