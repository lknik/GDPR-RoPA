const DEFAULT_DB_NAME = 'copperleaf-audit-desk'
const DB_VERSION = 3

const OPEN_TIMEOUT_MS = 2500
const REQ_TIMEOUT_MS = 5000
const TX_TIMEOUT_MS = 5000

const IDB_CHANNEL = 'copperleaf:idb'
const IDB_NAME_OVERRIDE_KEY = 'copperleaf:idb_name_override'

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

function nowCompact() {
  return new Date().toISOString().replace(/[-:.TZ]/g, '')
}

function getDbName() {
  try {
    const v = localStorage.getItem(IDB_NAME_OVERRIDE_KEY)
    if (typeof v === 'string' && v.trim()) return v.trim()
  } catch {
    
  }
  return DEFAULT_DB_NAME
}

function setDbNameOverride(nextName) {
  try {
    localStorage.setItem(IDB_NAME_OVERRIDE_KEY, String(nextName))
  } catch {
    
  }
}

function makeFreshDbName() {
  return `${DEFAULT_DB_NAME}:fresh:${nowCompact()}`
}

function requestOtherTabsCloseDb() {
  try {
    if (typeof BroadcastChannel === 'undefined') return
    const bc = new BroadcastChannel(IDB_CHANNEL)
    bc.postMessage({ type: 'please-close-db', dbName: getDbName() })
    bc.close()
  } catch {
    
  }
}

