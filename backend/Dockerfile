# First stage: Use the uv image to install dependencies
FROM ghcr.io/astral-sh/uv:0.12.5 AS uv-stage

# Second stage: Use a slim Python image for the final application
FROM python:3.13-slim

# PYTHONDONTWRITEBYTECODE : Blocks Python from writing .pyc files to disk
# PYTHONUNBUFFERED : Ensures that the FastAPI logs are displayed in real-time in the Docker console
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1
# Set the working directory in the container, recommended on DockerHub
WORKDIR /usr/src/app

# Install system dependencies required for building Python packages and PostgreSQL client libraries
# libpq-dev is required for psycopg2 to compile and work with PostgreSQL databases
RUN apt-get update && apt-get install -y --no-install-recommends \
    gcc \
    libpq-dev \
    && rm -rf /var/lib/apt/lists/*

# Copy the uv binary from the uv-stage to the final image
COPY --from=uv-stage /uv /usr/local/bin/uv

# Copy the pyproject.toml file first to leverage Docker cache
COPY pyproject.toml .
# Install dependencies
RUN uv pip install --system --no-cache -r pyproject.toml && \
    addgroup --system spopgroup && adduser --system --group spopuser

# Copy the rest of the application code and set the ownership to the non-root user
COPY --chown=spopuser:spopgroup . .
# Switch to the non-root user for better security
USER spopuser

# Expose the port that the application will run on
EXPOSE 8000

# Better to use CMD instead of ENTRYPOINT for flexibility and to allow users to override the command if needed
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]