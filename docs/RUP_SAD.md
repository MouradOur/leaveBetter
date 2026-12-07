# LeaveBetter — Software Architecture Document

**Status:** Implementation complete, 7 December 2026. Backend (Django REST Framework) and frontend (React) are fully implemented and runnable.
**Course:** Software Engineering I

---

## 1. Introduction

### 1.1 Purpose

This document describes the architecture of **LeaveBetter**, a web app with a map that connects people who need help (food, water, education, health, construction) with volunteers: tourists who want to give something back and locals who want to help their community. It records the important architectural decisions using several views. It is written for the development team, the moderators of the project, and the course instructors.

### 1.2 Scope

The architecture covers use cases UC1 to UC14 from the Software Requirements Specification (SRS): submitting and moderating aid needs, browsing them on a map, offering help, and managing accounts. Out of scope for now: fraud-prevention details beyond what is in the SRS, and production deployment.

### 1.3 Definitions, Acronyms and Abbreviations

| Term | Meaning |
| --- | --- |
| **Aid need** | A request for help submitted by a reporter (`AidNeed`). |
| **Reporter** | A registered user who submits an aid need. |
| **Volunteer** | A registered user who offers help on a need (`AidCommitment`). |
| **Moderator** | A user whose `Profile.is_moderator` is true. |
| **MVC** | Model–View–Controller: separates data, presentation and coordination. |
| **ORM** | Object-Relational Mapper: Django turns Python classes into database tables. |
| **DRF** | Django REST Framework: builds JSON APIs on top of Django. |
| **EER** | Enhanced Entity-Relationship diagram: tables, keys and relationships. |
| **CRUD** | Create, Read, Update, Delete. |
| **UC** | Use case. |
| **SRS** | Software Requirements Specification. |

### 1.4 References

- Software Requirements Specification (SRS)
- Use case descriptions UC1, UC3, UC5, UC7, UC9 and their Gherkin feature files
- Class diagram document (Mermaid source, UC1–UC14)
- Django documentation: https://docs.djangoproject.com
- Django REST Framework documentation: https://www.django-rest-framework.org

### 1.5 Overview

Section 2 explains how the architecture is represented and how MVC maps to Django. Section 3 lists goals, technology and constraints, including CRUD. Section 4 refers to the use case view. Section 5 contains the logical view: a high-level diagram and the class diagram with the MVC parts marked. Section 7 is the deployment view and Section 9 the data view with the EER diagram. Sections 6, 8, 10 and 11 are not applicable at this stage.

---

## 2. Architectural Representation

LeaveBetter uses the **Model–View–Controller** pattern. The backend is built with Django, which uses slightly different names:

| MVC role | Where it lives in LeaveBetter | Job |
| --- | --- | --- |
| **Model** | `models.py` (Django ORM) | Holds the data and its rules. Each class of the class diagram becomes a model and a database table. |
| **Controller** | `views.py` (Django calls it a "view"; with DRF: viewsets) | Receives a request, asks the model, returns a response. |
| **View** | Serializers (`serializers.py`) plus the frontend (map and forms) | Turns data into JSON and shows it to the user. |
| **Routing** | `urls.py` | Maps a web address to the right controller. |

Example: Maria submits an aid need. The frontend sends the request, `urls.py` routes it, the controller checks it, the serializer validates the fields, the model saves one `AidNeed` row with status *Pending Review*, and a JSON answer goes back.

Views used in this document: 
  - **Use-Case View** (Section 4)
  - **Logical View** (Section 5)
  - **Deployment View** (Section 7)
  - **Data View** (Section 9).
  - The Process and Implementation views are not needed yet.

---

## 3. Architectural Goals and Constraints

### 3.1 Technology

| Concern | Technology | Role |
| --- | --- | --- |
| Backend | Python, **Django** | Models, ORM, authentication, admin site. |
| API | **Django REST Framework** | JSON endpoints between frontend and backend. |
| Cross-origin access | `django-cors-headers` | Lets the separate frontend call the backend (all origins allowed in development only). |
| Database | **SQLite** | One file (`db.sqlite3`), enough for a university project. |
| Evidence photos | `Pillow` + `MEDIA_ROOT` | Stores uploaded evidence in the `media` folder; the database stores only the file path. |
| Map | Leaflet + OpenStreetMap (open-source) | Shows needs on a map and geotags locations. Replaced Google Maps to avoid API key cost. |
| Tests | `behave` (Cucumber for Python) | Gherkin feature files, currently for UC1 and UC5. |
| Frontend | `React, HTML5, CSS3, JavaScript (ES6+)` | Map and forms in the browser. |

### 3.2 CRUD

Django provides CRUD through the admin site and REST endpoints:

- The **admin site** is enabled in `INSTALLED_APPS`. All models (`AidNeed`, `Profile`, `AidCommitment`, `ModerationLog`, `Flag`, `BlockedUser`) are registered.
- **Django REST Framework** exposes endpoints for create (needs, commitments, auth) and update (approve/reject, status transitions).

