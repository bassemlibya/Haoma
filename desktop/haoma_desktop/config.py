"""HAOMA Desktop configuration."""
import os
import sys
from pathlib import Path

APP_NAME = "HAOMA EDU"
APP_ID = "haoma.edu.desktop"
ORG_NAME = "HAOMA"

def base_dir() -> Path:
    # When frozen by PyInstaller, resources live in _MEIPASS.
    if getattr(sys, "frozen", False) and hasattr(sys, "_MEIPASS"):
        return Path(sys._MEIPASS)
    # Dev: repo root
    return Path(__file__).resolve().parents[2]

def web_assets_dir() -> Path:
    return base_dir() / "app"

def data_dir() -> Path:
    if os.name == "nt":
        root = Path(os.environ.get("APPDATA", Path.home()))
    else:
        root = Path.home() / ".haoma"
    d = root / "HAOMA" / "edu"
    d.mkdir(parents=True, exist_ok=True)
    return d

def db_path() -> Path:
    return data_dir() / "haoma_desktop.sqlite3"

def log_path() -> Path:
    return data_dir() / "haoma_desktop.log"

def settings_path() -> Path:
    return data_dir() / "settings.json"