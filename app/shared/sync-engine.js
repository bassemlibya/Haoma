// shared/sync-engine.js
// Drains the outbox when online. Retry/backoff/checkpoint/conflict handling.
// Phase 3.

export function makeSyncEngine({ queue, api, storage, onStatus, onConflict, conflictStoreKey = 'conflicts' } = {}) {
  let running = false;
  let timer = null;
  let lastSync = 0;

  async function readConflicts() {
    if (!storage) return [];
    const v = await storage.get(conflictStoreKey);
    return Array.isArray(v) ? v : [];
  }
  async function writeConflicts(arr) {
    if (!storage) return;
    await storage.set(conflictStoreKey, arr);
  }

  async function replayOp(op) {
    const payload = op.payload || {};
    const method = (payload.method || op.type || 'POST').toUpperCase();
    const path = payload.path;
    const body = payload.body;
    const idem = op.idempotencyKey || null;
    await queue.markInFlight(op.operationId);
    const r = await api.request(method, path, body, {
      idempotencyKey: idem || undefined,
      credentials: 'include'
    });
    // Determine success: if queued again (offline) keep pending.
    if (r && r.queued) {
      await queue.markFailed(op.operationId, 'still_offline');
      return { ok: false, retried: true };
    }
    if (r && r.ok) {
      await queue.markDone(op.operationId, { since: Date.now(), serverTime: Date.now() });
      if (storage) await storage.set('last_sync', Date.now());
      lastSync = Date.now();
      // checkpoint
      try { await queue.setCheckpoint({ since: lastSync, serverTime: lastSync }); } catch (e) {}
      return { ok: true };
    }
    // Conflict detection: 409 or version mismatch
    if (r && (r.status === 409 || r.status === 412)) {
      const rec = {
        operationId: op.operationId,
        entity: op.entity,
        entityId: op.entityId,
        local: body || null,
        server: (r.data && r.data.server) ? r.data.server : null,
        reason: (r.data && r.data.error) ? r.data.error : 'version_mismatch',
        detectedAt: Date.now(),
        resolved: false,
        resolution: null
      };
      const conflicts = await readConflicts();
      conflicts.push(rec);
      await writeConflicts(conflicts);
      await queue.markConflict(op.operationId, rec.reason);
      if (typeof onConflict === 'function') try { onConflict(rec); } catch (e) {}
      return { ok: false, conflict: true };
    }
    await queue.markFailed(op.operationId, (r && (r.data && (r.data.error || r.data.message))) || ('http_' + (r && r.status)));
    return { ok: false, failed: true };
  }

  async function drain() {
    if (running) return { skipped: true };
    running = true;
    const results = { processed: 0, ok: 0, failed: 0, conflicts: 0 };
    try {
      const ready = await queue.readyToSync();
      for (const op of ready) {
        const res = await replayOp(op);
        results.processed++;
        if (res.ok) results.ok++;
        else if (res.conflict) results.conflicts++;
        else results.failed++;
      }
    } finally {
      running = false;
      if (typeof onStatus === 'function') {
        try { onStatus(await getStatus()); } catch (e) {}
      }
    }
    return results;
  }

  async function getStatus() {
    const pending = await queue.pending();
    const conflicts = await readConflicts();
    const cp = await queue.getCheckpoint();
    return {
      online: (typeof navigator !== 'undefined') ? !!navigator.onLine : true,
      pending: pending.length,
      conflicts: conflicts.filter(c => !c.resolved).length,
      lastSync,
      checkpoint: cp
    };
  }

  function startAuto(intervalMs = 30000) {
    if (timer) return;
    // drain on reconnect
    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => { drain().catch(() => {}); });
    }
    timer = setInterval(() => {
      if (typeof navigator !== 'undefined' && navigator.onLine) drain().catch(() => {});
    }, intervalMs);
    // initial drain
    if (typeof navigator === 'undefined' || navigator.onLine) drain().catch(() => {});
  }

  function stopAuto() {
    if (timer) { clearInterval(timer); timer = null; }
  }

  return { drain, getStatus, startAuto, stopAuto, replayOp };
}

export default { makeSyncEngine };