async function openDbOnce({ dbName, version, timeoutMs }) {
  const req = typeof version === 'number' ? indexedDB.open(dbName, version) : indexedDB.open(dbName)

  return await new Promise((resolve, reject) => {
    let settled = false
    const timeoutId = setTimeout(() => {
      if (settled) return
      settled = true
      const err = new Error(
        `Timed out opening local database after ${Math.round(timeoutMs / 1000)}s. ` +
          'This usually means a stuck IndexedDB upgrade, a blocked database, or a wedged browser state.'
      )
      err.code = 'IDB_OPEN_TIMEOUT'
      reject(err)
    }, timeoutMs)

    function doneOk(db) {
      if (settled) {
        try {
          db?.close?.()
        } catch {
          
        }
        return
      }
      settled = true
      clearTimeout(timeoutId)
      resolve(db)
    }

    function doneErr(err) {
      if (settled) return
      settled = true
      clearTimeout(timeoutId)
      reject(err)
    }

    req.onblocked = () => {
      const err = new Error(
        'IndexedDB upgrade is blocked. Close other Copperleaf Audit Desk tabs/windows and reload. ' +
          'If the problem persists, use Reset local workspace.'
      )
      err.code = 'IDB_BLOCKED'
      doneErr(err)
    }

    req.onerror = () => {
      const err = req.error || new Error('Failed to open local database')
      err.code = err.code || 'IDB_OPEN_ERROR'
      doneErr(err)
    }

    req.onsuccess = () => {
      const db = req.result
      db.onversionchange = () => {
        try {
          db.close()
        } catch {
          
        }
      }
      doneOk(db)
    }

    req.onupgradeneeded = () => {
      try {
        const db = req.result
        const tx = req.transaction

        if (!db.objectStoreNames.contains('settings')) {
          db.createObjectStore('settings', { keyPath: 'key' })
        }

        if (!db.objectStoreNames.contains('ropa_entries')) {
          const s = db.createObjectStore('ropa_entries', { keyPath: 'ropa_id' })
          s.createIndex('by_status', 'status', { unique: false })
          s.createIndex('by_next_review_due_at', 'next_review_due_at', { unique: false })
        }

        if (!db.objectStoreNames.contains('operation_steps')) {
          const s = db.createObjectStore('operation_steps', { keyPath: 'operation_step_id' })
          s.createIndex('by_status', 'status', { unique: false })
          s.createIndex('by_ropa', 'ropa_id', { unique: false })
        } else if (tx) {
          const s = tx.objectStore('operation_steps')
          if (!s.indexNames.contains('by_ropa')) s.createIndex('by_ropa', 'ropa_id', { unique: false })
        }

        if (!db.objectStoreNames.contains('operation_step_versions')) {
          const s = db.createObjectStore('operation_step_versions', { keyPath: 'version_id' })
          s.createIndex('by_parent', 'parent_object_id', { unique: false })
          s.createIndex('by_approval_state', 'approval_state', { unique: false })
        }

        if (!db.objectStoreNames.contains('operation_chains')) {
          const s = db.createObjectStore('operation_chains', { keyPath: 'operation_chain_id' })
          s.createIndex('by_status', 'status', { unique: false })
          s.createIndex('by_ropa', 'ropa_id', { unique: false })
        } else if (tx) {
          const s = tx.objectStore('operation_chains')
          if (!s.indexNames.contains('by_ropa')) s.createIndex('by_ropa', 'ropa_id', { unique: false })
        }

        if (!db.objectStoreNames.contains('operation_chain_versions')) {
          const s = db.createObjectStore('operation_chain_versions', { keyPath: 'version_id' })
          s.createIndex('by_parent', 'parent_object_id', { unique: false })
          s.createIndex('by_approval_state', 'approval_state', { unique: false })
        }

        if (!db.objectStoreNames.contains('system_assets')) {
          const s = db.createObjectStore('system_assets', { keyPath: 'system_asset_id' })
          s.createIndex('by_status', 'status', { unique: false })
        }

        if (!db.objectStoreNames.contains('parties')) {
          const s = db.createObjectStore('parties', { keyPath: 'party_id' })
          s.createIndex('by_type', 'party_type', { unique: false })
          s.createIndex('by_status', 'status', { unique: false })
        }

        if (!db.objectStoreNames.contains('transfer_catalog')) {
          db.createObjectStore('transfer_catalog', { keyPath: 'transfer_id' })
        }

        if (!db.objectStoreNames.contains('retention_catalog')) {
          db.createObjectStore('retention_catalog', { keyPath: 'retention_id' })
        }

        if (!db.objectStoreNames.contains('controls_catalog')) {
          db.createObjectStore('controls_catalog', { keyPath: 'control_id' })
        }

        if (!db.objectStoreNames.contains('taxonomy')) {
          db.createObjectStore('taxonomy', { keyPath: 'taxonomy_id' })
        }

        if (!db.objectStoreNames.contains('dpia_register')) {
          db.createObjectStore('dpia_register', { keyPath: 'dpia_id' })
        }

        if (!db.objectStoreNames.contains('review_tasks')) {
          const s = db.createObjectStore('review_tasks', { keyPath: 'task_id' })
          s.createIndex('by_status', 'status', { unique: false })
          s.createIndex('by_due_at', 'due_at', { unique: false })
        }

        if (!db.objectStoreNames.contains('audit_log')) {
          const s = db.createObjectStore('audit_log', { keyPath: 'event_id' })
          s.createIndex('by_timestamp', 'timestamp', { unique: false })
          s.createIndex('by_object', ['object_type', 'object_id'], { unique: false })
        }

        if (!db.objectStoreNames.contains('risks')) {
          const s = db.createObjectStore('risks', { keyPath: 'risk_id' })
          s.createIndex('by_ropa', 'ropa_id', { unique: false })
          s.createIndex('by_created_at', 'created_at', { unique: false })
        }

        if (!db.objectStoreNames.contains('breach_incidents')) {
          const s = db.createObjectStore('breach_incidents', { keyPath: 'incident_id' })
          s.createIndex('by_ropa', 'ropa_id', { unique: false })
          s.createIndex('by_created_at', 'created_at', { unique: false })
        }

        if (!db.objectStoreNames.contains('requirement_libraries')) {
          db.createObjectStore('requirement_libraries', { keyPath: 'library_id' })
        }

        if (!db.objectStoreNames.contains('requirements')) {
          const s = db.createObjectStore('requirements', { keyPath: ['library_id', 'id'] })
          s.createIndex('by_library', 'library_id', { unique: false })
        }
      } catch (e) {
        try {
          req.transaction?.abort?.()
        } catch {
          
        }
        const err = e instanceof Error ? e : new Error(String(e))
        err.code = err.code || 'IDB_UPGRADE_ERROR'
        doneErr(err)
      }
    }
  })
}

async function deleteDbBestEffort(dbName) {
  try {
    await Promise.race([
      new Promise(resolve => {
        const req = indexedDB.deleteDatabase(dbName)
        req.onsuccess = () => resolve(true)
        req.onerror = () => resolve(true)
        req.onblocked = () => resolve(true)
      }),
      sleep(800)
    ])
  } catch {
    
  }
}

function reqToPromise(req) {
  return new Promise((resolve, reject) => {
    let settled = false
    const timeoutId = setTimeout(() => {
      if (settled) return
      settled = true
      const err = new Error(`IndexedDB request timed out after ${Math.round(REQ_TIMEOUT_MS / 1000)}s`)
      err.code = 'IDB_REQ_TIMEOUT'
      reject(err)
    }, REQ_TIMEOUT_MS)

    req.onsuccess = () => {
      if (settled) return
      settled = true
      clearTimeout(timeoutId)
      resolve(req.result)
    }
    req.onerror = () => {
      if (settled) return
      settled = true
      clearTimeout(timeoutId)
      reject(req.error)
    }
  })
}

