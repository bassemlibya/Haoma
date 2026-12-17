"""Entry point for the HAOMA Desktop application."""
import logging
import sys

from PySide6.QtWidgets import QApplication
from PySide6.QtCore import Qt

from .config import log_path
from .window import HaomaWindow
from . import storage  # noqa: F401  (ensure DB init)


def setup_logging():
    log_path().parent.mkdir(parents=True, exist_ok=True)
    logging.basicConfig(
        level=logging.INFO,
        format="%(asctime)s %(levelname)s %(name)s: %(message)s",
        handlers=[logging.FileHandler(str(log_path()), encoding="utf-8")],
    )


def main():
    setup_logging()
    logging.getLogger("haoma.desktop").info("starting HAOMA Desktop")
    # High-DPI
    QApplication.setHighDpiScaleFactorRoundingPolicy(
        Qt.HighDpiScaleFactorRoundingPolicy.PassThrough
    )
    app = QApplication(sys.argv)
    app.setApplicationName("HAOMA EDU")
    app.setOrganizationName("HAOMA")
    win = HaomaWindow()
    win.show()
    sys.exit(app.exec())


if __name__ == "__main__":
    main()