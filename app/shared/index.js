// shared/index.js
// Barrel export for the shared integration layer.

export { uuidv4, idempotencyKey } from './idempotency.js';
export { makeApiClient } from './api.js';
export { StorageKind, makeLocalStorageAdapter, makeIndexedDBAdapter, makeSQLiteAdapter } from './storage.js';
export { makeSyncQueue, OpStatus } from './sync-queue.js';
export { ConflictType, classifyConflict, canPush, makeConflictRecord } from './conflict.js';
export { makeOnlineStatus } from './online-status.js';
export { makeSyncEngine } from './sync-engine.js';
export { ensureStyles, showConflict, hideConflict } from './conflict-ui.js';

export default {};
