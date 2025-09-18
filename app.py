# app.py
"""
A simple Flask app to convert text to speech using Google Text-to-Speech (gTTS).
"""

from __future__ import annotations

# Import standard libraries
import io
import logging
from typing import Any

# Import third-party libraries
from flask import Flask, Response, jsonify, render_template, request, send_file
from gtts import gTTS, gTTSError
from whitenoise import WhiteNoise

# Initialize the Flask application
app = Flask(import_name=__name__)

# Configure logging to be compatible with production servers like Gunicorn
gunicorn_logger: logging.Logger = logging.getLogger(name="gunicorn.error")
app.logger.handlers = gunicorn_logger.handlers
app.logger.setLevel(level=gunicorn_logger.level)

# --- WhiteNoise Configuration for Serving Static Files ---
# Use WhiteNoise to serve static files efficiently in production.
# By default, Flask's static folder is named 'static'. We make the path
# absolute to ensure WhiteNoise can find it reliably in any environment.
static_folder_root = app.static_folder
if static_folder_root:
    app.wsgi_app = WhiteNoise(application=app.wsgi_app, root=static_folder_root)
    # Add all files from the static folder
    app.wsgi_app.add_files(root=static_folder_root)


# Route for the main page
@app.route(rule="/")
def index() -> str:
    """Serves the main HTML page."""
    return render_template(template_name_or_list="index.html")


# Route for the text-to-speech API
@app.route(rule="/api/tts", methods=["POST"])
def text_to_speech() -> Response | tuple[Response, int]:
    """Generates audio from text using gTTS."""
    # Ensure the request has a JSON body
    data: dict[str, Any] | None = request.get_json(silent=True)
    if not data:
        app.logger.warning(msg="Request received without a JSON payload.")
        return jsonify({"error": "Invalid or missing JSON payload"}), 400

    # Validate the 'text' field
    text: Any = data.get("text")
    if not isinstance(text, str) or not text.strip():
        app.logger.warning(
            msg="Request with missing, empty, or non-string 'text' field."
        )
        return (
            jsonify({"error": "Field 'text' is missing, empty, or not a string"}),
            400,
        )

    try:
        mp3_fp = io.BytesIO()
        tts: gTTS = gTTS(text=text, lang="ne")
        tts.write_to_fp(fp=mp3_fp)
        mp3_fp.seek(0)

        app.logger.info(msg="Successfully generated audio for text.")
        return send_file(
            path_or_file=mp3_fp, mimetype="audio/mpeg", as_attachment=False
        )
    except gTTSError:
        app.logger.error(msg="gTTS failed to generate audio.", exc_info=True)
        return jsonify({"error": "Failed to generate audio"}), 500
    except Exception:
        app.logger.error(
            msg="An unexpected error occurred in text_to_speech.", exc_info=True
        )
        return jsonify({"error": "An internal server error occurred"}), 500
