# For Development docker-compose

Use docker-compose during development because it's optimized for a fast feedback loop.

## docker-compose.yml

```
services:
  web:
    build:
      context: .
      dockerfile: Dockerfile
    container_name: yakthung_nepali_conversion_web
    ports:
      - "5000:5000"
    volumes:
      - .:/home/appuser/app

```

Live Reloading: This volume mount creates a live, two-way sync between your local project folder and the folder inside the container. When you save a change to a file like app.py or index.html on your machine, the change is instantly reflected inside the running container. Gunicorn (or the Flask development server) will often automatically restart, allowing you to see your changes immediately without rebuilding the image.
Convenience: It manages your container's configuration (ports, volumes, etc.) in a single, easy-to-read file, so you don't have to type a long docker run command every time.
This setup is purely for making the development process smooth and efficient.

# For Production docker build and docker run

When you are ready to deploy, you switch to using the Dockerfile directly.

Immutability and Portability: The docker build command uses your multi-stage Dockerfile to create a final, self-contained production image. This image has no external dependencies on your local files. Everything the app needs to run is baked into it. This immutable artifact is what you push to a container registry (like Docker Hub, GCR, or ECR) and then pull down to your production server.
Optimization and Security: Your multi-stage build is excellent. The final image is minimal because it only contains the Python runtime, the installed packages, and your application code (app.py and templates). It does not include your tests, requirements.txt, uv, or any other development tools, making it smaller and more secure. Running as a non-root appuser further enhances security.
You have set up a professional, robust, and clean workflow that correctly separates development concerns from production requirements.
