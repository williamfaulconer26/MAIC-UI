import pytest
from fastapi.testclient import TestClient
from main import app
from src.api.auth import get_current_user
from src.models.user import User

client = TestClient(app)

# Dummy active user for overrides
dummy_user = User(
    id=1,
    email="test@example.com",
    username="testuser",
    full_name="Test User",
    is_active=True
)

@pytest.fixture(autouse=True)
def override_dependencies():
    # Setup dependency override
    app.dependency_overrides[get_current_user] = lambda: dummy_user
    yield
    # Clean up after test
    app.dependency_overrides.clear()

def test_generate_video_script_validation_and_fallback():
    """Test the /api/content/generate-video-script endpoint and verify successful payload structure."""
    payload = {
        "subject": "Physical Sciences",
        "topic": "Newton's Second Law",
        "grade": "Grade 12",
        "curriculum": "CAPS",
        "exam": "NSC",
        "videoType": "revision_summary"
    }

    response = client.post(
        "/api/content/generate-video-script",
        json=payload
    )

    assert response.status_code == 200
    data = response.json()

    # Assert fields are correctly populated
    assert data["subject"] == "Physical Sciences"
    assert data["topic"] == "Newton's Second Law"
    assert data["grade"] == "Grade 12"
    assert data["curriculum"] == "CAPS"
    assert data["exam"] == "NSC"
    assert "sections" in data
    assert isinstance(data["sections"], list)
    assert len(data["sections"]) > 0

    # Assert validation structure of each section
    for section in data["sections"]:
        assert "heading" in section
        assert "body" in section
        assert "type" in section
        assert section["type"] in {
            "intro", "definition", "explanation", "example", "question", "answer", "tip", "recap", "outro"
        }

def test_generate_video_script_missing_fields():
    """Test that missing required fields like subject or topic returns a validation error."""
    # Subject is missing
    payload = {
        "topic": "Newton's Second Law"
    }
    response = client.post("/api/content/generate-video-script", json=payload)
    assert response.status_code == 422
