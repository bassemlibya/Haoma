# HAOMA Desktop Architecture

## Overview
Native Windows desktop application wrapping the existing HAOMA web app in a PySide6 + Qt WebEngine view. The web layer (HTML/CSS/JS) is reused unchanged; Python provides native services.

## Components
- `main.py`: QApplication setup, logging, window creation.
- `window.py`: QMainWindow with QWebEngineView; registers QWebChannel bridge; injects desktop storage shim at document creation; loads `app/index.html` from bundled assets.
- `bridge.py`: HaomaBridge (QObject) exposed to JS as `window.desktopBridge`. Provides SQLite-backed storage (get/set/del/keys/clear), settings, logging, external open, print hook.
- `storage.py`: SQLite key/value store in %APPDATA%/HAOMA/edu/haoma_desktop.sqlite3.
- `config.py`: paths for assets, data, DB, logs, settings.

## Offline strategy
- Qt WebEngine SW support is not guaranteed to match Chrome. The desktop app does NOT depend on Service Worker caching.
- Instead, the shared offline engine uses the desktop SQLite bridge (via `makeSQLiteAdapter`) for persistent local storage and outbox. Network requests still go through the normal fetch path; offline writes are queued in SQLite-backed outbox.
- Academic/financial records remain local (syncable=false).

## Data safety
- No production DB migration. Auth unchanged (cookie-based, server-side).
- User secrets are never logged; log messages truncated to 500 chars.
- SQLite DB is local to the user profile.