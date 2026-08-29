from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_health():
    response = client.get('/health')
    assert response.status_code == 200

def test_login_invalid():
    response = client.post(
        '/api/v1/auth/login',
        data={
            'username': 'wrong@test.com',
            'password': 'wrongpass'
        }
    )
    assert response.status_code == 401
