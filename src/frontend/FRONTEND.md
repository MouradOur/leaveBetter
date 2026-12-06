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

---

## UC3 — Geotag Location on Map (Frontend Only)

UC3 is entirely a frontend concern. The backend receives `latitude` and `longitude` as plain floats — it does not care how the user picked them. All map rendering, geocoding, and pin interaction lives in `LocationPicker.jsx`.

### How it plugs into UC1

Inside `SubmitNeedForm.jsx`, render `<LocationPicker>` in place of raw lat/lon text inputs. When the user confirms a pin, store the returned coordinates in form state and pass them to `submitNeed()`.

```jsx
const [coords, setCoords] = useState({ latitude: null, longitude: null });

<LocationPicker onLocationSelect={({ latitude, longitude }) =>
  setCoords({ latitude, longitude })
} />
```

### Setup — Google Maps

1. Install the wrapper library:
   ```bash
   npm install @react-google-maps/api
   ```

2. Add your key to `.env`:
   ```
   REACT_APP_GOOGLE_MAPS_API_KEY=AIza...
   ```

3. Enable both APIs in [Google Cloud Console](https://console.cloud.google.com/):
   - **Maps JavaScript API** — renders the interactive map
   - **Geocoding API** — resolves address text to lat/lng

### LocationPicker component contract

```jsx
// Props
// onLocationSelect({ latitude, longitude, address }) — called when user confirms pin

// Example usage
<LocationPicker
  onLocationSelect={({ latitude, longitude, address }) => {
    setCoords({ latitude, longitude });
    setResolvedAddress(address); // display-only, do NOT send to backend
  }}
/>
```

The `address` string is display-only — do **not** include it in the POST body. Only `latitude` and `longitude` go to `POST /api/needs/`.

### Recommended implementation steps

1. Load Google Maps with `useJsApiLoader({ googleMapsApiKey, libraries: ['places'] })`
2. Render `<GoogleMap>` with a draggable `<Marker>` at the current pin position
3. Add a `<StandaloneSearchBox>` (or Autocomplete) for address search
4. On search result / pin drag: call `new google.maps.Geocoder().geocode()` to resolve address
5. Display the resolved address below the map for user confirmation
6. Add a "Confirm location" button that calls `onLocationSelect()`
7. Handle all alternative flows (see table below)

### Alternative flows to implement

| Flow | Trigger | Required behaviour |
|------|---------|-------------------|
| Happy path | Address resolves, user confirms | Call `onLocationSelect()` |
| A1: Address not found | Geocoder returns zero results | Show inline error message; allow user to drag pin manually |
| A2: Geolocation denied | `navigator.geolocation` permission denied or geocoding API unreachable | Skip auto-centering; default to world view; allow manual pin |
| A3: User cancels | User dismisses the picker without confirming | Do NOT call `onLocationSelect()`; clear coords from parent form state |

### Validation

The backend enforces `latitude` (−90 to 90) and `longitude` (−180 to 180) are required. If the user submits without picking a location the API returns:

```json
{ "latitude": ["This field is required."], "longitude": ["This field is required."] }
```

Block form submission client-side when `coords.latitude === null` to give a better UX before the round-trip.

### Scaffold

`src/features/needs/components/LocationPicker.jsx` — implement the full component here. The file contains inline TODO comments guiding the implementation.

---

## UC5 — Validate Need (Moderation Queue)

### Who can access

Only users where `is_moderator: true` (from `GET /api/auth/me/`) may use these endpoints. All three return `403` for regular users.

---

### Pending Queue — `GET /api/needs/pending/`

**Auth required. Moderator only.**

Returns all needs with `status: "pending_review"`. Each item is a full `AidNeed` object (same shape as the submit response).

Success `200`:
```json
[
  {
    "id": 1,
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
]
```

Error `403`: user is not a moderator.

**Scaffold:** `src/features/needs/components/ModerationQueue.jsx`, `src/features/needs/api/needsApi.js → fetchPendingNeeds()`

---

### Approve Need — `POST /api/needs/{id}/approve/`

**Auth required. Moderator only. No request body.**

Success `200`:
```json
{ "detail": "Need approved.", "need": { ...full AidNeed with status "verified"... } }
```

Error `400` (already processed):
```json
{ "detail": "This need has already been processed." }
```

Error `403`: not a moderator.

**On 400:** show a toast "This need has already been processed." and refresh the queue — another moderator acted first (UC5 A3).

**Scaffold:** `src/features/needs/api/needsApi.js → approveNeed(id)`

---

### Reject Need — `POST /api/needs/{id}/reject/`

**Auth required. Moderator only.**

Request body:
```json
{ "reason": "Duplicate submission" }
```

Success `200`:
```json
{ "detail": "Need rejected.", "need": { ...full AidNeed with status "rejected"... } }
```

Error `400` (missing reason):
```json
{ "detail": "A rejection reason is required." }
```

Error `400` (already processed):
```json
{ "detail": "This need has already been processed." }
```

**Block submission** client-side when the reason field is empty — the API enforces it too but an inline error gives better UX (UC5 A2).

**Scaffold:** `src/features/needs/api/needsApi.js → rejectNeed(id, reason)`

---

### ModerationQueue flows to implement

| Flow | Trigger | Required behaviour |
|------|---------|-------------------|
| Basic flow | Moderator approves | Status → verified, remove from queue |
| A1: Reject with reason | Moderator fills reason + submits | Status → rejected, remove from queue |
| A2: Reason missing | Submit without reason | Show inline error, stay on form |
| A3: Already processed | API returns 400 "already processed" | Toast message, refresh queue |

---

## UC7 — Browse Needs on Map (Frontend Only)

The backend endpoint for UC7 was implemented in UC1. All map rendering, filtering UI, pin colors, and detail card logic are frontend concerns.

### Backend endpoint (already live)

`GET /api/needs/map/` — see the **Map Needs** section above. Returns only `verified` and `in_progress` needs. Accepts `?category`, `?urgency`, `?q` query params.

### Component responsibilities

| Component | File | Responsibility |
|-----------|------|---------------|
| `MapPage` | `MapPage.jsx` | Load needs, render map, search/filter controls, open detail card |
| `NeedMarker` | `NeedMarker.jsx` | Single color-coded pin, flagged warning badge |
| `NeedDetailCard` | `NeedDetailCard.jsx` | Need details popup, "Offer help" / "Flag" buttons |

### Pin color rules

| Condition | Color | Note |
|-----------|-------|------|
| `status === 'in_progress'` | Green | Overrides urgency color |
| `urgency === 'critical'` | Red | |
| `urgency === 'medium'` | Yellow | |
| `urgency === 'low'` | Blue | |

**Accessibility rule:** `is_flagged === true` must display a ⚠ icon **plus** the text "Under review" — never rely on color alone.

### Filtering

All filtering happens via query params on the existing endpoint — no extra backend work needed.

```js
// Example: fetch with all active filters
fetchMapNeeds({ category: 'water', urgency: 'critical', q: 'pump' })
// → GET /api/needs/map/?category=water&urgency=critical&q=pump
```

When all filters are cleared, fetch with no params to restore all pins.

### Alternative flows to implement

| Flow | Trigger | Required behaviour |
|------|---------|-------------------|
| A1: No results | API returns `[]` | Clear pins, show "No matching needs found" message |
| A2: Map unavailable | `useJsApiLoader` returns `loadError` | Show error message + "Retry" button, no pins |
| A3: Volunteer flags | User clicks "Flag" on detail card | Navigate to UC6 flag flow (future UC) |

### Navigating to UC9

When the user clicks "Offer help" in `NeedDetailCard`, navigate to `OfferAidForm` passing the need id:

```jsx
onOfferHelp(need) → navigate(`/needs/${need.id}/offer`)
```

### Scaffolds

- `src/features/needs/components/MapPage.jsx`
- `src/features/needs/components/NeedMarker.jsx`
- `src/features/needs/components/NeedDetailCard.jsx`

---

## UC9 — Offer Aid Commitment

### Offer Commitment — `POST /api/needs/{id}/commit/`

**Auth required.**

Request body:

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `contributions` | string | yes | e.g. "Volunteer time, Skills, Materials" |
| `message` | string | no | optional message to the reporter |
| `contact` | string | yes | availability / contact details |

Success `201`:
```json
{
  "id": 7,
  "status": "offered",
  "contributions": "Volunteer time",
  "message": "I can help on Saturday",
  "contact": "Available weekends",
  "created_at": "2026-12-06T10:00:00Z"
}
```

Error `400` — missing required field:
```json
{ "contributions": ["This field is required."] }
{ "contact": ["This field is required."] }
```

Error `400` — need no longer available (A3):
```json
{ "detail": "This need is no longer available." }
```

Error `403` — own need (self-commitment restriction):
```json
{ "detail": "You cannot offer aid on your own need." }
```

**Side effect:** if the need had status `verified`, the backend automatically transitions it to `in_progress`. If it was already `in_progress`, it stays `in_progress`. Multiple volunteers can commit to the same need.

**GDPR:** `contact` is **never** returned in `GET /api/needs/map/` or any public endpoint. It is only accessible to the Reporter (future reporter-only endpoint). Never render contact info publicly.

**Scaffold:** `src/features/needs/components/OfferAidForm.jsx`, `src/features/needs/api/needsApi.js → offerCommitment()`

---

### UC9 flows to implement

| Flow | Trigger | Required behaviour |
|------|---------|-------------------|
| Basic | Valid form submit | POST to commit, show "Offer submitted", call onSuccess() |
| A1: Missing fields | Submit with empty contributions or contact | Show inline validation error, do not POST |
| A2: Need under review | `need.is_flagged === true` | Show warning dialog before form; Confirm → show form; Decline → call onCancel() |
| A3: Need unavailable | API returns 400 "no longer available" | Show error message + "Back to map" button |
| A4: Cancel | User clicks Cancel at any point | Call onCancel(), nothing saved |

### Hide "Offer help" for own needs

The backend returns `403` if the reporter tries to commit to their own need. Prevent this in the UI by not rendering the "Offer help" button when `need.reporter_id === currentUser.id`. The reporter id is not in the map response — you need to store it when fetching full need details or rely on the 403 as a fallback.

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
│       │   ├── LocationPicker.jsx← UC3 Google Maps pin picker
│       │   ├── MapPage.jsx       ← UC7 main map view
│       │   ├── ModerationQueue.jsx← UC5 moderator review dashboard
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
