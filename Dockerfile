# --- Build Stage ---
# This stage installs dependencies and runs tests.
FROM python:3.13.7-alpine AS builder

# Set the working directory in the container
WORKDIR /app

# Install uv and system build dependencies that may be needed for some packages on Alpine
RUN apk add --no-cache gcc musl-dev && pip install uv

# Copy dependency files. Copying pyproject.toml allows installing dev dependencies.
COPY pyproject.toml requirements.txt ./

# Install dependencies system-wide. Also install dev dependencies to run tests.
RUN uv pip install --system --no-cache -r requirements.txt && \
    uv pip install --system --no-cache ".[dev]"

# Copy the entire application source code
COPY . .

# Run tests to verify the application. The build will fail if tests do not pass.
RUN pytest


# --- Production Stage ---
# This stage creates the final, lightweight production image.
FROM python:3.13.7-alpine AS production

# Create a non-root user for security
RUN adduser -D -h /home/appuser appuser
WORKDIR /home/appuser/app

# Copy installed packages from the builder stage
COPY --from=builder /usr/local/lib/python3.13/site-packages /usr/local/lib/python3.13/site-packages

# Copy executables (like gunicorn) from the builder stage
COPY --from=builder /usr/local/bin /usr/local/bin

# Copy only the necessary application files, assigning ownership to the new user
COPY --from=builder --chown=appuser:appuser /app/app.py .
COPY --from=builder --chown=appuser:appuser /app/templates ./templates
COPY --from=builder --chown=appuser:appuser /app/static ./static

# Change ownership to the non-root user
RUN chown -R appuser:appuser /home/appuser
USER appuser

# Cloud Run provides a PORT environment variable that the container should listen on.
# Gunicorn must bind to 0.0.0.0 to be accessible. Default to 8080 if PORT is not set.
CMD ["gunicorn", "--workers", "3", "--bind", "0.0.0.0:${PORT:-8080}", "app:app"]