function txDone(tx) {
  return new Promise((resolve, reject) => {
    let settled = false
    const timeoutId = setTimeout(() => {
      if (settled) return
      settled = true
      try {
        tx.abort()
      } catch {
        
      }
      const err = new Error(`IndexedDB transaction timed out after ${Math.round(TX_TIMEOUT_MS / 1000)}s`)
      err.code = 'IDB_TX_TIMEOUT'
      reject(err)
    }, TX_TIMEOUT_MS)

    function finishOk() {
      if (settled) return
      settled = true
      clearTimeout(timeoutId)
      resolve(true)
    }

    function finishErr() {
      if (settled) return
      settled = true
      clearTimeout(timeoutId)
      reject(tx.error)
    }

    tx.oncomplete = () => finishOk()
    tx.onabort = () => finishErr()
    tx.onerror = () => finishErr()
  })
}

export async function openDb() {
  const dbName = getDbName()

  
  try {
    const existing = await openDbOnce({ dbName, version: undefined, timeoutMs: Math.min(OPEN_TIMEOUT_MS, 1200) })
    const v = typeof existing?.version === 'number' ? existing.version : null
    if (v === DB_VERSION) return existing
    if (typeof v === 'number' && v > DB_VERSION) {
      try {
        existing.close()
      } catch {
        
      }
      const err = new Error(`Local database version (${v}) is newer than this app expects (${DB_VERSION}).`)
      err.code = 'IDB_VERSION_TOO_NEW'
      throw err
    }
    
    try {
      existing.close()
    } catch {
      
    }
  } catch {
    
  }

  
  try {
    return await openDbOnce({ dbName, version: DB_VERSION, timeoutMs: OPEN_TIMEOUT_MS })
  } catch (e) {
    if (e?.code === 'IDB_OPEN_TIMEOUT') {
      // Some Chrome states wedge without firing `blocked` or `error`.
      
      requestOtherTabsCloseDb()
      await sleep(350)
      try {
        return await openDbOnce({ dbName, version: DB_VERSION, timeoutMs: OPEN_TIMEOUT_MS })
      } catch (e2) {
        
        if (e2?.code === 'IDB_OPEN_TIMEOUT' || e2?.code === 'IDB_BLOCKED') {
          await deleteDbBestEffort(dbName)
          const fresh = makeFreshDbName()
          setDbNameOverride(fresh)
          return await openDbOnce({ dbName: fresh, version: DB_VERSION, timeoutMs: OPEN_TIMEOUT_MS })
        }
        throw e2
      }
    }
    throw e
  }
}

export async function getRecord(db, storeName, key) {
  const tx = db.transaction([storeName], 'readonly')
  const store = tx.objectStore(storeName)
  const res = await reqToPromise(store.get(key))
  await txDone(tx)
  return res
}

export async function getAll(db, storeName) {
  const tx = db.transaction([storeName], 'readonly')
  const store = tx.objectStore(storeName)
  const res = await reqToPromise(store.getAll())
  await txDone(tx)
  return Array.isArray(res) ? res : []
}

export async function putRecord(db, storeName, value) {
  const tx = db.transaction([storeName], 'readwrite')
  tx.objectStore(storeName).put(value)
  await txDone(tx)
  return true
}

export async function putMany(db, storeName, values) {
  const tx = db.transaction([storeName], 'readwrite')
  const store = tx.objectStore(storeName)
  for (const v of values) store.put(v)
  await txDone(tx)
  return true
}

export async function deleteRecord(db, storeName, key) {
  const tx = db.transaction([storeName], 'readwrite')
  tx.objectStore(storeName).delete(key)
  await txDone(tx)
  return true
}

export async function clearStore(db, storeName) {
  const tx = db.transaction([storeName], 'readwrite')
  tx.objectStore(storeName).clear()
  await txDone(tx)
  return true
}

export async function getAllByIndex(db, storeName, indexName, query) {
  const tx = db.transaction([storeName], 'readonly')
  const store = tx.objectStore(storeName)
  const idx = store.index(indexName)
  const res = await reqToPromise(idx.getAll(query))
  await txDone(tx)
  return Array.isArray(res) ? res : []
}
