// shared/online-status.js
// Online/offline detection with listeners. Phase 3.

export function makeOnlineStatus({ onOnline, onOffline } = {}) {
  const listeners = new Set();
  let online = (typeof navigator !== 'undefined') ? !!navigator.onLine : true;

  function notify() {
    for (const cb of listeners) { try { cb(online); } catch (e) {} }
    if (online && typeof onOnline === 'function') try { onOnline(); } catch (e) {}
    if (!online && typeof onOffline === 'function') try { onOffline(); } catch (e) {}
  }

  function set(v) {
    const nv = !!v;
    if (nv === online) return;
    online = nv;
    notify();
  }

  function start() {
    if (typeof window === 'undefined') return;
    window.addEventListener('online', () => set(true));
    window.addEventListener('offline', () => set(false));
  }

  function stop() {
    if (typeof window === 'undefined') return;
    window.removeEventListener('online', () => set(true));
    window.removeEventListener('offline', () => set(false));
  }

  return {
    isOnline: () => online,
    set,
    start,
    stop,
    onChange: (cb) => { listeners.add(cb); return () => listeners.delete(cb); },
    getStatus: () => ({ online })
  };
}

export default { makeOnlineStatus };