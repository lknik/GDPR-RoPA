export function makeId(prefix = 'id') {
  const cryptoObj = typeof crypto !== 'undefined' ? crypto : null
  if (cryptoObj?.randomUUID) return `${prefix}_${cryptoObj.randomUUID()}`
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}_${Date.now()}`
}

export function stableIdFrom(prefix, seed) {
  const base = String(seed || '').trim() || 'seed'
  const safe = base
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 48)
  return `${prefix}_${safe || 'seed'}`
}
