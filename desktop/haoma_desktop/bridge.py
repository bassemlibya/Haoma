"""Python <-> JavaScript bridge exposed to the WebView via QWebChannel."""
import json
import logging

from PySide6.QtCore import QObject, Slot

from . import storage
from .config import settings_path, log_path

logger = logging.getLogger("haoma.desktop")


class HaomaBridge(QObject):
    # Storage (return values are delivered to JS as Promise resolutions)
    @Slot(str, result=str)
    def storageGet(self, key):
        try:
            v = storage.get(key)
            return json.dumps(v, ensure_ascii=False) if v is not None else "null"
        except Exception:
            logger.exception("storageGet failed")
            return "null"

    @Slot(str, str, result=bool)
    def storageSet(self, key, value_json):
        try:
            value = json.loads(value_json) if value_json else None
            return bool(storage.set(key, value))
        except Exception:
            logger.exception("storageSet failed")
            return False

    @Slot(str, result=bool)
    def storageDel(self, key):
        try:
            return bool(storage.delete(key))
        except Exception:
            logger.exception("storageDel failed")
            return False

    @Slot(str, result=str)
    def storageKeys(self, prefix):
        try:
            return json.dumps(storage.keys(prefix or ""), ensure_ascii=False)
        except Exception:
            logger.exception("storageKeys failed")
            return "[]"

    @Slot(result=bool)
    def storageClear(self):
        try:
            return bool(storage.clear())
        except Exception:
            logger.exception("storageClear failed")
            return False

    # Settings
    @Slot(str)
    def saveSetting(self, kv_json):
        try:
            data = json.loads(kv_json) if kv_json else {}
            existing = {}
            if settings_path().exists():
                try:
                    existing = json.loads(settings_path().read_text(encoding="utf-8"))
                except Exception:
                    existing = {}
            existing.update(data)
            settings_path().write_text(json.dumps(existing, ensure_ascii=False, indent=2), encoding="utf-8")
        except Exception:
            logger.exception("saveSetting failed")

    @Slot(result=str)
    def loadSettings(self):
        try:
            if settings_path().exists():
                return settings_path().read_text(encoding="utf-8")
        except Exception:
            logger.exception("loadSettings failed")
        return "{}"

    # Logging (no secrets)
    @Slot(str)
    def log(self, msg):
        logger.info("js: %s", (msg or "")[:500])

    # File / external
    @Slot(str)
    def openExternal(self, url):
        try:
            import webbrowser
            webbrowser.open(url)
        except Exception:
            logger.exception("openExternal failed")

    @Slot()
    def printPage(self):
        logger.info("print requested from JS")