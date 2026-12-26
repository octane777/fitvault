from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_me_requires_token():
    assert client.get("/auth/me").status_code == 401


def test_short_password_rejected():
    body = {"email": "a@b.com", "username": "abc", "password": "123"}
    assert client.post("/auth/register", json=body).status_code == 422


def test_my_outfits_requires_token():
    assert client.get("/outfits/mine").status_code == 401


def test_submit_requires_login():
    assert client.post("/submissions", json={}).status_code == 401
