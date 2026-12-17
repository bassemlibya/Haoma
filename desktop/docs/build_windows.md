# Building HAOMA Desktop for Windows (documentation only)

No EXE is built in this phase. The steps below are for the maintainer.

## Prerequisites
- Windows 10/11 (x64)
- Python 3.10+
- PySide6 + PySide6-WebEngine

## Install dependencies
```
pip install -r desktop/requirements.txt
```

## Run in development
```
python -m desktop.haoma_desktop.main
```
(Ensure the `app/` folder with web assets is on the path; base_dir resolves to repo root in dev.)

## Build installer (PyInstaller + Inno Setup) — NOT executed here
1. Install PyInstaller: `pip install pyinstaller`
2. From repo root:
   ```
   pyinstaller desktop/haoma_desktop/main.py --name "HAOMA EDU" --windowed --add-data "app;app" --noconfirm
   ```
3. The output lands in `dist/HAOMA EDU/`.
4. Wrap with Inno Setup (script not included) to produce `HAOMA-EDU-Setup.exe`.

## Notes
- Qt WebEngine requires the Visual C++ Redistributable on target machines.
- Service Worker support in Qt WebEngine is limited compared to Chrome; the desktop app relies on the shared offline engine's local storage (SQLite bridge) rather than browser SW caching. Verify SW behavior on Windows before relying on it.
- Academic/financial records remain local (SQLite DB in %APPDATA%/HAOMA/edu).