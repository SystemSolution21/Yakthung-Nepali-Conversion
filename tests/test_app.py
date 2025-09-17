# tests/test_app.py
"""
Tests for the Flask application in app.py.
"""

from unittest.mock import patch

import pytest
from gtts.tts import gTTSError

# from app import app as flask_app
from app import app as flask_app


@pytest.fixture
def app():
    """Create and configure a new app instance for each test."""
    flask_app.config.update(
        {
            "TESTING": True,
        }
    )
    yield flask_app


@pytest.fixture
def client(app):
    """A test client for the app."""
    return app.test_client()


def test_index_route(client):
    """
    GIVEN a Flask application
    WHEN the '/' route is requested (GET)
    THEN check that the response is valid
    """
    response = client.get("/")
    assert response.status_code == 200
    assert response.content_type == "text/html; charset=utf-8"


def test_tts_success(client):
    """
    GIVEN a Flask application
    WHEN the '/api/tts' route is posted to with valid JSON
    THEN check that the response is a valid MP3 file
    """
    response = client.post("/api/tts", json={"text": "नमस्ते"})
    assert response.status_code == 200
    assert response.mimetype == "audio/mpeg"
    assert len(response.data) > 0


def test_tts_no_text_provided(client):
    """
    GIVEN a Flask application
    WHEN the '/api/tts' route is posted to with an empty 'text' field
    THEN check for a 400 Bad Request response
    """
    response = client.post("/api/tts", json={"text": ""})
    assert response.status_code == 400
    data = response.get_json()
    assert data["error"] == "Field 'text' is missing, empty, or not a string"


def test_tts_missing_text_key(client):
    """
    GIVEN a Flask application
    WHEN the '/api/tts' route is posted to with JSON missing the 'text' key
    THEN check for a 400 Bad Request response
    """
    response = client.post("/api/tts", json={"other_key": "value"})
    assert response.status_code == 400
    data = response.get_json()
    assert data["error"] == "Field 'text' is missing, empty, or not a string"


def test_tts_text_not_a_string(client):
    """
    GIVEN a Flask application
    WHEN the '/api/tts' route is posted to with a non-string 'text' field
    THEN check for a 400 Bad Request response
    """
    response = client.post("/api/tts", json={"text": 12345})
    assert response.status_code == 400
    data = response.get_json()
    assert data["error"] == "Field 'text' is missing, empty, or not a string"


def test_tts_no_json_body(client):
    """
    GIVEN a Flask application
    WHEN the '/api/tts' route is posted to with no JSON body
    THEN check for a 400 Bad Request response
    """
    response = client.post("/api/tts", data="", content_type="application/json")
    assert response.status_code == 400
    data = response.get_json()
    assert data["error"] == "Invalid or missing JSON payload"


@patch("app.gTTS")
def test_tts_gtts_error(mock_gtts, client):
    """
    GIVEN a Flask application
    WHEN the gTTS library raises an error
    THEN check for a 500 Internal Server Error response
    """
    mock_gtts.side_effect = gTTSError("Mocked gTTS error")
    response = client.post("/api/tts", json={"text": "नमस्ते"})
    assert response.status_code == 500
    data = response.get_json()
    assert data["error"] == "Failed to generate audio"