**Current status: implemented.** Core create/read/update operations are live across UC1, UC5, UC7, UC9, UC12, UC13.

### 3.3 Constraints and design decisions

- **Registered reporters only.** Every aid need is linked to an account (`AidNeed.reporter` is required). This also supports fraud prevention, because every report can be traced to a user.
- **Moderation before publication.** A new need starts as *Pending Review* and appears on the public map only after a moderator verifies it.
- **Blocking works on two levels.** `User.is_blocked` stops a blocked account from logging in. The `BlockedUser` table stores hashes of the email and phone number, so a blocked person cannot simply register again with the same data.
- **Commitments have their own status.** Each volunteer's offer is tracked separately (*Offered*, *Completed*, *Cancelled*). If two volunteers help with one need, the database can say that one finished and the other backed out.
- **Team and schedule:** team of four, university semester schedule.

---

## 4. Use-Case View

The system covers UC1 to UC14. Actors: Reporter, Volunteer, Moderator.

| UC | Name | Main classes |
| --- | --- | --- |
| UC1 | Submit aid need | `User`, `AidNeed` |
| UC2 | Upload photo evidence | `AidNeed.evidence` |
| UC3 | Geotag location | `AidNeed.latitude`, `AidNeed.longitude` |
| UC4 | Review pending/flagged reports | `AidNeed`, `ModerationLog`, `Profile` |
| UC5 | Validate need | `AidNeed`, `ModerationLog` |
| UC6 | Flag a report | `Flag`, `AidNeed` |
| UC7 | Browse needs on map | `AidNeed` (status Verified / In Progress) |
| UC8 | Filter by category and urgency | `AidNeed.category`, `AidNeed.urgency` |
| UC9 | Offer aid commitment | `AidCommitment` |
| UC10 | Update fulfillment status | `AidNeed.status`, `AidCommitment.status` |
| UC11 | Reject report | `AidNeed`, `ModerationLog` |
| UC12 | Register an account | `User` |
| UC13 | Log in | `User` |
| UC14 | Block user | `BlockedUser`, `User`, `Profile` (moderator role) |

![Overall Use Case Diagram](../assets/useCase_highlight.webp)

---

## 5. Logical View

### 5.1 Overview

The backend is a Django project with a layered flow: a request enters through `urls.py`, is handled by a controller, validated by a serializer, and uses a model that reads and writes the database. The frontend talks to the backend over HTTP with JSON, and renders the map using Leaflet + OpenStreetMap.

![Backend View](../assets/backend_diagram.png)

### 5.2 Architecturally Significant Design Packages

The class diagram below shows the **Model** classes (the 7 classes of the design). The **Controller** and **View** parts are implemented in `src/backend/needs/views.py`, `src/backend/accounts/views.py`, and their serializers.

![MVC Architecture Diagram](../assets/mvc_diagram.png)

