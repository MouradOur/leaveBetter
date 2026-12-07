#!/usr/bin/env bash
set -e

echo "=== Installing frontend dependencies ==="
cd src/frontend
npm install

echo "=== Building React frontend ==="
npm run build

echo "=== Copying React build to Django static folder ==="
mkdir -p ../backend/staticfiles/react
cp -r build/. ../backend/staticfiles/react/

echo "=== Installing Python dependencies ==="
cd ../backend
python -m pip install -r requirements.txt

echo "=== Collecting static files ==="
python manage.py collectstatic --noinput --settings=leavebetter.settings_production

echo "=== Running migrations ==="
python manage.py migrate --settings=leavebetter.settings_production

echo "=== Build complete ==="
