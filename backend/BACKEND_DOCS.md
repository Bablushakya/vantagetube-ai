# VantageTube AI — Backend Documentation

## Overview

VantageTube AI ka backend **FastAPI** (Python) se bana hai. Ye ek AI-powered YouTube creator assistant hai jo creators ko SEO-optimized titles, descriptions, tags, aur thumbnails generate karne mein madad karta hai. Backend aur frontend dono ek hi port `8000` pe serve hote hain.

---

## Tech Stack

| Technology | Version | Purpose |
|---|---|---|
| **FastAPI** | 0.115.0 | Web framework |
| **Uvicorn** | 0.30.6 | ASGI server |
| **Supabase** | 2.7.4 | Database + Auth storage |
| **Google Gemini AI** | 0.7.2 | AI text generation |
| **google-genai** | Latest | AI image generation |
| **python-jose** | 3.3.0 | JWT token management |
| **bcrypt** | ≥4.0 | Password hashing |
| **httpx** | 0.27.2 | Async HTTP client (YouTube/Google API calls) |
| **Pydantic** | 2.8.2 | Request/response validation |
| **pydantic-settings** | 2.4.0 | .env config loading |

---

## Project Structure

```
backend/
├── main.py                          # FastAPI app entry point + static file serving
├── requirements.txt                 # Python dependencies
├── .env                             # Secrets (gitignored)
├── .env.example                     # Template for .env
│
├── app/
│   ├── api/                         # Route handlers (controllers)
│   │   ├── auth.py                  # Login, register, Google OAuth
│   │   ├── youtube.py               # YouTube channel connect + video sync
│   │   ├── videos.py                # Per-video analytics + SEO score
│   │   ├── ai.py                    # AI generation endpoints
│   │   ├── trending.py              # Trending topics by niche
│   │   ├── profile.py               # User profile CRUD
│   │   ├── settings.py              # User settings + password change
│   │   └── api_keys.py              # API key management
│   │
│   ├── core/                        # App infrastructure
│   │   ├── config.py                # Settings loaded from .env (pydantic-settings)
│   │   ├── security.py              # JWT creation/verification, password hashing
│   │   └── supabase_client.py       # Singleton Supabase client
│   │
│   ├── schemas/                     # Pydantic request/response models
│   │   ├── ai.py                    # AI generation schemas
│   │   └── auth.py                  # Auth schemas
│   │
│   └── services/                    # Business logic layer
│       ├── ai_service.py            # Gemini AI calls + generation history
│       ├── auth_service.py          # OAuth flow, token issuing
│       ├── youtube_service.py       # YouTube Data API v3 + Supabase caching
│       ├── analytics_service.py     # YouTube Analytics API v2 + SEO scoring
│       └── rate_limit_service.py    # Daily AI usage tracking
│
└── tests/
    └── test_auth.py
```

---

## API Endpoints

### Auth — `/api/auth`

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/register` | Email + password se naya account banao |
| `POST` | `/login` | Login karo, JWT tokens milenge |
| `POST` | `/logout` | Client-side token delete (stateless) |
| `GET` | `/me` | Current user ka info |
| `POST` | `/refresh` | Refresh token se naya access token lo |
| `GET` | `/google` | Google OAuth URL (sign-in) |
| `GET` | `/google/callback` | Google OAuth callback handler |

### YouTube — `/api/youtube`

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/status` | YouTube channel connected hai ya nahi |
| `GET` | `/auth-url` | YouTube connect karne ka OAuth URL |
| `GET` | `/channel` | Channel stats (subscribers, views, etc.) |
| `GET` | `/videos` | Paginated video list (cache se) |
| `POST` | `/sync` | YouTube se videos force sync karo |
| `POST` | `/disconnect` | YouTube channel link hatao |

### AI Generation — `/api/ai`

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/generate-title` | 5 viral YouTube title suggestions |
| `POST` | `/generate-description` | SEO-optimized video description |
| `POST` | `/generate-tags` | 15 optimized YouTube tags |
| `POST` | `/generate-thumbnail` | Thumbnail prompt + AI image |
| `GET` | `/history` | Generation history (paginated) |
| `GET` | `/history/{id}` | Single generation detail |
| `DELETE` | `/history/{id}` | Generation delete karo |
| `DELETE` | `/history` | Bulk delete |
| `POST` | `/history/{id}/favorite` | Favorite toggle karo |

### Videos — `/api/videos`

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/{video_id}/analytics` | Video ka detailed analytics (last 28 days) |
| `GET` | `/{video_id}/seo-score` | Video ka SEO score breakdown |

### Trending — `/api/trending`

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/?niche=tech` | Niche ke hisaab se trending topics |

### Profile — `/api/profile`

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/` | Profile + channel + usage stats |
| `PUT` | `/` | Name/avatar update karo |
| `DELETE` | `/` | Account delete karo |

### Settings — `/api/settings`

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/` | User settings fetch karo |
| `PUT` | `/` | Settings update karo |
| `POST` | `/change-password` | Password change karo |

### API Keys — `/api/api-keys`

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/` | Apni API keys list dekho |
| `POST` | `/` | Nayi API key banao |
| `DELETE` | `/{key_id}` | API key revoke karo |

---

## Database Tables (Supabase/PostgreSQL)

