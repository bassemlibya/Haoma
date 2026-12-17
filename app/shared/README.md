# Shared Integration Layer — HAOMA EDU

Phase 2 deliverable. Independent branch: `phase2-shared-integration`.
No production files were modified. No database migration. No deploy.

## Purpose

One client-side integration layer used by all three apps (Web, Desktop WebView, Android WebView):
- Centralized API client (fetch wrapper) with auth cookie + idempotency keys.
- Offline storage abstraction (localStorage vault, IndexedDB, SQLite placeholder).
- Outbox sync queue (UUID, retry, backoff, checkpoint).
- Conflict detection helpers (entity_version based).
- Online/offline detection hook.

## Files

| File | Purpose |
|---|---|
| `idempotency.js` | UUID v4 generation per operation (crypto.randomUUID with fallback). |
| `api.js` | Fetch wrapper: base URL, credentials, headers, idempotency key, offline queue hook. |
| `storage.js` | Storage adapter interface + localStorage vault adapter + IndexedDB adapter skeleton. |
| `sync-queue.js` | Outbox queue: enqueue/dequeue, retry with exponential backoff, checkpoint, dedup. |
| `conflict.js` | Conflict detection: compare entity_version, classify (none/update/conflict). |
| `index.js` | Barrel export. |

## Contract

- All write operations go through `api.write(method, path, body)` which attaches `X-Idempotency-Key: <uuid>`.
- When offline, writes are enqueued in the sync queue and a synthetic `{ ok: true, queued: true, operationId }` is returned.
- Sync engine drains the queue when online, using the same idempotency keys.
- Conflicts are detected by comparing server `entity_version` with local; on mismatch, the operation is moved to `conflicts` and surfaced to UI.
- No academic/financial records are synced to cloud (per owner decision). Only non-sensitive authorized data.

## Non-goals (Phase 2)

- No EXE/APK build files.
- No production deployment.
- No DB migration.
- No Phase 3 service worker changes (those are Phase 3).