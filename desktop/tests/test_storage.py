import json
import os
import tempfile

import pytest

from desktop.haoma_desktop import storage, config


@pytest.fixture(autouse=True)
def tmp_db(monkeypatch, tmp_path):
    # Redirect db path to temp.
    db = tmp_path / "test.sqlite3"
    monkeypatch.setattr(config, "db_path", lambda: db)
    # Reset module-level connection.
    storage._CONN = None
    yield
    storage._CONN = None


def test_set_get_roundtrip():
    assert storage.set("k1", {"a": 1}) is True
    assert storage.get("k1") == {"a": 1}


def test_get_missing_returns_none():
    assert storage.get("nope") is None


def test_delete():
    storage.set("k2", "v")
    assert storage.delete("k2") is True
    assert storage.get("k2") is None


def test_keys_prefix():
    storage.set("p:1", 1)
    storage.set("p:2", 2)
    storage.set("q:1", 3)
    ks = sorted(storage.keys("p:"))
    assert ks == ["p:1", "p:2"]


def test_clear():
    storage.set("x", 1)
    storage.set("y", 2)
    assert storage.clear() is True
    assert storage.get("x") is None
    assert storage.keys("") == []