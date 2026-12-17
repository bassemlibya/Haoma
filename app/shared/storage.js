// shared/storage.js
// Offline storage abstraction. Adapters: localStorage vault (existing), IndexedDB (web),
// SQLite (desktop/android via native bridge). No production files modified.

export const StorageKind = Object.freeze({
  LOCAL_VAULT: 'local_vault',   // existing encrypted localStorage vault
  INDEXED_DB: 'indexed_db',      // web/WebView offline cache
  SQLITE: 'sqlite'               // desktop (Python) / android (plugin)
});

// --- Adapter interface (documentation) ---
// Adapter must implement:
//   async get(key) -> any
//   async set(key, value) -> void
//   async del(key) -> void
//   async keys(prefix) -> string[]
//   async clear() -> void

// --- localStorage vault adapter (wraps existing app vault) ---
export function makeLocalStorageAdapter(scope) {
  const ns = (k) => `haoma:${scope || 'default'}:${k}`;
  return {
    async get(key) {
      try { const v = localStorage.getItem(ns(key)); return v == null ? null : JSON.parse(v); }
      catch (e) { return null; }
    },
    async set(key, value) {
      try { localStorage.setItem(ns(key), JSON.stringify(value)); }
      catch (e) { throw new Error('storage_write_failed'); }
    },
    async del(key) {
      try { localStorage.removeItem(ns(key)); } catch (e) {}
    },
    async keys(prefix) {
      const out = [];
      const p = ns(prefix || '');
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith(p)) out.push(k.slice(ns('').length));
      }
      return out;
    },
    async clear() {
      const keys = await this.keys('');
      for (const k of keys) await this.del(k);
    }
  };
}

// --- IndexedDB adapter skeleton (web + WebView) ---
// Opens (or creates) an IndexedDB database with one object store per "collection".
export function makeIndexedDBAdapter(dbName, version = 1) {
  const open = () => new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') { reject(new Error('indexeddb_unavailable')); return; }
    const req = indexedDB.open(dbName, version);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains('kv')) db.createObjectStore('kv', { keyPath: 'key' });
      if (!db.objectStoreNames.contains('outbox')) db.createObjectStore('outbox', { keyPath: 'operationId' });
      if (!db.objectStoreNames.contains('conflicts')) db.createObjectStore('conflicts', { keyPath: 'operationId' });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  const tx = async (store, mode, fn) => {
    const db = await open();
    return new Promise((resolve, reject) => {
      const t = db.transaction(store, mode);
      const s = t.objectStore(store);
      const r = fn(s);
      t.oncomplete = () => resolve(r && r.result !== undefined ? r.result : undefined);
      t.onerror = () => reject(t.error);
      if (r && typeof r.onsuccess === 'function') r.onsuccess = () => resolve(r.result);
    });
  };
  return {
    async get(key) {
      const db = await open();
      return new Promise((resolve, reject) => {
        const t = db.transaction('kv', 'readonly');
        const r = t.objectStore('kv').get(key);
        r.onsuccess = () => resolve(r.result ? r.result.value : null);
        r.onerror = () => reject(r.error);
      });
    },
    async set(key, value) {
      const db = await open();
      return new Promise((resolve, reject) => {
        const t = db.transaction('kv', 'readwrite');
        t.objectStore('kv').put({ key, value, updatedAt: Date.now() });
        t.oncomplete = () => resolve();
        t.onerror = () => reject(t.error);
      });
    },
    async del(key) {
      const db = await open();
      return new Promise((resolve, reject) => {
        const t = db.transaction('kv', 'readwrite');
        t.objectStore('kv').delete(key);
        t.oncomplete = () => resolve();
        t.onerror = () => reject(t.error);
      });
    },
    async keys(prefix) {
      const db = await open();
      return new Promise((resolve, reject) => {
        const t = db.transaction('kv', 'readonly');
        const r = t.objectStore('kv').getAllKeys();
        r.onsuccess = () => resolve((r.result || []).filter(k => !prefix || String(k).startsWith(prefix)));
        r.onerror = () => reject(r.error);
      });
    },
    async clear() {
      const db = await open();
      return new Promise((resolve, reject) => {
        const t = db.transaction('kv', 'readwrite');
        t.objectStore('kv').clear();
        t.oncomplete = () => resolve();
        t.onerror = () => reject(t.error);
      });
    }
  };
}

// --- SQLite adapter placeholder (desktop/android native bridge) ---
// In Desktop (Python) and Android (plugin), SQLite is accessed via native bridge.
// This adapter expects a bridge object with get/set/del/keys/clear async methods.
export function makeSQLiteAdapter(bridge) {
  if (!bridge) throw new Error('sqlite_bridge_required');
  return {
    get: (k) => bridge.get(k),
    set: (k, v) => bridge.set(k, v),
    del: (k) => bridge.del(k),
    keys: (p) => bridge.keys(p),
    clear: () => bridge.clear()
  };
}

export default { StorageKind, makeLocalStorageAdapter, makeIndexedDBAdapter, makeSQLiteAdapter };