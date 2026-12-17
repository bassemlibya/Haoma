// app/capacitor_bridge.js
// Native integration for Capacitor (Android). Loaded only when Capacitor is present.
(function () {
  const C = window.Capacitor;
  if (!C || !C.isNativePlatform || !C.isNativePlatform()) return;

  const Network = C.Plugins && C.Plugins.Network;
  const LocalNotifications = C.Plugins && C.Plugins.LocalNotifications;

  // Bridge Capacitor Network status -> browser online/offline events.
  if (Network) {
    try {
      Network.getStatus().then(function (s) {
        const online = !!(s && s.connected);
        window.dispatchEvent(new Event(online ? 'online' : 'offline'));
      }).catch(function () {});
      Network.addListener('networkStatusChange', function (s) {
        const online = !!(s && s.connected);
        window.dispatchEvent(new Event(online ? 'online' : 'offline'));
      });
    } catch (e) { console.warn('capacitor network bridge failed', e); }
  }

  // Request notification permission on first run (best effort).
  if (LocalNotifications && typeof LocalNotifications.requestPermissions === 'function') {
    try { LocalNotifications.requestPermissions().catch(function () {}); } catch (e) {}
  }

  window.__haomaCapacitor = true;
})();