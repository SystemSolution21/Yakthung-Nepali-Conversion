# For Development docker-compose

During development docker-compose optimized a fast feedback loop.

## docker-compose.yml

```docker-compose
services:
  web:
    build:
      context: .
      dockerfile: Dockerfile
      image: yakthung_nepali_conversion:${IMAGE_TAG:-latest}
    container_name: yakthung_nepali_conversion
    ports:
      - "5000:5000"
    volumes:
      - .:/home/appuser/app

```

### Live Reloading

- This volume mount creates a live, two-way sync between local project folder and the folder inside the container. When save a change to a file like `app.py` or `index.html` on machine, the change is instantly reflected inside the running container.
- Gunicorn (or the Flask development server) will often automatically restart, allowing to see changes immediately without rebuilding the image.
- Convenience: It manages container's configuration (ports, volumes, etc.) in a single, easy-to-read file, so do not have to type a long docker run command every time.

This setup is purely for making the development process smooth and efficient.

## For Production docker build and docker run

When ready to deploy, switch to use the Dockerfile directly.

- Immutability and Portability: The docker build command uses multi-stage Dockerfile to create a final, self-contained production image. This image has no external dependencies on local files. Everything the app needs to run is baked into it. This immutable artifact is what to push to a container registry (like Docker Hub, GCR, or ECR) and then pull down to the production server.
- Optimization and Security: Multi-stage build is excellent. The final image is minimal because it only contains the Python runtime, the installed packages, and the application code (app.py and templates). It does not include tests, requirements.txt, uv, or any other development tools, making it smaller and more secure. Running as a non-root appuser further enhances security.

This approach is a professional, robust, and clean workflow that correctly separates development concerns from production requirements.

## Dockerfile

Dockerfile_Render file is for deploy the app on production server Render cloud.
