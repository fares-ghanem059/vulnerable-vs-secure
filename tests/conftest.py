"""Shared test setup: a fresh copy of each app with its own temporary database."""

import pytest
from fastapi.testclient import TestClient

from secure.app import create_app as create_secure_app
from vulnerable.app import create_app as create_vulnerable_app


@pytest.fixture
def vulnerable(tmp_path):
    return TestClient(create_vulnerable_app(tmp_path / "vulnerable.db"))


@pytest.fixture
def secure(tmp_path):
    return TestClient(create_secure_app(tmp_path / "secure.db"))
