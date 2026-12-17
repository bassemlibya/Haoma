"""Main desktop window: QWebEngineView loading the HAOMA web app."""
import logging
from pathlib import Path

from PySide6.QtCore import QUrl, QEvent
from PySide6.QtWidgets import QMainWindow, QApplication
from PySide6.QtWebEngineWidgets import QWebEngineView
from PySide6.QtWebEngineCore import QWebEnginePage, QWebEngineProfile, QWebEngineScript
from PySide6.QtWebChannel import QWebChannel

from .bridge import HaomaBridge
from .config import web_assets_dir

logger = logging.getLogger("haoma.desktop")


class HaomaWindow(QMainWindow):
    def __init__(self):
        super().__init__()
        self.setWindowTitle("HAOMA EDU")
        self.resize(1280, 820)

        self.view = QWebEngineView(self)
        self.setCentralWidget(self.view)

        # Web channel bridge
        self.bridge = HaomaBridge(self)
        self.channel = QWebChannel(self.view.page())
        self.channel.registerObject("desktopBridge", self.bridge)
        self.view.page().setWebChannel(self.channel)

        # Inject desktop bridge shim before page scripts run.
        self._inject_bridge_shim()

        # Load the web app entry point.
        entry = web_assets_dir() / "index.html"
        if entry.exists():
            self.view.load(QUrl.fromLocalFile(str(entry.resolve())))
        else:
            logger.error("web assets not found: %s", entry)
            self.view.setHtml("<h1>HAOMA EDU — missing web assets</h1>")

    def _inject_bridge_shim(self):
        profile = self.view.page().profile()
        script = QWebEngineScript()
        script.setName("haoma-desktop-bridge")
        script.setSourceCode(
            """
            (function(){
              if (window.desktopBridge) {
                window.haomaStorageBridge = {
                  get: function(k){ return window.desktopBridge.storageGet(k); },
                  set: function(k,v){ return window.desktopBridge.storageSet(k, JSON.stringify(v)); },
                  del: function(k){ return window.desktopBridge.storageDel(k); },
                  keys: function(p){ return window.desktopBridge.storageKeys(p||''); },
                  clear: function(){ return window.desktopBridge.storageClear(); }
                };
                window.__haomaDesktop = true;
              }
            })();
            """
        )
        script.setInjectionPoint(QWebEngineScript.InjectionPoint.DocumentCreation)
        script.setWorldId(QWebEngineScript.ScriptWorldId.MainWorld)
        profile.scripts().insert(script)

    def closeEvent(self, event):
        super().closeEvent(event)