// shared/conflict.js
// Conflict detection helpers. Compares local vs server entity_version.
// No blind last-write-wins for academic/financial records.

export const ConflictType = Object.freeze({
  NONE: 'none',          // no conflict
  SERVER_NEWER: 'server_newer', // server version > local version
  LOCAL_NEWER: 'local_newer',   // local version > server version (push ok)
  DIVERGED: 'diverged'   // both changed since last sync (true conflict)
});

// Compare versions. lastSyncedVersion is the version known at last successful sync.
export function classifyConflict({ localVersion, serverVersion, lastSyncedVersion }) {
  const l = Number(localVersion) || 0;
  const s = Number(serverVersion) || 0;
  const base = Number(lastSyncedVersion) || 0;
  if (l === s) return ConflictType.NONE;
  if (base === 0) {
    // no prior sync baseline: treat any difference as server-authoritative if server newer
    return s > l ? ConflictType.SERVER_NEWER : ConflictType.LOCAL_NEWER;
  }
  const localChanged = l !== base;
  const serverChanged = s !== base;
  if (localChanged && serverChanged) return ConflictType.DIVERGED;
  if (serverChanged && !localChanged) return ConflictType.SERVER_NEWER;
  if (localChanged && !serverChanged) return ConflictType.LOCAL_NEWER;
  return ConflictType.NONE;
}

// Decide whether a push should proceed.
export function canPush(conflictType) {
  return conflictType === ConflictType.NONE ||
         conflictType === ConflictType.LOCAL_NEWER;
}

// Build a conflict record for storage/UI.
export function makeConflictRecord({ operationId, entity, entityId, local, server, reason }) {
  return {
    operationId,
    entity,
    entityId,
    local: local || null,
    server: server || null,
    reason: String(reason || 'version_mismatch'),
    detectedAt: Date.now(),
    resolved: false,
    resolution: null
  };
}

export default { ConflictType, classifyConflict, canPush, makeConflictRecord };