**How to read the relationships.** The numbers are multiplicities. Example: Maria (user #3) has reported 5 needs, so `User "1" -- "0..*" AidNeed` means one user has zero or many needs, and each need has exactly one reporter. The foreign key is always stored on the "many" side: `AidCommitment` holds `need_id`, so three volunteers on need #17 are three rows that all contain `need_id = 17`.

| Class | Responsibility |
| --- | --- |
| `User` | An account. Moderators are users whose profile has `is_moderator = true`. |
| `Profile` | Extra data per user (moderator flag, phone number). |
| `AidNeed` | One request for help, with location, category, urgency and status. |
| `ModerationLog` | One moderator decision on one need. A need can have several (for example, rejected, then resubmitted and approved). |
| `Flag` | A user's report that a need looks suspicious. |
| `AidCommitment` | One volunteer's offer to help one need, with its own status. |
| `BlockedUser` | Hashed email and phone of a blocked person, to stop re-registration. |

### 5.3 Use-Case Realizations

**UC1, Submit aid need (implemented flow):**

1. The frontend (`SubmitNeedForm.jsx`) sends a multipart POST to `/api/needs/`.
2. `urls.py` routes the request to `NeedViewSet.create()`.
3. `AidNeedSerializer` validates the fields (title, category, urgency, latitude, longitude, optional evidence).
4. The model saves an `AidNeed` with status `pending_review` and the reporter's id.
5. A `201` JSON response is returned with the full need object.

**UC3, Geotag location on map (implemented flow):**
1. `LocationPicker.jsx` renders an interactive Leaflet map.
2. The user clicks on the map or drags a pin to set coordinates.
3. The confirmed `latitude` and `longitude` are passed up to `SubmitNeedForm` via the `onLocationSelect` callback.

**UC5, Validate need (implemented flow):**

1. A moderator opens `/moderate` and sees the pending queue from `GET /api/needs/pending/`.
2. The moderator approves (`POST /api/needs/{id}/approve/`) or rejects with reason (`POST /api/needs/{id}/reject/`).
3. On approve: status changes to `verified`, the need appears on the map (UC7).
4. On reject: status changes to `rejected`, removed from map.

**UC7, Browse needs on map (implemented flow):**
1. `MapPage.jsx` fetches `GET /api/needs/map/` (returns only `verified` and `in_progress` needs).
2. Each need is rendered as a color-coded Leaflet marker via `NeedMarker.jsx` (red = critical, yellow = medium, blue = low, green = in_progress).
3. Clicking a pin opens `NeedDetailCard.jsx` with full details and an "Offer help" button.

**UC9, Offer aid commitment (implemented flow):**
1. The volunteer clicks "Offer help" on a need and navigates to `/needs/:id/offer`.
2. `OfferAidForm.jsx` submits `POST /api/needs/{id}/commit/` with contributions, message, and contact.
3. The backend validates the volunteer is not the reporter (`403` if self-commitment attempted).
4. The `AidCommitment` is saved with status `offered`; need transitions from `verified` → `in_progress` automatically.

---

## 6. Process View

**N/A.** The system has no architecturally significant multi-process design at this stage.

---

## 7. Deployment View

- **Player device (1..\*):** a browser that runs the React frontend (served by `npm start` on port 3000 during development).
- **Server host (1):** runs the Django backend on port 8000. Serves the REST API at `/api/`, the admin at `/admin/`, and uploaded media at `/media/`.
- **Map tiles:** OpenStreetMap tile servers (open-source, no API key required).

![Deployment View](../assets/deployment_view.png)

No public server is deployed yet. For a public deployment, Django's `DEBUG` must be set to `False`, `ALLOWED_HOSTS` configured, HTTPS enabled, and a production-grade database (PostgreSQL) used instead of SQLite.

---

## 8. Implementation View

The project is split into two Django apps inside `src/backend/`:

| App | Responsibility |
|-----|---------------|
| `accounts` | Custom `User` model, `Profile` (moderator flag), register/login/me endpoints, JWT auth via `djangorestframework-simplejwt` |
| `needs` | `AidNeed`, `AidCommitment`, `ModerationLog`, `Flag`, `BlockedUser` models; map, submit, approve/reject, commit endpoints |

The React frontend lives in `src/frontend/src/features/` and is split by feature:

| Feature | Key files |
|---------|-----------|
| `auth` | `LoginForm.jsx`, `RegisterForm.jsx`, `authApi.js` |
| `needs` | `SubmitNeedForm.jsx`, `LocationPicker.jsx`, `MapPage.jsx`, `NeedMarker.jsx`, `NeedDetailCard.jsx`, `ModerationQueue.jsx`, `OfferAidForm.jsx`, `needsApi.js` |

Routing and auth context are managed in `App.jsx` using React Router v6 and a JWT stored in `localStorage`.

---

## 9. Data View

### 9.1 EER Diagram

![EER Diagram](../assets/eer_diagram.png)

### 9.2 Class-to-Table Mapping

| Table | Primary key | Foreign keys | Notes |
| --- | --- | --- | --- |
| `User` | `id` | none | `username` is unique. `is_blocked` stops login. |
| `Profile` | `id` | `user_id` (unique) | One profile per user. Holds the moderator flag. |
| `AidNeed` | `id` | `reporter_id` → `User` | Reporter is required (registered users only). Enums are stored as text with fixed allowed values. `evidence` stores a file path, not the image. |
| `ModerationLog` | `id` | `need_id` → `AidNeed`, `moderator_id` → `User` | Links two tables, so it has two foreign keys. |
| `Flag` | `id` | `need_id` → `AidNeed`, `reporter_id` → `User` | One row per flag raised. |
| `AidCommitment` | `id` | `need_id` → `AidNeed`, `volunteer_id` → `User` | Own `status`, so each volunteer's outcome is stored separately. |
| `BlockedUser` | `id` | `blocked_by_id` → `User` | Stores hashes only, so blocked people cannot re-register with the same email or phone. |

**Class diagram to EER.** Attributes become columns, a line between classes becomes a foreign key on the "many" side, and enums become a text column with a fixed list of allowed values. Methods are not part of the EER because tables hold data, not behavior.

---

## 10. Size and Performance

The project is a university prototype. SQLite handles all data storage. The React dev server proxies API calls to Django so there is no CORS issue in development. No load testing has been performed.

---

## 11. Quality

- **Security:** Passwords are hashed by Django's built-in auth. JWT tokens expire after 5 minutes (access) / 7 days (refresh). Blocked user data stores hashed email and phone via `BlockedUser`. Media uploads are validated for type (JPG, PNG, PDF) and size (≤ 5 MB).
- **Testability:** Gherkin feature files with `behave` cover UC1 and UC5. Django's test runner is available for unit tests.
- **Accessibility:** `is_flagged` needs display a ⚠ icon and "Under review" text — not color alone — for color-blind users (implemented in `NeedMarker.jsx`).
