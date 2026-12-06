# LeaveBetter — Frontend Integration Guide

This document is the reference for the frontend developer. It covers every backend API endpoint, the exact request/response shapes, authentication, and where each scaffold file fits.

---

## Authentication

All endpoints except register and login require a JWT access token.

### How to attach the token

```js
headers: { Authorization: `Bearer ${localStorage.getItem('access')}` }
```

The access token expires in 5 minutes (default SimpleJWT). Use the refresh endpoint to get a new one.

---

## Auth Endpoints (`/api/auth/`)

### Register — `POST /api/auth/register/`

**No auth required.**

Request body:
```json
{ "username": "alice", "email": "alice@example.com", "password": "StrongPass1!" }
```

Success `201`:
```json
{
  "user": { "id": 1, "username": "alice", "email": "alice@example.com", "is_moderator": false },
  "access": "<JWT access token>",
  "refresh": "<JWT refresh token>"
}
```

Error `400`: field-level validation errors, e.g. `{ "password": ["This field is required."] }`

Scaffold: `src/features/auth/components/RegisterForm.jsx`, `src/features/auth/api/authApi.js`

---

### Login — `POST /api/auth/login/`

**No auth required.**

Request body:
```json
{ "username": "alice", "password": "StrongPass1!" }
```

Success `200`:
```json
{ "access": "<JWT>", "refresh": "<JWT>" }
```

Error `401`: `{ "detail": "No active account found with the given credentials" }`

Scaffold: `src/features/auth/components/LoginForm.jsx`, `src/features/auth/api/authApi.js`

---

### Refresh Token — `POST /api/auth/token/refresh/`

Request body:
```json
{ "refresh": "<refresh token>" }
```

Success `200`:
```json
{ "access": "<new JWT>" }
```

---

### Current User — `GET /api/auth/me/`

**Auth required.**

Success `200`:
```json
{ "id": 1, "username": "alice", "email": "alice@example.com", "is_moderator": false }
```

Use `is_moderator: true` to show the moderation dashboard.

---

## Needs Endpoints (`/api/`)

### Submit Aid Need — `POST /api/needs/`

**Auth required. Multipart form data (for optional file upload).**

Request fields:

| Field | Type | Required | Notes |
|---|---|---|---|
| `title` | string | yes | max 200 chars |
| `description` | string | yes | free text |
| `category` | string | yes | one of: `water`, `food`, `education`, `health`, `construction`, `other` |
| `urgency` | string | no | `critical` / `medium` (default) / `low` |
| `latitude` | float | yes | -90 to 90 |
| `longitude` | float | yes | -180 to 180 |
| `evidence` | File | no | JPG, PNG, or PDF only; max 5 MB |

Success `201`:
```json
{
  "message": "Your aid need has been submitted and is waiting for moderation.",
  "need": {
    "id": 42,
    "title": "Broken water pump",
    "description": "Main well pump is broken",
    "category": "water",
    "urgency": "critical",
    "status": "pending_review",
    "latitude": 39.80,
    "longitude": -89.64,
    "evidence": "/media/evidence/proof.jpg",
    "is_flagged": false,
    "created_at": "2026-12-06T10:00:00Z",
    "updated_at": "2026-12-06T10:00:00Z"
  }
}
```

Error `400`: field-level errors, e.g.:
```json
{ "latitude": ["Latitude must be between -90 and 90."] }
{ "evidence": ["Only JPG, PNG, and PDF files are accepted as evidence."] }
{ "evidence": ["Evidence file must not exceed 5 MB."] }
```

Error `401`: not authenticated.

**Important:** The status is always `pending_review` on creation. Do not show the submitted need on the map immediately — it will appear only after a moderator approves it.

**Scaffold:** `src/features/needs/components/SubmitNeedForm.jsx`, `src/features/needs/api/needsApi.js → submitNeed()`

---

### Map Needs — `GET /api/needs/map/`

**Auth required.**

Returns only needs with status `verified` or `in_progress`. Never returns `pending_review`, `rejected`, or `resolved`.

Optional query params:
- `?category=water` — filter by category
- `?urgency=critical` — filter by urgency
- `?q=pump` — search title and description

Success `200`:
```json
[
  {
    "id": 42,
    "title": "Broken water pump",
    "category": "water",
    "urgency": "critical",
    "status": "verified",
    "latitude": 39.80,
    "longitude": -89.64,
    "is_flagged": false
  }
]
```

**Note:** `contact` is intentionally absent (GDPR). Never render contact info on the map.

**Pin colors:** red = `critical`, yellow = `medium`, blue = `low`, green = `in_progress` (overrides urgency color).

**Under review marker:** if `is_flagged: true`, show a warning icon + "Under review" text. Use an icon, not just color — required for accessibility.

