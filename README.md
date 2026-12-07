# LeaveBetter

LeaveBetter is a web platform that connects travelers and locals with communities in need. Users submit aid needs (water, food, education, health, construction), moderators verify them, and volunteers offer help — all centered on an interactive map.

**Course:** Software Engineering I  
**Team:** 4 members  
**Tech stack:** Django REST Framework (backend) + React (frontend)

---

## Project Structure

```text
leaveBetter/
├── assets/              # Images used in documentation
├── docs/                # Engineering artifacts (SRS, SAD, use-cases, class diagram)
│   ├── use-cases/       # UC01, UC03, UC05, UC07, UC09 descriptions
│   ├── RUP_SAD.md       # Software Architecture Document
│   ├── SRS.md           # Software Requirements Specification
│   └── class-diagram.md # Mermaid class diagram (UC1–UC14)
├── features/            # Gherkin feature files + step definitions (behave)
├── src/
│   ├── backend/         # Django project: models, API views, serializers, auth
│   └── frontend/        # React SPA: auth, map, moderation, offer-aid forms
├── .venv/               # Python virtual environment (not committed)
└── README.md
```

---

## Prerequisites

| Tool | Version |
|------|---------|
| Python | 3.11+ |
| Node.js | 18+ |
| npm | 9+ |

---

## Running the Backend

```bash
# 1. Activate the virtual environment
source .venv/bin/activate        # macOS / Linux
# .venv\Scripts\activate         # Windows

# 2. Install Python dependencies
pip install -r src/backend/requirements.txt

# 3. Apply database migrations
python src/backend/manage.py migrate

# 4. (Optional) Create a superuser / moderator account
python src/backend/manage.py createsuperuser

# 5. Start the development server
python src/backend/manage.py runserver
```

The API is now available at **http://localhost:8000/api/**.  
The Django admin panel is at **http://localhost:8000/admin/**.  
Media files (evidence uploads) are served from **http://localhost:8000/media/**.

### Making a user a moderator

Log in to the admin panel, open the user's **Profile**, and tick **Is moderator**.  
Moderators can access the Moderation Queue in the frontend and use the approve/reject API endpoints.

---

## Running the Frontend

Open a **second terminal**:

```bash
# 1. Enter the frontend directory
cd src/frontend

# 2. Install npm dependencies (first time only)
npm install

# 3. Start the development server
npm start
```

The app opens at **http://localhost:3000**.  
API calls are proxied to **http://localhost:8000** automatically (configured in `package.json`).

---

## Running Both Together (Quick Start)

```bash
# Terminal 1 — backend
source .venv/bin/activate
python src/backend/manage.py runserver

# Terminal 2 — frontend
cd src/frontend && npm install && npm start
```

---

## Running the Tests

### Backend (Gherkin / behave)

```bash
source .venv/bin/activate
behave features/
```

### Backend (Django test runner)

```bash
source .venv/bin/activate
python src/backend/manage.py test
```

---

## API Overview

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/register/` | Register a new account | No |
| POST | `/api/auth/login/` | Log in, receive JWT tokens | No |
| POST | `/api/auth/token/refresh/` | Refresh an expired access token | No |
| GET  | `/api/auth/me/` | Current user profile | Yes |
| POST | `/api/needs/` | Submit an aid need (multipart) | Yes |
| GET  | `/api/needs/map/` | Verified/in-progress needs for the map | Yes |
| GET  | `/api/needs/pending/` | Pending needs queue (moderators only) | Yes |
| POST | `/api/needs/{id}/approve/` | Approve a need (moderators only) | Yes |
| POST | `/api/needs/{id}/reject/` | Reject a need with reason (moderators only) | Yes |
| POST | `/api/needs/{id}/commit/` | Offer aid commitment on a need | Yes |

All authenticated endpoints require `Authorization: Bearer <access_token>` in the request header.

---

## Application Screens

| Screen | Route | Who can access |
|--------|-------|---------------|
| Login | `/login` | Unauthenticated users |
| Register | `/register` | Unauthenticated users |
| Map | `/map` | All logged-in users |
| Submit Need | `/submit` | All logged-in users |
| Offer Aid | `/needs/:id/offer` | All logged-in users (not own need) |
| Moderation Queue | `/moderate` | Moderators only |

---

## Useful Links

- [Software Requirements Specification](docs/SRS.md)
- [Software Architecture Document (RUP SAD)](docs/RUP_SAD.md)
- [Class Diagram](docs/class-diagram.md)
- [Frontend Integration Guide](src/frontend/FRONTEND.md)
- [Project Blog](https://leavebetter5.wordpress.com/)
- [GitHub Repository](https://github.com/aylinnyma/leaveBetter)

---

## Deploying to Railway (temporary shared demo)

The app can be deployed as a single Railway service. The React frontend is built into static files and served by Django — no separate frontend service needed.

### Steps

1. **Push this branch / merge to `main`** so Railway can read the repo.

2. **Create a Railway project**  
   Go to [railway.app](https://railway.app) → New Project → Deploy from GitHub repo → select `aylinnyma/leaveBetter`.  
   Railway detects `railway.toml` automatically.

3. **Add a PostgreSQL database**  
   In the project dashboard: **New → Database → PostgreSQL**.  
   Railway sets `DATABASE_URL` automatically.

4. **Set environment variables** in the service's Variables tab:

   | Variable | Value |
   |----------|-------|
   | `SECRET_KEY` | A random 50-char string (see below) |
   | `DJANGO_SETTINGS_MODULE` | `leavebetter.settings_production` |
   | `PYTHONPATH` | `src/backend` |

   Generate a secret key:
   ```bash
   source .venv/bin/activate
   python -c "from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())"
   ```

5. **Trigger a deploy** — Railway builds automatically on push. Watch the build log for `=== Build complete ===`.

6. **Create a moderator account**  
   Once deployed, open a Railway shell or use the CLI:
   ```bash
   railway run python src/backend/manage.py createsuperuser --settings=leavebetter.settings_production
   ```
   Then log in at `/admin/` on the live URL, open the user's Profile, and tick **Is moderator**.

### Notes

- **Ephemeral file uploads:** Evidence photos are stored on Railway's ephemeral filesystem and will be lost on redeploy. Acceptable for a temporary demo.
- **`ALLOWED_HOSTS`** is set to `['*']` by default. After the first deploy, replace it with your exact Railway URL in `settings_production.py`.
- See `.env.example` at the repo root for a full list of required environment variables.

