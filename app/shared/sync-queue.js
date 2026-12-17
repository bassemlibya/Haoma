// shared/sync-queue.js
// Outbox sync queue. Stores pending operations locally; drains when online.
// Each operation has a unique operationId (UUID) for idempotency.

import { uuidv4 } from './idempotency.js';

export const OpStatus = Object.freeze({
  PENDING: 'pending',
  IN_FLIGHT: 'in_flight',
  DONE: 'done',
  FAILED: 'failed',
  CONFLICT: 'conflict'
});

const DEFAULT_BACKOFF = [1000, 2000, 5000, 10000, 30000, 60000];

export function makeSyncQueue(adapter) {
  // adapter: storage adapter with get/set/del/keys for 'outbox' and 'checkpoint'
  const OUTBOX_KEY = 'outbox'; // stored as a single array under this key (simple; swap to per-op keys for scale)

  async function readOutbox() {
    const v = await adapter.get(OUTBOX_KEY);
    return Array.isArray(v) ? v : [];
  }
  async function writeOutbox(arr) {
    await adapter.set(OUTBOX_KEY, arr);
  }

  return {
    // Enqueue a new operation. Returns operationId.
    async enqueue({ type, entity, entityId, payload, syncable = true, idempotencyKey = null } = {}) {
      if (!syncable) return null; // non-syncable (academic/financial) stays local only
      const op = {
        operationId: uuidv4(),
        idempotencyKey: idempotencyKey || null,
        type: String(type || 'update'),
        entity: String(entity || 'unknown'),
        entityId: entityId != null ? String(entityId) : '',
        payload: payload || {},
        status: OpStatus.PENDING,
        attempts: 0,
        createdAt: Date.now(),
        nextRetryAt: 0,
        lastError: '',
        checkpoint: null
      };
      const arr = await readOutbox();
      arr.push(op);
      await writeOutbox(arr);
      return op.operationId;
    },

    async pending() {
      const arr = await readOutbox();
      return arr.filter(o => o.status === OpStatus.PENDING || o.status === OpStatus.FAILED);
    },

    async markInFlight(operationId) {
      const arr = await readOutbox();
      const o = arr.find(x => x.operationId === operationId);
      if (o) { o.status = OpStatus.IN_FLIGHT; await writeOutbox(arr); }
    },

    async markDone(operationId, checkpoint) {
      const arr = await readOutbox();
      const idx = arr.findIndex(x => x.operationId === operationId);
      if (idx >= 0) {
        arr[idx].status = OpStatus.DONE;
        arr[idx].checkpoint = checkpoint || arr[idx].checkpoint;
        // remove done ops to keep queue small (keep last 50 for audit)
        const done = arr.filter(x => x.status === OpStatus.DONE);
        const rest = arr.filter(x => x.status !== OpStatus.DONE);
        const keep = done.slice(-50);
        await writeOutbox([...rest, ...keep]);
      }
    },

    async markFailed(operationId, error) {
      const arr = await readOutbox();
      const o = arr.find(x => x.operationId === operationId);
      if (o) {
        o.status = OpStatus.FAILED;
        o.attempts = (o.attempts || 0) + 1;
        o.lastError = String(error || '').slice(0, 300);
        const backoff = DEFAULT_BACKOFF[Math.min(o.attempts - 1, DEFAULT_BACKOFF.length - 1)];
        o.nextRetryAt = Date.now() + backoff;
        await writeOutbox(arr);
      }
    },

    async markConflict(operationId, detail) {
      const arr = await readOutbox();
      const o = arr.find(x => x.operationId === operationId);
      if (o) {
        o.status = OpStatus.CONFLICT;
        o.lastError = String(detail || 'conflict').slice(0, 300);
        await writeOutbox(arr);
      }
    },

    // Returns ops ready to retry (pending or failed past nextRetryAt).
    async readyToSync() {
      const arr = await readOutbox();
      const now = Date.now();
      return arr.filter(o =>
        (o.status === OpStatus.PENDING) ||
        (o.status === OpStatus.FAILED && (o.nextRetryAt || 0) <= now)
      );
    },

    async size() {
      const arr = await readOutbox();
      return arr.filter(o => o.status !== OpStatus.DONE).length;
    },

    // Checkpoint (last successful sync time/version).
    async getCheckpoint() {
      const v = await adapter.get('checkpoint');
      return v || { since: 0, serverTime: 0 };
    },
    async setCheckpoint(cp) {
      await adapter.set('checkpoint', cp || { since: Date.now(), serverTime: Date.now() });
    },

    // Dedup: returns true if operationId is new (not seen). Uses a seen-set in storage.
    async claimOperation(operationId) {
      const seen = (await adapter.get('seen_ops')) || [];
      if (seen.includes(operationId)) return false;
      seen.push(operationId);
      // keep last 1000
      const trimmed = seen.slice(-1000);
      await adapter.set('seen_ops', trimmed);
      return true;
    }
  };
}

export default { makeSyncQueue, OpStatus };