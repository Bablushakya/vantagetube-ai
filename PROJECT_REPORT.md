# VantageTube AI - Project Report
VantageTube AI — Complete Project Report
(Final Year Engineering Project Submission)
TITLE PAGE
Project Title: VantageTube AI — AI-Powered YouTube Creator Assistant Platform

Technology Stack: FastAPI · Supabase · Google Gemini AI · YouTube Data API v3 · Vanilla JS

Project Type: Full-Stack Web Application (SaaS Platform)

Version: 1.0.0

TABLE OF CONTENTS
Abstract
Introduction & Problem Statement
Objectives
System Architecture
Technology Stack
Module-wise Description
Database Design
API Reference
Security Implementation
Frontend Design
AI Integration
Testing
System Flow Diagrams
Screenshots Description
Challenges & Solutions
Future Scope
Conclusion
References
1. ABSTRACT
VantageTube AI is a full-stack SaaS (Software as a Service) web application designed to help YouTube content creators grow their channels using artificial intelligence and real-time analytics. The platform integrates Google Gemini AI for content generation, YouTube Data API v3 and YouTube Analytics API for real channel data, and Supabase (PostgreSQL) as the backend database with Row Level Security.

The system provides six core features: channel analytics dashboard, per-video performance analyzer, AI-powered SEO content generator (titles, descriptions, tags), AI thumbnail image generator using Google's Nano Banana image model, viral trending topic discovery, and user account management. The backend is built with FastAPI (Python 3.11+) and serves both the REST API and the static frontend from a single port (8000), eliminating deployment complexity.

The project demonstrates practical application of modern web technologies, AI API integration, OAuth 2.0 authentication, JWT-based session management, and cloud database design with security policies.

2. INTRODUCTION & PROBLEM STATEMENT
2.1 Background
YouTube is the world's second-largest search engine with over 800 million videos and 500 hours of content uploaded every minute. Content creators face intense competition and struggle with:

Discoverability: Poor SEO leads to videos being buried in search results
Analytics Complexity: YouTube Studio provides raw data but no actionable AI-driven insights
Content Creation Time: Writing optimized titles, descriptions, and tags manually is time-consuming
Thumbnail Design: Professional thumbnails require design skills most creators lack
Trend Identification: Identifying viral topics before they peak requires constant research
2.2 Problem Statement
There is no single, affordable platform that combines real YouTube analytics, AI content generation, AI thumbnail creation, and trend discovery in one unified interface. Existing tools are either too expensive, require multiple subscriptions, or lack AI capabilities.

2.3 Proposed Solution
VantageTube AI solves this by providing a unified platform where creators can:

Connect their YouTube channel via OAuth 2.0 and view real analytics
Generate AI-optimized titles, descriptions, and tags in seconds
Create professional thumbnails using AI image generation
Discover trending topics with viral scores before they peak
Track their AI usage and manage their account
3. OBJECTIVES
Primary Objectives:

Build a full-stack web application with a Python FastAPI backend and Vanilla JS frontend
Integrate Google Gemini AI (gemini-1.5-flash) for text generation
Integrate Gemini Nano Banana (gemini-2.5-flash-image) for thumbnail image generation
Connect YouTube Data API v3 and YouTube Analytics API for real channel data
Implement secure JWT authentication with Google OAuth 2.0
Design a PostgreSQL database with 11 tables and Row Level Security policies
Build a responsive glassmorphism dark-mode UI without any CSS framework
Secondary Objectives:

Implement daily AI rate limiting (50 requests / 50,000 tokens per user per day)
Build a mock data mode for frontend development without a backend
Write 22 automated tests covering auth, validation, and protected routes
Support token refresh for expired YouTube OAuth tokens
Cache YouTube channel and video data in Supabase to reduce API calls
4. SYSTEM ARCHITECTURE
4.1 High-Level Architecture
┌─────────────────────────────────────────────────────────┐
│                    Browser (Client)                      │
│         Vanilla HTML + CSS + JavaScript                  │
│   Landing · Auth · Dashboard · Analyzer · Generator     │
│         Thumbnail · Trending · Profile · Settings       │
└──────────────────────┬──────────────────────────────────┘
                       │ HTTP/REST (port 8000)
