# Yakthung-Nepali Text Converter

A web application that transliterates Yakthung (Limbu) text into Nepali text and provides text-to-speech functionality for the converted Nepali script.

![Application Screenshot](static/images/screenshot.png)
*(Note: You can replace `screenshot.png` with an actual screenshot of your application.)*

---

## Features

- **Yakthung to Nepali Transliteration**: Instantly convert text written in the Yakthung script to its Nepali (Devanagari) equivalent.
- **Text-to-Speech**: Listen to the generated Nepali text with a single click.
- **Download Audio**: Download the generated audio as an MP3 file.
- **Copy to Clipboard**: Easily copy the converted Nepali text.
- **Integrated Limbu Keyboard**: Includes the "Limbu Phonetic (SIL)" virtual keyboard from KeymanWeb, allowing users to type in the Limbu script directly without any local software installation.
- **User-Friendly Interface**: Clean and simple UI with clear instructions and responsive feedback, including loading spinners and status messages.

---

## Technologies Used

- **Frontend**:
  - HTML5
  - CSS3
  - JavaScript (ES6 Modules)
- **Backend**:
  - Python 3
  - Flask
- **Libraries & APIs**:
  - **gTTS (Google Text-to-Speech)**: For generating audio from text on the backend.
  - **KeymanWeb**: For the integrated virtual keyboard functionality.

---

## Local Setup and Installation

Follow these steps to run the application on your local machine.

### Prerequisites

- Python 3.6+
- `pip` (Python package installer)

### Steps

1. **Clone the repository:**

    ```sh
    git clone https://github.com/your-username/Yakthung-Nepali-Conversion.git
    cd Yakthung-Nepali-Conversion
    ```

2. **Create and activate a virtual environment (recommended):**

    ```sh
    # For Windows
    python -m venv venv
    .\venv\Scripts\activate

    # For macOS/Linux
    python3 -m venv venv
    source venv/bin/activate
    ```

3. **Install the required Python packages:**

    ```sh
    pip install -r requirements.txt
    ```

4. **Run the Flask application:**

    ```sh
    flask run
    ```

    The server will start, typically on `http://127.0.0.1:5000`.

5. **Open the application in your browser:**
    Navigate to <http://127.0.0.1:5000>.

---

## How It Works

1. **Frontend (`index.html`, `main.js`)**: The user interacts with the web page. The transliteration from Yakthung to Nepali is handled entirely on the client-side using JavaScript for instant feedback.
2. **Backend API (`app.py`)**: When the "Play Audio" button is clicked, the frontend sends the converted Nepali text to a simple Flask API endpoint (`/api/tts`).
3. **Audio Generation**: The Flask server receives the text, uses the `gTTS` library to generate an MP3 audio file in memory, and sends it back to the client.
4. **Playback**: The frontend JavaScript receives the audio data, creates a temporary URL for it, and plays it through the browser.

---

## License

This project is licensed under the MIT License. See the `LICENSE` file for details.
