# --- Build Stage ---
# This stage installs dependencies and runs tests.
FROM python:3.13.7-alpine AS builder

# Set the working directory in the container
WORKDIR /app

# Install build dependencies
COPY requirements.txt .

# Install uv and then use it to install project dependencies in a single layer
RUN pip install uv && uv pip install --system --no-cache -r requirements.txt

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

# Copy only the necessary application files from the builder stage
COPY --from=builder /app/app.py .
COPY --from=builder /app/templates ./templates
COPY --from=builder /app/static ./static

# Change ownership to the non-root user
RUN chown -R appuser:appuser /home/appuser
USER appuser

# Expose the port the app runs on
EXPOSE 5000

# Run the application using Gunicorn
CMD ["gunicorn", "--bind", "0.0.0.0:5000", "app:app"]