┌──────────────────────▼──────────────────────────────────┐
│              FastAPI Backend (Python 3.11+)              │
│                                                          │
│  ┌─────────────┐  ┌──────────────┐  ┌────────────────┐  │
│  │  API Routes │  │   Services   │  │  Core Modules  │  │
│  │  auth.py    │  │ auth_service │  │  config.py     │  │
│  │  youtube.py │  │ ai_service   │  │  security.py   │  │
│  │  videos.py  │  │ youtube_svc  │  │  supabase_     │  │
│  │  ai.py      │  │ analytics_   │  │  client.py     │  │
│  │  trending.py│  │ rate_limit_  │  │                │  │
│  │  profile.py │  │ service      │  │                │  │
│  │  settings.py│  └──────────────┘  └────────────────┘  │
│  │  api_keys.py│                                         │
│  └─────────────┘                                         │
│                                                          │
│  StaticFiles: /css  /js  /pages  /assets                 │
└──────┬───────────────────┬──────────────────────────────┘
       │                   │
┌──────▼──────┐    ┌───────▼──────────────────────────────┐
│  Supabase   │    │         External APIs                 │
│ PostgreSQL  │    │  ┌─────────────────────────────────┐  │
│             │    │  │ Google Gemini AI (text + image) │  │
│ 11 Tables   │    │  │ YouTube Data API v3             │  │
│ RLS Policies│    │  │ YouTube Analytics API v2        │  │
│ Triggers    │    │  │ Google OAuth 2.0                │  │
└─────────────┘    │  └─────────────────────────────────┘  │
                   └──────────────────────────────────────┘
