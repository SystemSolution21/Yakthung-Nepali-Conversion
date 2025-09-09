# app.py
"""
A simple Flask app to convert text to speech using Google Text-to-Speech (gTTS).
"""

# Standard library imports
import io
from typing import Any, Literal

# Third-party library imports
from flask import Flask, Response, jsonify, render_template, request, send_file
from gtts import gTTS

app = Flask(import_name=__name__)


@app.route(rule="/")
def index() -> str:
    return render_template(template_name_or_list="index.html")


@app.route(rule="/api/tts", methods=["POST"])
def text_to_speech() -> (
    tuple[Response, Literal[400]] | Response | tuple[Response, Literal[500]]
):
    """
    Receives text in a JSON payload and returns an MP3 audio file.
    """
    try:
        # Get the text from the POST request's JSON body
        data: Any = request.get_json()
        text: Any = data.get("text")

        if not text:
            return jsonify({"error": "No text provided"}), 400

        # Use an in-memory file-like object to avoid saving to disk
        mp3_fp = io.BytesIO()

        # Create the gTTS object (lang='ne' for Nepali) and write to the in-memory file
        tts: gTTS = gTTS(text=text, lang="ne")
        tts.write_to_fp(fp=mp3_fp)

        # Rewind the in-memory file to the beginning
        mp3_fp.seek(0)

        # Send the in-memory file back to the client
        return send_file(
            path_or_file=mp3_fp,
            mimetype="audio/mpeg",
            as_attachment=False,
            download_name="yakthung-nepali.mp3",
        )

    except Exception as e:
        app.logger.error(msg=f"Error in TTS generation: {e}", exc_info=True)
        return jsonify({"error": "Failed to generate audio"}), 500
