# 🔧 VantageTube AI — Setup Guide

Complete step-by-step instructions for configuring all services.

---

## Step 1 — Python Environment

```bash
# From: project alpha/backend
python -m venv .venv

# Activate (Windows)
.venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt
```

---

## Step 2 — Environment File

```bash
# Copy the template
copy .env.example .env
```

Then fill in each variable (see below).

---

## Step 3 — Supabase Setup

1. Go to [supabase.com](https://supabase.com) → **New Project**
2. Set a strong database password, choose a region close to you
3. Wait ~2 minutes for setup

### Get your keys

In your Supabase project → **Settings → API**:

| Key | Where to find |
|-----|--------------|
| `SUPABASE_URL` | Project URL (e.g. `https://abc123.supabase.co`) |
| `SUPABASE_ANON_KEY` | `anon public` key |
| `SUPABASE_SERVICE_ROLE_KEY` | `service_role secret` key |

### Create tables

In Supabase → **SQL Editor** → run these two files **in order**:

1. `database/schema.sql`
2. `database/rls_policies.sql`

---

## Step 4 — Google Cloud Setup

### 4A — Create Project

1. [console.cloud.google.com](https://console.cloud.google.com) → **New Project**
2. Name it `VantageTube AI`

### 4B — Enable APIs

Go to **APIs & Services → Library**, enable:
- ✅ **YouTube Data API v3**
- ✅ **YouTube Analytics API**
- ✅ **Google Identity (OAuth)**

### 4C — OAuth Credentials

**APIs & Services → Credentials → Create Credentials → OAuth client ID**

- Application type: **Web application**
- Authorized redirect URIs: `http://localhost:8000/api/auth/google/callback`

Copy **Client ID** → `GOOGLE_CLIENT_ID`  
Copy **Client Secret** → `GOOGLE_CLIENT_SECRET`

> For production, also add your production domain callback URL.

### 4D — API Key

**APIs & Services → Credentials → Create Credentials → API Key**

Copy → `GOOGLE_API_KEY`

---

## Step 5 — Gemini AI Setup

1. Go to [aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey)
2. Click **Create API Key**
3. Copy → `GEMINI_API_KEY`

> **Note:** This single key powers BOTH text generation (Gemini Flash) AND image generation (Nano Banana model). No separate service needed.

Model settings in `.env`:
```
GEMINI_MODEL=gemini-1.5-flash          # Text generation
GEMINI_IMAGE_MODEL=gemini-2.5-flash-image  # Thumbnail generation (Nano Banana)
```

---

## Step 6 — JWT Secret

Generate a secure random key:

```bash
# Python
python -c "import secrets; print(secrets.token_hex(64))"
```

Copy the output → `JWT_SECRET_KEY`

---

## Step 7 — Complete .env

Your final `backend/.env` should look like:

```env
# Supabase
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=eyJhbGci...anon_key
SUPABASE_SERVICE_ROLE_KEY=eyJhbGci...service_key

# JWT
JWT_SECRET_KEY=your_64_char_hex_string_here
JWT_ALGORITHM=HS256
JWT_ACCESS_EXPIRE_MINUTES=60
JWT_REFRESH_EXPIRE_DAYS=30

# Google Cloud / YouTube
GOOGLE_CLIENT_ID=your_id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-your_secret
GOOGLE_API_KEY=AIzaSy_your_api_key

# Gemini AI (text + Nano Banana thumbnails = same key)
GEMINI_API_KEY=AIzaSy_your_gemini_key
GEMINI_MODEL=gemini-1.5-flash
GEMINI_IMAGE_MODEL=gemini-2.5-flash-image

# App
APP_ENV=development
FRONTEND_URL=http://localhost:8000
BACKEND_URL=http://localhost:8000
ALLOWED_ORIGINS=http://localhost:8000,http://127.0.0.1:8000

# Rate limiting
AI_DAILY_REQUEST_LIMIT=50
AI_DAILY_TOKEN_LIMIT=50000
```

---

## Step 8 — Start the Server

```bash
cd "project alpha/backend"
.venv\Scripts\activate
python main.py
```

You'll see:
```
INFO  🚀 VantageTube AI backend starting on http://localhost:8000
INFO  ✅ Supabase client initialised
INFO  📁 Serving frontend from: .../frontend
```

### Visit

| URL | What you'll see |
|-----|----------------|
| `http://localhost:8000` | 🏠 Landing page |
| `http://localhost:8000/auth.html` | 🔐 Login / Register |
| `http://localhost:8000/pages/dashboard.html` | 📊 Dashboard |
| `http://localhost:8000/api/docs` | 📖 Swagger API docs |
| `http://localhost:8000/api/health` | ✅ `{"status":"ok"}` |

---

## Step 9 — Running Tests

```bash
cd "project alpha/backend"
.venv\Scripts\activate
pytest
```

Expected output: **22 passed** ✅

```bash
# With detail
pytest -v --tb=short

# Single class
pytest tests/test_auth.py::TestHealth -v
```

---

## Step 10 — Toggle Mock Mode

| `MOCK_MODE` | Effect |
|-------------|--------|
| `false` (default when served by FastAPI on 8000) | Real API calls to backend |
| `true` (auto when on port 5050) | Uses `mockData.js`, no backend needed |

To force mock mode, edit `frontend/js/config.js`:
```js
MOCK_MODE: true,
```

---

## Troubleshooting

### "SUPABASE_URL is required" error
→ Make sure your `.env` file is in `project alpha/backend/`, not the root.

### "redirect_uri_mismatch" on Google Login
→ Add `http://localhost:8000/api/auth/google/callback` to authorized redirect URIs in Google Cloud Console.

### Tests fail with supabase deprecation error
→ Run `pytest` (not `pytest .\tests\`) — the `pytest.ini` handles the filter.
→ Or: `python -m pytest -W ignore::DeprecationWarning`

### Frontend shows blank page
→ Check that `python main.py` is running AND the `frontend/` folder exists relative to `backend/`.

### Gemini returns no image
→ The `gemini-2.5-flash-image` model may not be available in your region yet.  
→ Try `GEMINI_IMAGE_MODEL=gemini-3.1-flash-image-preview` (may require billing).

---

## Port Reference

| Service | Port | URL |
|---------|------|-----|
| FastAPI (API + Frontend) | **8000** | `http://localhost:8000` |
| Supabase | Cloud | Dashboard: `supabase.com` |
| Frontend-only dev server | 5050 | `http://localhost:5050` (mock mode) |
