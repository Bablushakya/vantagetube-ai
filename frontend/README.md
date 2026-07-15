# 🎬 VantageTube AI

> **AI-powered YouTube creator assistant** — Analytics, SEO generation, thumbnail creation, and trend discovery in one premium platform.

[![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688?logo=fastapi)](https://fastapi.tiangolo.com)
[![Supabase](https://img.shields.io/badge/Database-Supabase-3ECF8E?logo=supabase)](https://supabase.com)
[![Gemini AI](https://img.shields.io/badge/AI-Gemini-4285F4?logo=google)](https://ai.google.dev)
[![Python](https://img.shields.io/badge/Python-3.11+-blue?logo=python)](https://python.org)

---

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Quick Start](#quick-start)
- [Running the Project](#running-the-project)
- [API Reference](#api-reference)
- [Environment Variables](#environment-variables)
- [Database Schema](#database-schema)
- [Development Modes](#development-modes)
- [Testing](#testing)
- [Deployment](#deployment)

---

## Overview

VantageTube AI is a SaaS platform for YouTube creators that combines:
- **Real YouTube Analytics** via Google YouTube Data API v3 and Analytics API
- **AI Content Generation** powered by Google Gemini (titles, descriptions, tags)
- **AI Thumbnail Creation** using Gemini's Nano Banana image model
- **Trend Discovery** with viral scoring and competition data
- **Secure Auth** via JWT + Google OAuth 2.0

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 📊 **Dashboard** | KPI overview — subscribers, views, watch time, CTR with growth charts |
| 📺 **Channel Analytics** | Deep channel stats, demographics, growth over time |
| 🔍 **Video Analyzer** | Per-video analytics, retention, traffic sources, AI performance score |
| ✨ **AI Generator** | 3-step: Titles → Description → Tags, all AI-powered |
| 🖼️ **Thumbnail Generator** | AI image generation with 6 style presets |
| 🔥 **Trending Ideas** | Viral topic discovery by niche with SEO scores |
| 👤 **Profile** | Account management, usage tracking, YouTube connect/disconnect |
| ⚙️ **Settings** | Notification preferences, theme, language |

---

## 🛠 Tech Stack

### Frontend
- **HTML5 + Vanilla CSS + JavaScript** (no framework)
- **Chart.js** (CDN) for data visualization
- **Glassmorphism** dark-mode design system
- Served by FastAPI `StaticFiles` (same port as API)

### Backend
- **FastAPI** (Python 3.11+) — REST API
- **Uvicorn** — ASGI server
- **Pydantic v2** — Data validation and settings
- **python-jose** — JWT authentication
- **Passlib/bcrypt** — Password hashing
- **httpx** — Async HTTP (Google APIs)

### Database
- **Supabase** (PostgreSQL) — Auth, data storage, Row Level Security

### AI
- **Google Gemini API** — Text generation (titles, descriptions, tags)
- **Gemini Nano Banana** (`gemini-2.5-flash-image`) — Thumbnail image generation

### External APIs
- **YouTube Data API v3** — Channel and video data
- **YouTube Analytics API** — Performance metrics
- **Google OAuth 2.0** — Secure login

---

## 📁 Project Structure

```
project alpha/
├── backend/                    # FastAPI Python backend
│   ├── main.py                 # App entry point + static file server
│   ├── requirements.txt        # Python dependencies
│   ├── pytest.ini              # Test configuration
│   ├── .env                    # Your environment variables (git-ignored)
│   ├── .env.example            # Template — copy to .env
│   ├── app/
│   │   ├── core/
│   │   │   ├── config.py       # Pydantic settings
│   │   │   ├── security.py     # JWT + bcrypt
│   │   │   └── supabase_client.py
│   │   ├── api/                # Route handlers
│   │   │   ├── auth.py         # /api/auth/*
│   │   │   ├── youtube.py      # /api/youtube/*
│   │   │   ├── videos.py       # /api/videos/*
│   │   │   ├── ai.py           # /api/ai/*
│   │   │   ├── trending.py     # /api/trending
│   │   │   ├── profile.py      # /api/profile
│   │   │   └── settings.py     # /api/settings
│   │   ├── services/           # Business logic
│   │   │   ├── auth_service.py
│   │   │   ├── youtube_service.py
│   │   │   ├── analytics_service.py
│   │   │   ├── ai_service.py   # Gemini + Nano Banana
│   │   │   └── rate_limit_service.py
│   │   └── schemas/            # Pydantic models
│   │       ├── auth.py
│   │       └── ai.py
│   └── tests/
│       └── test_auth.py        # Pytest test suite
│
├── frontend/                   # Static frontend
│   ├── index.html              # Landing page
│   ├── auth.html               # Login / Register
│   ├── css/
│   │   ├── base.css            # Design tokens, typography
│   │   ├── components.css      # Buttons, cards, badges, animations
│   │   ├── layout.css          # Sidebar, topbar, page grids
│   │   └── auth.css            # Auth page styles
│   ├── js/
│   │   ├── config.js           # API base, paths, mode toggle
│   │   ├── utils.js            # Formatters, DOM helpers, toast
│   │   ├── api.js              # Fetch wrapper + mock router
│   │   ├── auth.js             # Session management, route guard
│   │   ├── mockData.js         # Complete offline dataset
│   │   ├── charts.js           # Chart.js helpers
│   │   ├── dashboard.js
│   │   ├── channel.js
│   │   ├── analyzer.js
│   │   ├── generator.js
│   │   ├── thumbnail.js
│   │   ├── trending.js
│   │   ├── profile.js
│   │   └── settings.js
│   └── pages/
│       ├── dashboard.html
│       ├── channel.html
│       ├── analyzer.html
│       ├── generator.html
│       ├── thumbnail.html
│       ├── trending.html
│       ├── profile.html
│       ├── settings.html
│       └── oauth-callback.html
│
├── database/
│   ├── schema.sql              # All 10 tables + indexes + triggers
│   └── rls_policies.sql        # Row Level Security policies
│
└── docs/
    ├── README.md               # This file
    └── SETUP.md                # Step-by-step setup guide
```

---

## ⚡ Quick Start

### Prerequisites
- Python 3.11+
- A [Supabase](https://supabase.com) account (free)
- A [Google Cloud](https://console.cloud.google.com) project with YouTube APIs enabled
- A [Google AI Studio](https://aistudio.google.com/app/apikey) Gemini API key

### 1. Clone & Enter
```bash
cd "project alpha"
```

### 2. Setup Environment
```bash
cd backend
copy .env.example .env
# Edit .env with your real API keys
```

### 3. Setup Database
1. Create a Supabase project
2. Open **SQL Editor** in Supabase dashboard
3. Run `database/schema.sql`
4. Run `database/rls_policies.sql`

### 4. Install & Run Backend
```bash
cd backend

# Create virtual environment
python -m venv .venv

# Activate (Windows)
.venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Start the server
python main.py
```

### 5. Open in Browser
```
http://localhost:8000
```

That's it! The backend serves the frontend too — **one URL, no port conflicts**.

---

## 🚀 Running the Project

### Option A — Single Port (Recommended ✅)

Everything on `http://localhost:8000`:

```bash
cd "project alpha/backend"
.venv\Scripts\activate          # Windows
python main.py
```

| URL | Description |
|-----|-------------|
| `http://localhost:8000` | Landing page |
| `http://localhost:8000/auth.html` | Login / Register |
| `http://localhost:8000/pages/dashboard.html` | Dashboard |
| `http://localhost:8000/api/docs` | Swagger API docs |
| `http://localhost:8000/api/health` | Health check |

**No separate frontend server needed.** FastAPI serves all HTML/CSS/JS files.

---

### Option B — Separate Ports (Frontend Dev Mode)

Useful when iterating on frontend without restarting Python:

**Terminal 1 — Backend:**
```bash
cd "project alpha/backend"
.venv\Scripts\activate
uvicorn main:app --reload --port 8000
```

**Terminal 2 — Frontend:**
```bash
cd "project alpha/frontend"
python -m http.server 5050
```

Open: `http://localhost:5050`

> `config.js` auto-detects port 5050 → enables `MOCK_MODE: true` and points API calls to `http://localhost:8000/api`.

---

### Option C — Mock Mode (No Backend Needed)

```bash
cd "project alpha/frontend"
python -m http.server 5050
```

Open `http://localhost:5050` — everything uses `mockData.js`. No APIs required.

---

## 📡 API Reference

Full interactive docs at: `http://localhost:8000/api/docs`

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Login with email/password |
| POST | `/api/auth/logout` | Logout (clears session) |
| GET | `/api/auth/me` | Get current user |
| POST | `/api/auth/refresh` | Refresh access token |
| GET | `/api/auth/google` | Get Google OAuth URL |
| GET | `/api/auth/google/callback` | OAuth callback handler |

### YouTube
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/youtube/channel` | Channel overview stats |
| GET | `/api/youtube/videos` | Paginated video list |
| POST | `/api/youtube/disconnect` | Unlink YouTube account |

### AI Generation
| Method | Endpoint | Body | Description |
|--------|----------|------|-------------|
| POST | `/api/ai/generate-title` | `{keywords, topic, tone}` | 5 viral title suggestions |
| POST | `/api/ai/generate-description` | `{title, keywords}` | SEO description + timestamps |
| POST | `/api/ai/generate-tags` | `{title, description}` | 15 optimized tags |
| POST | `/api/ai/generate-thumbnail` | `{title, style}` | AI thumbnail image |
| GET | `/api/ai/history` | — | Generation history |

### Other
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/trending?niche=tech&sort=viral_score` | Trending topics |
| GET/PUT/DELETE | `/api/profile` | User profile CRUD |
| GET/PUT | `/api/settings` | User settings |
| GET | `/api/videos/{id}/analytics` | Video analytics |

---

## 🔐 Environment Variables

Copy `backend/.env.example` to `backend/.env` and fill in:

```env
# Supabase
SUPABASE_URL=https://YOUR_PROJECT.supabase.co
SUPABASE_ANON_KEY=eyJhbGci...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGci...

# JWT (generate a random 32+ char string)
JWT_SECRET_KEY=your_32_char_random_secret_here

# Google Cloud (YouTube APIs + OAuth)
GOOGLE_CLIENT_ID=your_client_id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-...
GOOGLE_API_KEY=AIzaSy...

# Gemini AI (also powers Nano Banana image generation)
GEMINI_API_KEY=AIzaSy...
GEMINI_MODEL=gemini-1.5-flash
GEMINI_IMAGE_MODEL=gemini-2.5-flash-image

# App
FRONTEND_URL=http://localhost:8000
BACKEND_URL=http://localhost:8000
```

> ⚠️ **Important:** Add `http://localhost:8000/api/auth/google/callback` as an authorized redirect URI in your Google Cloud Console OAuth credentials.

---

## 🗄 Database Schema

10 tables in Supabase PostgreSQL:

| Table | Purpose |
|-------|---------|
| `users` | User accounts |
| `user_oauth_tokens` | YouTube OAuth tokens |
| `youtube_channels` | Channel data cache |
| `videos` | Video metadata |
| `video_analytics` | Daily analytics snapshots |
| `ai_generations` | AI generation history |
| `thumbnails` | Generated thumbnail records |
| `usage_metrics` | Daily request/token counters |
| `user_settings` | User preferences |
| `trending_topics` | Trending topic cache |

See `database/schema.sql` for full DDL.

---

## 🔄 Development Modes

| Mode | `MOCK_MODE` | Backend | Frontend Port |
|------|-------------|---------|---------------|
| **Production** | `false` | Running on 8000 | Served by FastAPI on 8000 |
| **Full Dev** | `false` | Running on 8000 | Served by FastAPI on 8000 |
| **Frontend Dev** | `true` (auto) | Optional on 8000 | `python -m http.server 5050` |
| **Pure Mock** | `true` (auto) | Not needed | `python -m http.server 5050` |

---

## 🧪 Testing

```bash
cd "project alpha/backend"
.venv\Scripts\activate

# Run all tests
pytest

# Verbose with coverage report
pytest -v --tb=short

# Run specific test class
pytest tests/test_auth.py::TestHealth -v
```

**22 tests** covering:
- ✅ Health check
- ✅ Register validation (missing fields, short password, duplicate email)
- ✅ Login validation (wrong password, missing fields, user not found)
- ✅ Protected route guards (10 endpoints)
- ✅ Token refresh validation
- ✅ Input schema validation

---

## 🚢 Deployment

### Render / Railway / Fly.io

1. Set all environment variables in the hosting dashboard
2. Build command: `pip install -r requirements.txt`
3. Start command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
4. Update `FRONTEND_URL` and `BACKEND_URL` to your production domain
5. Add production URL to Google Cloud OAuth redirect URIs

### Docker (optional)

```dockerfile
FROM python:3.11-slim
WORKDIR /app
COPY backend/ .
COPY frontend/ ../frontend/
RUN pip install -r requirements.txt
EXPOSE 8000
CMD ["python", "main.py"]
```

---

## 📄 License

MIT License — Final Year Engineering Project

---

*Built with ❤️ using FastAPI, Supabase, and Google Gemini AI*
