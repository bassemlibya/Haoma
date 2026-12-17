// shared/api.js
// Centralized API client. All network calls go through here.
// Attaches credentials (cookies) and X-Idempotency-Key on writes.
// When offline, writes are enqueued (if a queue is provided) and a synthetic response is returned.

import { idempotencyKey } from './idempotency.js';

export function makeApiClient({ baseUrl = '', queue = null, onOffline = null } = {}) {
  const root = String(baseUrl || '').replace(/\/+$/, '');

  function url(path) {
    const p = String(path || '');
    if (/^https?:\/\//i.test(p)) return p;
    return root + (p.startsWith('/') ? p : '/' + p);
  }

  async function request(method, path, body, opts = {}) {
    const m = String(method || 'GET').toUpperCase();
    const isWrite = m !== 'GET' && m !== 'HEAD' && m !== 'OPTIONS';
    const headers = Object.assign({ 'Accept': 'application/json' }, opts.headers || {});
    if (body !== undefined && body !== null && !(body instanceof FormData)) {
      headers['Content-Type'] = headers['Content-Type'] || 'application/json';
    }
    let idemKey = opts.idempotencyKey || null;
    if (isWrite && !idemKey) {
      idemKey = idempotencyKey(`${m}:${path}`, opts.entityId);
    }
    if (isWrite && idemKey) headers['X-Idempotency-Key'] = idemKey;

    // Offline handling for writes.
    if (isWrite && typeof navigator !== 'undefined' && navigator.onLine === false) {
      if (queue && typeof queue.enqueue === 'function') {
        const opId = await queue.enqueue({
          type: m,
          entity: opts.entity || path,
          entityId: opts.entityId,
          payload: { method: m, path, body },
          syncable: opts.syncable !== false
        });
        if (onOffline) try { onOffline({ method: m, path, operationId: opId }); } catch (e) {}
        return { ok: true, queued: true, operationId: opId, offline: true };
      }
    }

    const init = {
      method: m,
      headers,
      credentials: opts.credentials || 'include',
      ...opts.fetchOpts
    };
    if (body !== undefined && body !== null) {
      init.body = (body instanceof FormData) ? body : (headers['Content-Type'] === 'application/json' ? JSON.stringify(body) : body);
    }

    let res;
    try {
      res = await fetch(url(path), init);
    } catch (e) {
      // Network error: treat as offline for writes.
      if (isWrite && queue && typeof queue.enqueue === 'function') {
        const opId = await queue.enqueue({
          type: m,
          entity: opts.entity || path,
          entityId: opts.entityId,
          payload: { method: m, path, body },
          syncable: opts.syncable !== false
        });
        if (onOffline) try { onOffline({ method: m, path, operationId: opId, error: e }); } catch (err) {}
        return { ok: true, queued: true, operationId: opId, offline: true, error: String(e && e.message || e) };
      }
      throw e;
    }

    let data = null;
    const ct = res.headers.get('content-type') || '';
    if (ct.includes('application/json')) {
      try { data = await res.json(); } catch (e) { data = null; }
    } else {
      try { data = await res.text(); } catch (e) { data = null; }
    }
    return { ok: res.ok, status: res.status, data, headers: res.headers, idempotencyKey: idemKey };
  }

  return {
    get: (path, opts) => request('GET', path, undefined, opts),
    post: (path, body, opts) => request('POST', path, body, opts),
    put: (path, body, opts) => request('PUT', path, body, opts),
    patch: (path, body, opts) => request('PATCH', path, body, opts),
    del: (path, body, opts) => request('DELETE', path, body, opts),
    request
  };
}

export default { makeApiClient };