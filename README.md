# Yakthung-Nepali Text Converter

A web application that transliterates Yakthung (Limbu) text into Nepali text and provides text-to-speech functionality for the converted Nepali script.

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

- Python 3.13
- `uv` (Python package installer)

### Steps

1. **Clone the repository:**

    ```sh
    git clone https://github.com/SystemSolution21/Yakthung-Nepali-Conversion.git
    cd Yakthung-Nepali-Conversion
    ```

2. **Create and activate a virtual environment (recommended):**

    ```sh
    # For Windows
    uv venv
    .venv\Scripts\activate
    ```

3. **Install the required Python packages:**

    ```sh
    uv pip install -r requirements.txt
    ```

4. **Run the Flask application:**

    ```sh
    flask run
    ```

    The server will start, typically on `http://127.0.0.1:5000`.

5. **Open the application in your browser:**
    Navigate to <http://127.0.0.1:5000>.

---

## Docker Setup

Alternatively, you can run the application using Docker for a consistent and isolated environment. This is the recommended approach for deployment.

### Docker Prerequisites

- [Docker](https://docs.docker.com/get-docker/)
- [Docker Compose](https://docs.docker.com/compose/install/) (optional, but recommended for development)

### Option 1: Using Docker Compose (Recommended for Development)

The `docker-compose.yml` file simplifies running the application and is configured for live-reloading, where code changes are reflected instantly inside the container.

1. **Build and run the container:**

    ```sh
    docker compose up -d --build
    ```

2. **Access the application:** Navigate to <http://127.0.0.1:5000>.

### Option 2: Using Docker Only (For Production)

You can build a production-ready image directly. The multi-stage `Dockerfile` ensures the final image is small, secure, and contains only the necessary runtime files.

1. **Build the Docker image:**

    ```sh
    docker build -t yakthung-nepali-conversion:1.0 .
    ```

2. **Run the container:**

    ```sh
    docker run -d --name yakthung-nepali-conversion -p 5000:5000 yakthung-nepali-conversion:1.0
    ```

---

## Testing

This project uses `pytest` for testing. To run the tests, first ensure you have installed the development dependencies.

1. **Install test dependencies:**

   This command installs the project in editable mode (`-e`) along with the `dev` dependencies defined in `pyproject.toml`.

   ```sh
   uv pip install -e .[dev]
   ```

2. **Run the tests:**

   ```sh
   pytest
   ```

---

## How It Works

1. **Frontend (`index.html`, `main.js`)**: The user interacts with the web page. The transliteration from Yakthung to Nepali is handled entirely on the client-side using JavaScript for instant feedback.
2. **Backend API (`app.py`)**: When the "Play Audio" button is clicked, the frontend sends the converted Nepali text to a simple Flask API endpoint (`/api/tts`).
3. **Audio Generation**: The Flask server receives the text, uses the `gTTS` library to generate an MP3 audio file in memory, and sends it back to the client.
4. **Playback**: The frontend JavaScript receives the audio data, creates a temporary URL for it, and plays it through the browser.

---

## License

This project is licensed under the MIT License. See the `LICENSE` file for details.
