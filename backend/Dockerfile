# Reconstructed from the deployed Fly.io image (registry.fly.io/biddle-sim-backend).
# Image config: WORKDIR=/app, Python 3.11, CMD uvicorn app.main:app on port 8080.
FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY app ./app

EXPOSE 8080
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8080"]
