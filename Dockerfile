# Backend (Django + ML model) for Hugging Face Spaces (Docker). Port 7860.
FROM python:3.12-slim
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1 PORT=7860 DJANGO_DEBUG=0 SQLITE_PATH=/data/db.sqlite3
RUN apt-get update && apt-get install -y --no-install-recommends libgomp1 && rm -rf /var/lib/apt/lists/*
RUN useradd -m -u 1000 app && mkdir -p /data && chown app /data
WORKDIR /app
COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY --chown=app backend/ .
USER app
RUN python manage.py collectstatic --noinput
EXPOSE 7860
CMD python manage.py migrate --noinput && gunicorn config.wsgi:application --bind 0.0.0.0:${PORT} --workers 1 --threads 4 --timeout 180