| Table | Purpose |
|---|---|
| `users` | User accounts (email, password_hash, plan) |
| `user_oauth_tokens` | Google OAuth tokens (access + refresh) |
| `youtube_channels` | Cached channel stats (6-hour TTL) |
| `videos` | Synced YouTube video metadata |
| `ai_generations` | AI generation history |
| `usage_metrics` | Daily AI usage per user |
| `user_settings` | Per-user preferences |
| `api_keys` | User-generated API keys |

---

## Authentication Flow

```
Register/Login
    ↓
BCrypt (SHA-256 prehash) password verify
    ↓
JWT Access Token (1 hour) + Refresh Token (30 days) issue
    ↓
Bearer token har protected API call mein
    ↓
get_current_user() dependency → Supabase se user fetch
```

Google OAuth flow:
- `state=""` → Sign-in/Register → `auth-callback.html`
- `state="youtube:<user_id>"` → YouTube connect → `oauth-callback.html`

---

## AI Services

### Text Generation (Gemini 1.5 Flash)
- **Titles**: 5 viral title suggestions with scores + reasons
- **Descriptions**: SEO-optimized, 150-250 words with timestamps CTA
- **Tags**: 15 optimized tags (mix of broad + specific)

### Image Generation (Gemini 2.5 Flash Image)
- Thumbnail ke liye detailed prompt generate karta hai
- Phir `google-genai` SDK se image generate karta hai (base64 data URI)
- Agar quota exceed ho to graceful error + manual prompt deta hai

### Rate Limiting
- Free plan: **50 requests/day**, **50,000 tokens/day**
- `usage_metrics` table mein track hota hai

---

## Environment Variables

`.env.example` mein ye variables hain:

```env
# Supabase
SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...

# JWT
JWT_SECRET_KEY=...   # kam se kam 32 characters
JWT_ALGORITHM=HS256

# Google OAuth + YouTube Data API
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
GOOGLE_API_KEY=...

# Gemini AI
GEMINI_API_KEY=...
GEMINI_MODEL=gemini-1.5-flash

# App
APP_ENV=development
FRONTEND_URL=http://localhost:5050
BACKEND_URL=http://localhost:8000
ALLOWED_ORIGINS=http://localhost:5050,http://127.0.0.1:5050

# Rate Limits
AI_DAILY_REQUEST_LIMIT=50
AI_DAILY_TOKEN_LIMIT=50000
```

---

## Python Backend Ko Locally Kaise Chalayein?

### Step 1: Python Version Check karo

```bash
python --version
# Python 3.11+ chahiye
```

### Step 2: Virtual Environment banao

```bash
# Windows (PowerShell)
python -m venv .venv
.venv\Scripts\activate

# macOS / Linux
python -m venv .venv
source .venv/bin/activate
```

Activate hone ke baad terminal mein `(.venv)` dikhega.

### Step 3: Dependencies install karo

```bash
pip install -r requirements.txt
```

### Step 4: Environment variables setup karo

`.env.example` ko copy karke `.env` banao:

```bash
# Windows
copy .env.example .env

# macOS/Linux
cp .env.example .env
```

Phir `.env` file open karo aur apni real values bharo:

```env
SUPABASE_URL=https://abcxyz.supabase.co
SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
JWT_SECRET_KEY=mera-super-secret-key-jo-32-chars-se-lamba-hai
GOOGLE_CLIENT_ID=123456-abc.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-...
GOOGLE_API_KEY=AIza...
GEMINI_API_KEY=AIza...
```

### Step 5: Server start karo

```bash
# Recommended — auto-reload with uvicorn
python main.py

# Ya directly uvicorn se
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

### Step 6: Browser mein open karo

```
App:      http://localhost:8000
API Docs: http://localhost:8000/api/docs
ReDoc:    http://localhost:8000/api/redoc
Health:   http://localhost:8000/api/health
```

> ⚠️ **Important**: `http://0.0.0.0:8000` browser mein mat kholo — ye uvicorn ka bind address hai. Hamesha `http://localhost:8000` use karo.

---

### Tests Chalana

```bash
# Virtual env activate hone ke baad
pytest

# Verbose output ke saath
pytest -v

# Single file
pytest tests/test_auth.py -v
```

---

### Common Errors aur Solutions

| Error | Cause | Solution |
|---|---|---|
| `SUPABASE_URL` validation error | `.env` file missing ya galat values | `.env` file check karo |
| `422 Unprocessable Entity` | Request body ka field galat hai | `/api/docs` mein schema dekho |
| `401 Unauthorized` | JWT token missing ya expired | Login karke naya token lo |
| `429 Too Many Requests` | Daily AI limit reach ho gayi | Kal try karo ya limit badhao |
| `bcrypt` import error | Old bcrypt version | `pip install bcrypt>=4.0` |
| Port 8000 already in use | Koi aur process chal raha hai | `taskkill /F /IM python.exe` (Windows) ya `kill $(lsof -t -i:8000)` (Mac/Linux) |

---

## URL Structure (Full App)

```
http://localhost:8000/          → Frontend landing page (index.html)
http://localhost:8000/auth.html → Login/Register page
http://localhost:8000/pages/    → Other frontend pages
http://localhost:8000/css/      → CSS files
http://localhost:8000/js/       → JavaScript files
http://localhost:8000/assets/   → Images/icons
http://localhost:8000/api/      → REST API
http://localhost:8000/api/docs  → Swagger UI (interactive API docs)
```

Frontend directory `../frontend` se serve hota hai (backend ke parent folder mein hona chahiye).
