const DB_NAME = 'copperleaf-audit-desk'
const DB_VERSION = 2

function reqToPromise(req) {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

function txDone(tx) {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve(true)
    tx.onabort = () => reject(tx.error)
    tx.onerror = () => reject(tx.error)
  })
}

export async function openDb() {
  const req = indexedDB.open(DB_NAME, DB_VERSION)

  req.onupgradeneeded = () => {
    const db = req.result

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
    }

    if (!db.objectStoreNames.contains('operation_step_versions')) {
      const s = db.createObjectStore('operation_step_versions', { keyPath: 'version_id' })
      s.createIndex('by_parent', 'parent_object_id', { unique: false })
      s.createIndex('by_approval_state', 'approval_state', { unique: false })
    }

    if (!db.objectStoreNames.contains('operation_chains')) {
      const s = db.createObjectStore('operation_chains', { keyPath: 'operation_chain_id' })
      s.createIndex('by_status', 'status', { unique: false })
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
  }

  const db = await reqToPromise(req)
  return db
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
