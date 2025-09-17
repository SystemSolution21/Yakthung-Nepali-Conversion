# app.py
"""
This module contains the Flask application for the Yakthung-Nepali-Conversion project.
"""

# Import standard libraries
import io
from typing import Any, Literal

# Import third-party libraries
from flask import Flask, Response, jsonify, render_template, request, send_file
from gtts import gTTS
from whitenoise import WhiteNoise

# Initialize the Flask application
app = Flask(import_name=__name__)

# --- WhiteNoise Configuration ---
# Wrap the Flask app with WhiteNoise middleware.
# This will automatically serve files from the 'static/' directory.
app.wsgi_app = WhiteNoise(application=app.wsgi_app, root="static/")


# Route for the main page
@app.route(rule="/")
def index() -> str:
    """Serves the main HTML page."""
    return render_template(template_name_or_list="index.html")


# Route for the text-to-speech API
@app.route(rule="/api/tts", methods=["POST"])
def text_to_speech() -> tuple[Response, Literal[400]] | Response:
    """Generates audio from text using gTTS."""
    data: Any = request.get_json()
    text: Any = data.get("text")

    if not text:
        return jsonify({"error": "No text provided"}), 400

    mp3_fp = io.BytesIO()
    tts: gTTS = gTTS(text=text, lang="ne")
    tts.write_to_fp(fp=mp3_fp)
    mp3_fp.seek(0)

    return send_file(path_or_file=mp3_fp, mimetype="audio/mpeg", as_attachment=False)