**Scaffold:** `src/features/needs/components/MapPage.jsx`, `src/features/needs/components/NeedMarker.jsx`, `src/features/needs/api/needsApi.js → fetchMapNeeds()`

---

### Offer Aid Commitment — `POST /api/needs/{id}/commit/`

**Auth required.**

Request body:
```json
{ "contributions": "Volunteer time", "message": "I can help on Saturday", "contact": "Available weekends" }
```

| Field | Type | Required |
|---|---|---|
| `contributions` | string | yes |
| `message` | string | no |
| `contact` | string | yes |

Success `201`:
```json
{ "id": 7, "status": "offered", "contributions": "Volunteer time", "message": "I can help on Saturday", "created_at": "..." }
```

Error `400`: missing required fields OR `{ "detail": "This need is no longer available." }` (need was resolved/rejected).

Error `403`: `{ "detail": "You cannot offer aid on your own need." }` — a user cannot commit to their own submission.

**Flow:**
1. If `need.is_flagged`, show a warning dialog before opening the form. User must confirm.
2. Submit the form.
3. On `201`: show "Offer submitted" confirmation.
4. On `400 no longer available`: tell the user and offer to return to the map.

**Scaffold:** `src/features/needs/components/OfferAidForm.jsx`, `src/features/needs/api/needsApi.js → offerCommitment()`

---

### Pending Review Queue — `GET /api/needs/pending/`

**Auth required. Moderator only** (`is_moderator: true`).

Returns `403` for non-moderators.

Success `200`: array of full AidNeed objects with `status: "pending_review"`.

**Scaffold:** `src/features/needs/api/needsApi.js → fetchPendingNeeds()`

---

### Approve Need — `POST /api/needs/{id}/approve/`

**Auth required. Moderator only.**

No request body needed.

Success `200`: `{ "detail": "Need approved.", "need": { ...updated need... } }`

Error `400`: `{ "detail": "This need has already been processed." }`

**Scaffold:** `src/features/needs/api/needsApi.js → approveNeed()`

---

### Reject Need — `POST /api/needs/{id}/reject/`

**Auth required. Moderator only.**

Request body:
```json
{ "reason": "Duplicate submission" }
```

Success `200`: `{ "detail": "Need rejected.", "need": { ...updated need... } }`

Error `400`: `{ "detail": "A rejection reason is required." }` (empty reason)

Error `400`: `{ "detail": "This need has already been processed." }` (already handled)

**Scaffold:** `src/features/needs/api/needsApi.js → rejectNeed()`

---

## File Structure (scaffold files)

```
src/frontend/src/
├── features/
│   ├── auth/
│   │   ├── api/
│   │   │   └── authApi.js        ← register, login, refreshToken, getMe
│   │   ├── components/
│   │   │   ├── LoginForm.jsx     ← UC13
│   │   │   └── RegisterForm.jsx  ← UC12
│   │   └── hooks/                ← (empty, add useAuth hook here)
│   └── needs/
│       ├── api/
│       │   └── needsApi.js       ← submitNeed, fetchMapNeeds, offerCommitment, fetchPendingNeeds, approveNeed, rejectNeed
│       ├── components/
│       │   ├── MapPage.jsx       ← UC7 main map view
│       │   ├── NeedDetailCard.jsx← UC7 pin detail popup
│       │   ├── NeedMarker.jsx    ← UC7 color-coded map pin
│       │   ├── OfferAidForm.jsx  ← UC9 aid offer form
│       │   └── SubmitNeedForm.jsx← UC1 submit new need
│       └── hooks/                ← (empty, add useNeeds, useMap hooks here)
```

---

## Status Reference

| Status | Shown on map | Meaning |
|---|---|---|
| `pending_review` | No | Awaiting moderator review |
| `verified` | Yes | Approved, needs volunteers |
| `in_progress` | Yes (green pin) | At least one volunteer committed |
| `resolved` | No | Aid delivered, archived |
| `rejected` | No | Rejected by moderator |

---

## Running the Backend

```bash
cd src/backend
python manage.py runserver
```

API available at `http://localhost:8000/api/`.
Media files served at `http://localhost:8000/media/`.

---

## Common Mistakes to Avoid

1. **Never show `pending_review` needs on the map** — they are excluded by the API but make sure your filter logic does not add them.
2. **Never display `contact` from commitments publicly** — the API never sends it in map responses, but be careful if you build a reporter-only view.
3. **Evidence upload requires `multipart/form-data`** — do not use `application/json` for the submit form.
4. **Token expiry** — the access token expires in 5 minutes. Use `refreshToken()` on 401 responses and retry.
5. **`is_flagged` = warning icon, not a color** — use an icon + "Under review" text for color-blind accessibility.
