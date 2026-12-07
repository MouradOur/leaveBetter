FROM python:3.12-slim

# Install Node.js 20
RUN apt-get update && apt-get install -y curl && \
    curl -fsSL https://deb.nodesource.com/setup_20.x | bash - && \
    apt-get install -y nodejs && \
    apt-get clean && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Copy everything
COPY . .

# Run the build script (React build + pip install + collectstatic)
# migrate runs at startup so it has access to DATABASE_URL
RUN bash build.sh

EXPOSE 8000

# migrate first, then start gunicorn
CMD cd src/backend && \
    python manage.py migrate --settings=leavebetter.settings_production && \
    gunicorn leavebetter.wsgi --bind 0.0.0.0:$PORT --workers 2
