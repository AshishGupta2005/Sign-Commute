# SignCommute — Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        Browser (Client)                          │
│                                                                   │
│  ┌──────────┐    ┌──────────────────┐    ┌──────────────────┐   │
│  │  Webcam  │───▶│  MediaPipe Hands │───▶│ Gesture          │   │
│  │  Stream  │    │  (CDN WASM)      │    │ Classifier       │   │
│  └──────────┘    └──────────────────┘    │ (TF.js / Rules)  │   │
│                                           └────────┬─────────┘   │
│                                                    │             │
│                  ┌──────────────────┐    ┌────────▼─────────┐   │
│                  │  Web Speech API  │◀───│  Sign Prediction  │   │
│                  │  (TTS output)    │    │  + Smoothing      │   │
│                  └──────────────────┘    └────────┬─────────┘   │
│                                                    │             │
│                  ┌──────────────────┐    ┌────────▼─────────┐   │
│                  │  Zustand Store   │◀───│  Transcript Panel │   │
│                  │  (App State)     │    │  + SignDisplay    │   │
│                  └──────────────────┘    └──────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                              │ HTTPS API Calls
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Vercel (Edge/Serverless)                       │
│                                                                   │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐  │
│  │ Next.js 15   │  │ API Routes   │  │ Middleware            │  │
│  │ App Router   │  │ /api/        │  │ (Session refresh +   │  │
│  │ (SSR + SSG)  │  │  translate   │  │  Route protection)   │  │
│  └──────────────┘  │  analytics   │  └──────────────────────┘  │
│                     │  profile     │                              │
│                     └──────┬───────┘                             │
└────────────────────────────│────────────────────────────────────┘
                              │ Supabase SDK
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                         Supabase                                 │
│                                                                   │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐  │
│  │   Auth       │  │  PostgreSQL  │  │  Row Level Security  │  │
│  │  (Email +    │  │   Tables:    │  │  (per-user data      │  │
│  │   Google)    │  │  profiles    │  │   isolation)         │  │
│  └──────────────┘  │  sessions    │  └──────────────────────┘  │
│                     │  translations│                              │
│                     │  analytics   │                              │
│                     └──────────────┘                             │
└─────────────────────────────────────────────────────────────────┘
```

## Data Flow: Sign Recognition Pipeline

```
Webcam Frame (30fps)
       │
       ▼
MediaPipe Hands (WASM)
  • Detects up to 2 hands
  • Returns 21 landmarks per hand (x, y, z)
       │
       ▼
Feature Extraction (gesture-classifier.ts)
  • Normalise landmarks relative to wrist
  • Scale by hand size
  • Compute finger extension states [thumb, index, middle, ring, pinky]
  • Compute joint angles at PIP joints
       │
       ├── TF.js Neural Net (if model loaded)
       │     Input: [63] float32 (21 × xyz)
       │     Output: [38] softmax probabilities
       │
       └── Rule-Based Classifier (fallback)
             Pattern matching on finger states
       │
       ▼
Temporal Smoothing Buffer (15 frames)
  • Majority vote with confidence weighting
  • Requires ≥60% stability across buffer
       │
       ▼
Confirmed Sign (after N stable frames, default 10)
  • Added to transcript
  • Persisted to Supabase via /api/translate
  • Spoken via Web Speech API
```

## Key Design Decisions

| Decision | Rationale |
|---|---|
| All AI in browser | No backend GPU cost, zero inference latency, full privacy |
| MediaPipe via CDN | Avoids bundling heavy WASM; lazy loaded only when camera starts |
| Rule-based fallback | Works immediately without any model file, still covers common signs |
| Temporal smoothing | Eliminates jitter; user must hold a sign steady to confirm it |
| Zustand with localStorage | Settings survive page refreshes; ephemeral state (FPS, hands) not persisted |
| Next.js App Router | Collocated server components for auth checks; client components for camera |
| Supabase SSR client | Proper cookie handling for server components and middleware |

## Performance Budget

| Metric | Target | Notes |
|---|---|---|
| FPS | ≥ 30 | MediaPipe runs in RAF loop; canvas drawing is async |
| First sign detection | < 3s | MediaPipe scripts load from CDN |
| Bundle size (JS) | < 300KB gzip | TF.js lazy-loaded, MediaPipe from CDN |
| Lighthouse score | ≥ 90 | SSR for above-fold content; deferred camera init |

## Security Model

- All Supabase tables have RLS enabled — users can only access their own rows
- Service role key never exposed to client
- API routes validate auth server-side via `supabase.auth.getUser()`
- Middleware protects `/dashboard`, `/history`, `/profile` at edge
- COEP/COOP headers enable `SharedArrayBuffer` for WASM threading
- Camera permission is requested only when user explicitly clicks "Start Camera"
