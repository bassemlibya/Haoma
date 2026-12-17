# HAOMA Android Architecture

## Overview
Android app wrapping the existing HAOMA web app in a Capacitor WebView. The web layer is reused. Native capabilities provided by Capacitor plugins.

## Components
- `capacitor.config.ts`: appId `com.haoma.edu`, appName `HAOMA EDU`, webDir `../app`.
- `capacitor_bridge.js` (in app/): bridges Capacitor Network -> browser online/offline events; requests notification permission.
- Shared offline engine runs in WebView; uses IndexedDB adapter on Android (persistent).
- Capacitor plugins: Network, Preferences, Camera, Filesystem, LocalNotifications.

## Offline strategy
- Service Worker may not behave identically in WebView; persistence relies on IndexedDB in the WebView (survives app restarts).
- Outbox persisted in IndexedDB; retry/backoff/conflict detection via shared engine.
- Academic/financial records remain local (syncable=false).

## Data safety
- No production DB migration. Auth unchanged. No deploy. Academic/financial records stay local. Secrets not logged.