4.2 Request Flow
Browser sends HTTP request to http://localhost:8000
FastAPI routes static files (/css, /js, /pages) or API calls (/api/*)
API routes validate JWT Bearer token via get_current_user dependency
Route handler calls the appropriate service layer
Service layer interacts with Supabase (database) or external APIs (YouTube, Gemini)
Response is returned as JSON to the browser
4.3 Deployment Model
The application uses a single-port architecture — FastAPI serves both the REST API (/api/*) and all frontend static files from port 8000. This eliminates CORS issues in production and simplifies deployment to platforms like Render, Railway, or Fly.io.

5. TECHNOLOGY STACK
5.1 Backend
Technology	Version	Purpose
Python	3.11+	Primary backend language
FastAPI	0.115.0	REST API framework (async, auto-docs)
Uvicorn	0.30.6	ASGI server (production-grade)
Pydantic v2	2.8.2	Data validation and settings management
python-jose	3.3.0	JWT token creation and verification
bcrypt	4.0+	Password hashing (SHA-256 prehash + bcrypt)
httpx	0.27.2	Async HTTP client for external API calls
supabase-py	2.7.4	Supabase database client
google-generativeai	0.7.2	Google Gemini AI SDK
python-dotenv	1.0.1	Environment variable management
pytest	8.3.3	Test framework
pytest-asyncio	0.24.0	Async test support
5.2 Frontend
Technology	Purpose
HTML5	Page structure
Vanilla CSS	Custom design system (glassmorphism, dark mode)
Vanilla JavaScript (ES6+)	All interactivity, no framework
Chart.js (CDN)	Data visualization (line, bar, doughnut charts)
5.3 Database & Cloud
Technology	Purpose
Supabase	Managed PostgreSQL + Auth + Storage
PostgreSQL	Relational database (11 tables)
Row Level Security (RLS)	Data isolation per user
5.4 External APIs
API	Purpose
Google Gemini 1.5 Flash	AI text generation (titles, descriptions, tags)
Gemini 2.5 Flash Image (Nano Banana)	AI thumbnail image generation
YouTube Data API v3	Channel info, video metadata, statistics
YouTube Analytics API v2	Views, watch time, retention, traffic sources
Google OAuth 2.0	Social login + YouTube channel authorization
6. MODULE-WISE DESCRIPTION
6.1 Authentication Module (
auth.py
 + auth_service.py)
The authentication module handles all user identity operations.

Endpoints:

POST /api/auth/register — Creates a new user account. Validates email format and minimum 8-character password using Pydantic v2 validators. Hashes password with bcrypt (SHA-256 prehash to bypass bcrypt's 72-byte limit). Returns JWT access + refresh tokens.
POST /api/auth/login — Authenticates with email/password. Returns tokens on success, 401 on failure.
POST /api/auth/logout — Stateless JWT logout (client discards tokens).
GET /api/auth/me — Returns current user data from JWT.
POST /api/auth/refresh — Issues new access token from a valid refresh token.
GET /api/auth/google — Returns Google OAuth2 authorization URL.
GET /api/auth/google/callback — Handles OAuth callback. Supports two flows: (1) Google sign-in/register, (2) YouTube channel connect (differentiated by state parameter).
Security Design:

Passwords are SHA-256 prehashed before bcrypt to handle passwords longer than 72 bytes (same pattern as Django's BCryptSHA256PasswordHasher)
Access tokens expire in 60 minutes; refresh tokens in 30 days
JWT payload contains sub (user ID) and type (access/refresh)
All protected routes use get_current_user FastAPI dependency which validates the Bearer token and fetches the user from Supabase
6.2 YouTube Integration Module (youtube.py + youtube_service.py)
Handles YouTube channel connection, data fetching, and caching.

Endpoints:

GET /api/youtube/status — Safe connection check, never throws errors
GET /api/youtube/auth-url — Returns OAuth URL with user_id embedded in state
GET /api/youtube/channel — Channel stats with 6-hour Supabase cache
GET /api/youtube/videos — Paginated videos from Supabase cache; auto-syncs if empty
POST /api/youtube/sync — Force full re-sync from YouTube (up to 200 videos, 4 pages × 50)
POST /api/youtube/disconnect — Removes OAuth tokens and channel record
Key Implementation Details:

Token Refresh: If the YouTube OAuth access token is expired (or within 5 minutes of expiry), the service automatically uses the refresh token to get a new one from Google and stores it back in Supabase
Video Sync: Fetches the uploads playlist ID, then paginates through playlist items, then batch-fetches video details in groups of 50 (YouTube API limit). Deduplicates by youtube_video_id before upserting
Cache Strategy: Channel data is cached for 6 hours. If the YouTube API fails, stale cached data is returned with a stale: true flag rather than throwing an error
Growth Chart: Since YouTube Analytics API requires separate billing, a realistic 14-week growth chart is generated from the real subscriber count using a growth curve algorithm
6.3 Video Analytics Module (videos.py + analytics_service.py)
Provides deep per-video analytics by calling YouTube Analytics API v2.

Endpoints:

GET /api/videos/{video_id}/analytics — Full 28-day analytics
GET /api/videos/{video_id}/seo-score — SEO score with breakdown
Analytics Data Fetched (5 parallel API calls):

Daily core metrics: views, watch time, average view duration, retention, likes, comments, shares, subscribers gained/lost, card click rate
Traffic sources by type (YouTube Search, Suggested Videos, External, etc.)
Device type breakdown (Mobile, Desktop, Tablet, TV)
Top 10 countries by views
Video metadata from YouTube Data API v3
Performance Score Algorithm: The system computes a 0-99 performance score based on:

Retention rate (max 25 points): ≥60% = 25pts, ≥45% = 18pts, ≥30% = 10pts
Like rate (max 20 points): ≥8% = 20pts, ≥5% = 15pts, ≥2% = 8pts
View volume (max 15 points): ≥500K = 15pts, ≥100K = 12pts, ≥10K = 8pts
Base score: 40 points
SEO Score Algorithm: Weighted scoring across 5 dimensions:

Title length (25%): 40-70 chars = 100pts
Description word count (25%): 200+ words = 100pts
Tag count (20%): 10-15 tags = 100pts
Engagement rate (20%): like/view ratio
Video duration (10%): 7-20 minutes = 100pts
Rule-Based Insights: The system generates human-readable insights based on thresholds — e.g., if retention < 30%, it warns about early drop-off; if top traffic source is YouTube Search with >40% share, it highlights strong SEO performance.

6.4 AI Generation Module (ai.py + ai_service.py)
Handles all AI content generation using Google Gemini.

Endpoints:

POST /api/ai/generate-title — Generates 5 viral title suggestions with CTR scores
POST /api/ai/generate-description — Generates SEO-optimized description (150-250 words)
POST /api/ai/generate-tags — Generates 15 optimized tags
POST /api/ai/generate-thumbnail — Generates thumbnail prompt + AI image
GET /api/ai/history — Paginated generation history with search/filter
DELETE /api/ai/history/{id} — Delete single generation
DELETE /api/ai/history — Bulk delete
POST /api/ai/history/{id}/favorite — Toggle favorite
Title Generation Prompt Engineering: The prompt instructs Gemini to return strict JSON with 5 title objects, each containing title, score (70-99), and reason. The response is parsed with regex to extract the JSON block, handling cases where Gemini adds extra text.

Thumbnail Generation (Two-Step):

First, Gemini Flash generates a detailed image prompt describing the thumbnail (background, text overlays, lighting, focal point)
Then, Gemini Nano Banana (gemini-2.5-flash-image) generates the actual image using response_modalities: ["IMAGE", "TEXT"]
The image is returned as a base64 data URI (data:image/png;base64,...)
Rate Limiting: Every AI endpoint checks the RateLimitService before processing. The service queries usage_metrics for today's request count. If it exceeds 50 (configurable), a 429 response is returned. After each successful generation, the count and token usage are incremented.

6.5 Trending Module (trending.py)
Provides viral topic discovery by niche.

Endpoint: GET /api/trending?niche=tech&sort=viral_score

Currently serves curated trending data for three niches (tech, gaming, finance) with viral scores, search volume (High/Medium/Low), competition level, and keyword arrays. Topics can be sorted by viral score, competition, or search volume. The architecture supports replacing the static data with a live AI-generated or scraped feed.

6.6 Profile Module (profile.py)
Endpoints:

GET /api/profile — Returns user info, connected channel data, and today's AI usage stats
PUT /api/profile — Updates full name and avatar URL
DELETE /api/profile — Cascading account deletion (removes all user data from all tables)
6.7 Settings Module (settings.py)
Endpoints:

GET /api/settings — Returns user preferences (defaults if not set)
PUT /api/settings — Upserts settings (email notifications, theme, language, etc.)
POST /api/settings/change-password — Verifies current password, validates new password length, updates hash
6.8 API Keys Module (api_keys.py)
Allows users to create programmatic API keys for external integrations.

Keys are generated as vt_ + 32-byte URL-safe random token
Only the prefix (vt_xxx...) is stored in the database; the full key is shown once
Key hash is stored using bcrypt for secure verification
Users can list and revoke keys
7. DATABASE DESIGN
7.1 Schema Overview
The database consists of 11 tables in Supabase PostgreSQL:

Table 1: users

id (UUID PK), email (UNIQUE), password_hash, full_name, avatar_url,
google_id, plan (free/pro/enterprise), created_at, updated_at
Table 2: user_oauth_tokens

id (UUID PK), user_id (FK → users), access_token, refresh_token,
scope, expires_at, created_at, updated_at
UNIQUE: user_id (one YouTube connection per user)
Table 3: youtube_channels

id (UUID PK), user_id (FK), channel_id, channel_name, channel_handle,
thumbnail_url, subscriber_count, video_count, total_views,
watch_time_minutes, avg_ctr, avg_view_duration, subscriber_growth_pct,
subscriber_growth_30d, view_growth_pct, connected_at, updated_at
UNIQUE: user_id
Table 4: videos

id (UUID PK), user_id (FK), youtube_video_id, title, thumbnail_url,
published_at, duration_seconds, view_count, like_count, comment_count,
seo_score, synced_at
UNIQUE: (user_id, youtube_video_id)
Table 5: video_analytics

id (UUID PK), user_id (FK), video_id, date, views, watch_time_minutes,
avg_view_duration, ctr, impressions, likes, comments, shares,
retention_rate, revenue_usd, created_at
UNIQUE: (user_id, video_id, date)
Table 6: ai_generations

id (UUID PK), user_id (FK), tool_type (title/description/tags/thumbnail),
prompt, output, tokens_used, model_name, favorite (BOOLEAN),
metadata (JSONB), created_at, updated_at
Table 7: thumbnails

id (UUID PK), user_id (FK), prompt, image_url, style, video_title, created_at
Table 8: usage_metrics

id (UUID PK), user_id (FK), date, request_count, tokens_used, created_at
UNIQUE: (user_id, date)
Table 9: user_settings

id (UUID PK), user_id (FK), email_notifications, weekly_digest,
generation_alerts, theme, language, updated_at
UNIQUE: user_id
Table 10: trending_topics

id (UUID PK), niche, title, viral_score, search_volume, competition,
keywords (TEXT[]), cached_at
Table 11: api_keys

id (UUID PK), user_id (FK), name, key_hash, key_prefix,
created_at, last_used_at
7.2 Indexes
idx_videos_user_id           ON videos(user_id)
idx_ai_generations_user_id   ON ai_generations(user_id)
idx_ai_generations_tool_type ON ai_generations(tool_type)
idx_usage_metrics_user_date  ON usage_metrics(user_id, date)
idx_video_analytics_video    ON video_analytics(video_id)
idx_trending_niche           ON trending_topics(niche)
7.3 Triggers
An updated_at trigger automatically updates the updated_at column on users, youtube_channels, and ai_generations tables whenever a row is modified.

7.4 Row Level Security (RLS)
All 11 tables have RLS enabled. Policies ensure users can only access their own data:

users: SELECT and UPDATE own row only (auth.uid()::text = id::text)
All other tables: ALL operations restricted to own user_id
trending_topics: Public read access (no user restriction)
The backend uses the service role key which bypasses RLS for server-side operations. RLS protects against direct Supabase client (anon key) access.

8. API REFERENCE
8.1 Authentication Endpoints
Method	Endpoint	Auth	Description
POST	/api/auth/register	None	Create account
POST	/api/auth/login	None	Login
POST	/api/auth/logout	Bearer	Logout
GET	/api/auth/me	Bearer	Current user
POST	/api/auth/refresh	None	Refresh token
GET	/api/auth/google	None	OAuth URL
GET	/api/auth/google/callback	None	OAuth callback
8.2 YouTube Endpoints
Method	Endpoint	Auth	Description
GET	/api/youtube/status	Bearer	Connection status
GET	/api/youtube/auth-url	Bearer	YouTube OAuth URL
GET	/api/youtube/channel	Bearer	Channel stats
GET	/api/youtube/videos	Bearer	Paginated videos
POST	/api/youtube/sync	Bearer	Force video sync
POST	/api/youtube/disconnect	Bearer	Unlink channel
8.3 AI Generation Endpoints
Method	Endpoint	Request Body	Description
POST	/api/ai/generate-title	{keywords, topic, tone, audience}	5 title suggestions
POST	/api/ai/generate-description	{title, keywords, tone}	SEO description
POST	/api/ai/generate-tags	{title, description, keywords}	15 tags
POST	/api/ai/generate-thumbnail	{title, style}	AI thumbnail image
GET	/api/ai/history	?page&limit&search&tool_type&sort	Generation history
DELETE	/api/ai/history/{id}	—	Delete generation
POST	/api/ai/history/{id}/favorite	—	Toggle favorite
8.4 Other Endpoints
Method	Endpoint	Description
GET	/api/videos/{id}/analytics	28-day video analytics
GET	/api/videos/{id}/seo-score	SEO score breakdown
GET	/api/trending	Trending topics by niche
GET/PUT/DELETE	/api/profile	Profile CRUD
GET/PUT	/api/settings	Settings CRUD
POST	/api/settings/change-password	Change password
GET/POST	/api/api-keys	List/create API keys
DELETE	/api/api-keys/{id}	Revoke API key
GET	/api/health	Health check
9. SECURITY IMPLEMENTATION
9.1 Password Security
The system uses a two-layer hashing strategy:

SHA-256 prehash: The plaintext password is first hashed with SHA-256, producing a 64-character hex string (64 bytes). This is always under bcrypt's 72-byte limit.
bcrypt: The SHA-256 digest is then hashed with bcrypt (12 rounds).
This is the same pattern used by Django's BCryptSHA256PasswordHasher and protects against bcrypt's silent truncation of passwords longer than 72 bytes.

9.2 JWT Authentication
Access Token: Short-lived (60 minutes), contains sub (user ID) and type: "access"
Refresh Token: Long-lived (30 days), contains sub and type: "refresh"
Algorithm: HS256 with a configurable secret key
Validation: Every protected endpoint uses the get_current_user FastAPI dependency, which decodes the JWT and fetches the user from Supabase to confirm they still exist
9.3 Google OAuth 2.0
The OAuth flow uses the state parameter to differentiate two flows:

Empty state → Google sign-in/register → redirects to auth-callback.html with tokens
youtube:<user_id> state → YouTube channel connect → redirects to oauth-callback.html
Scopes requested: openid, userinfo.email, userinfo.profile, youtube.readonly, yt-analytics.readonly (read-only, no posting permissions).

9.4 API Key Security
User-generated API keys use the same bcrypt hashing as passwords. Only the key prefix (vt_xxx...) is stored in plaintext for display. The full key is shown exactly once at creation time.

9.5 CORS Configuration
CORS is configured to allow only specific origins (localhost:8000, localhost:5050) plus any additional origins from the ALLOWED_ORIGINS environment variable. All methods and headers are allowed for these origins.

9.6 Rate Limiting
AI endpoints enforce a daily limit of 50 requests and 50,000 tokens per user. Limits are tracked in the usage_metrics table and reset at midnight (UTC). Exceeding the limit returns HTTP 429.

10. FRONTEND DESIGN
10.1 Design System
The frontend uses a custom CSS design system (base.css) with:

Color Palette: Dark background (#0f0d17), surface layers, primary purple (#947dff), accent teal (#4ddcc6)
Typography: Display font for headings, system font stack for body
Glassmorphism: Cards use backdrop-filter: blur() with semi-transparent backgrounds
Animations: Fade-in, blob float, bar grow, skeleton loading states
Responsive: CSS Grid with breakpoints at 900px and 600px
10.2 JavaScript Architecture
The frontend uses a modular vanilla JS architecture with no framework:

File	Responsibility
config.js	Central configuration (API base, paths, mode toggle)
utils.js	Formatters, DOM helpers, toast notifications
api.js	Fetch wrapper with auth, retry, and mock fallback
auth.js	Session management, route guards, OAuth handling
mockData.js	Complete offline dataset for development/demo
dashboard.js	Dashboard page logic
channel.js	Channel analytics page
analyzer.js	Video analyzer page
generator.js	AI content generator (3-step wizard)
thumbnail.js	AI thumbnail generator
trending.js	Trending topics page
profile.js	Profile management
settings.js	Settings page
charts.js	Chart.js helper wrappers
10.3 Mock Mode
The frontend has a built-in mock mode (CONFIG.MOCK_MODE = true) that intercepts all API calls and returns data from mockData.js. This activates automatically when the frontend is served on port 5050 (development server). This allows full UI development and demonstration without a running backend.

10.4 Route Guard
auth.js implements a client-side route guard that runs on every page load:

If the page is not in PUBLIC_PAGES and no token exists → redirect to 
auth.html
If the user is already logged in and visits 
auth.html
 → redirect to 
dashboard.html
10.5 Pages
Page	File	Description
Landing	index.html	Marketing page with hero, features, stats, testimonials
Auth	auth.html	Login/Register with Google OAuth and password strength meter
Dashboard	
dashboard.html
KPI cards, growth chart, recent videos, AI insights
Channel	
channel.html
Deep channel analytics
Analyzer	
analyzer.html
Per-video analytics with charts
Generator	
generator.html
3-step AI content generator
Thumbnail	
thumbnail.html
AI thumbnail generator with style presets
Trending	
trending.html
Viral topic discovery
Profile	
profile.html
Account management
Settings	
settings.html
Preferences and password change
11. AI INTEGRATION
11.1 Google Gemini Text Generation
The AIService class initializes the Gemini model at startup using the GEMINI_API_KEY. All text generation calls are async and use structured prompts with explicit JSON output format requirements.

Title Generation Prompt Strategy:

Instructs Gemini to act as a "YouTube SEO expert"
Specifies exact JSON schema for output
Includes rules: titles under 70 chars, scores 70-99, varied approaches
Uses regex to extract JSON from response (handles extra text Gemini may add)
Description Generation:

Instructs Gemini to write 150-250 words
Requires strong hook in first 2 lines (visible before "Show more")
Includes emoji bullet points, timestamps section, subscribe CTA
Returns plain text (no JSON parsing needed)
Tags Generation:

Generates exactly 15 tags as a JSON array
Mix of broad and specific tags, multi-word phrases
Each tag under 30 characters
11.2 Gemini Nano Banana Image Generation
The thumbnail generator uses a two-step process:

Gemini Flash generates a detailed image prompt (background, text, lighting, composition)
The image model (gemini-2.5-flash-image) generates the actual image
The image is extracted from response.parts by checking for inline_data with a MIME type. It is returned as a base64 data URI for direct use in <img> tags.

Style Presets:

tech: Dark background, neon purple/cyan glows, circuit patterns
gaming: Vibrant colors, gaming controller, action poses
vlog: Bright natural lighting, warm tones
tutorial: Clean white background, step indicators
finance: Dark professional, gold accents, growth charts
fitness: High contrast, energetic pose, bold typography