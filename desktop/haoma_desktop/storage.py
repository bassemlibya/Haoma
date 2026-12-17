"""SQLite-backed key/value storage for the desktop bridge."""
import json
import sqlite3
import threading
from pathlib import Path

from .config import db_path

_lock = threading.Lock()


def _conn() -> sqlite3.Connection:
    p = db_path()
    p.parent.mkdir(parents=True, exist_ok=True)
    c = sqlite3.connect(str(p), timeout=10, check_same_thread=False)
    c.execute("CREATE TABLE IF NOT EXISTS kv (key TEXT PRIMARY KEY, value TEXT NOT NULL, updated_at INTEGER NOT NULL)")
    c.commit()
    return c


_CONN = None


def connection() -> sqlite3.Connection:
    global _CONN
    if _CONN is None:
        _CONN = _conn()
    return _CONN


def get(key: str):
    with _lock:
        cur = connection().execute("SELECT value FROM kv WHERE key=?", (key,))
        row = cur.fetchone()
    if not row:
        return None
    try:
        return json.loads(row[0])
    except Exception:
        return row[0]


def set(key: str, value) -> bool:
    payload = json.dumps(value, ensure_ascii=False)
    with _lock:
        connection().execute(
            "INSERT INTO kv(key,value,updated_at) VALUES(?,?,?) "
            "ON CONFLICT(key) DO UPDATE SET value=excluded.value, updated_at=excluded.updated_at",
            (key, payload, int(__import__("time").time() * 1000)),
        )
        connection().commit()
    return True


def delete(key: str) -> bool:
    with _lock:
        connection().execute("DELETE FROM kv WHERE key=?", (key,))
        connection().commit()
    return True


def keys(prefix: str = "") -> list:
    with _lock:
        cur = connection().execute("SELECT key FROM kv WHERE key LIKE ?", (prefix + "%",))
        rows = cur.fetchall()
    return [r[0] for r in rows]


def clear() -> bool:
    with _lock:
        connection().execute("DELETE FROM kv")
        connection().commit()
    return True