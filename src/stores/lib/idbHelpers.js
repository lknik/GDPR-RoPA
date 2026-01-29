import { toRaw } from 'vue'
import { putRecord, putMany } from '../../lib/db/idb'

export function cloneForIdb(value) {
  const seen = new WeakMap()

  function deproxy(v) {
    if (v === null || v === undefined) return v
    const t = typeof v
    if (t === 'string' || t === 'number' || t === 'boolean') return v
    if (t === 'function') return undefined
    if (t !== 'object') return v

    if (v instanceof Date) return v.toISOString()

    const raw = toRaw(v)

    if (seen.has(raw)) return seen.get(raw)

    if (Array.isArray(raw)) {
      const arr = []
      seen.set(raw, arr)
      for (const item of raw) arr.push(deproxy(item))
      return arr
    }

    const proto = Object.getPrototypeOf(raw)
    const isPlain = proto === Object.prototype || proto === null
    if (!isPlain) {
      try {
        return JSON.parse(JSON.stringify(raw))
      } catch {
        return String(raw)
      }
    }

    const out = {}
    seen.set(raw, out)
    for (const k of Object.keys(raw)) {
      const dv = deproxy(raw[k])
      if (dv !== undefined) out[k] = dv
    }
    return out
  }

  const plain = deproxy(value)
  if (typeof structuredClone === 'function') {
    try {
      return structuredClone(plain)
    } catch {
      
    }
  }

  try {
    return JSON.parse(JSON.stringify(plain))
  } catch {
    return plain
  }
}

export async function putSafe(db, storeName, value) {
  if (!db) return false
  return putRecord(db, storeName, cloneForIdb(value))
}

export async function putManySafe(db, storeName, values) {
  if (!db) return false
  const list = Array.isArray(values) ? values : []
  return putMany(db, storeName, list.map(v => cloneForIdb(v)))
}
