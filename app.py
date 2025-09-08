import io

from flask import Flask, jsonify, request, send_file, send_from_directory
from gtts import gTTS

app = Flask(__name__)


@app.route("/")
def serve_index():
    return send_from_directory(".", "index.html")


@app.route("/api/tts", methods=["POST"])
def text_to_speech():
    """
    Receives text in a JSON payload and returns an MP3 audio file.
    """
    try:
        # Get the text from the POST request's JSON body
        data = request.get_json()
        text = data.get("text")

        if not text:
            return jsonify({"error": "No text provided"}), 400

        # Use an in-memory file-like object to avoid saving to disk
        mp3_fp = io.BytesIO()

        # Create the gTTS object (lang='ne' for Nepali) and write to the in-memory file
        tts = gTTS(text=text, lang="ne")
        tts.write_to_fp(mp3_fp)

        # Rewind the in-memory file to the beginning
        mp3_fp.seek(0)

        # Send the in-memory file back to the client
        return send_file(
            mp3_fp,
            mimetype="audio/mpeg",
            as_attachment=False,
            download_name="yakthung-nepali.mp3",
        )

    except Exception as e:
        print(f"Error in TTS generation: {e}")
        return jsonify({"error": "Failed to generate audio"}), 500
