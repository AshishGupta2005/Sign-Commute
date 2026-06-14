# SignCommute

**Real-time Indian Sign Language (ISL) → Text & Speech, powered by AI, running entirely in your browser.**

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/your-org/signcommute)

---

## What it does

SignCommute uses your webcam to detect Indian Sign Language hand gestures and instantly translates them into text and speech — with zero server-side AI, zero plugins, and zero latency.

| Feature | Detail |
|---|---|
| 🤟 **Sign Recognition** | 38 ISL signs (A–Z alphabet + common phrases) |
| 🧠 **AI Engine** | MediaPipe Hands (landmark detection) + TF.js classifier |
| 🔊 **Text-to-Speech** | Web Speech API in English, Hindi, and Bengali |
| 📜 **Transcript** | Auto-saved chat history per session |
| 👤 **Auth** | Email + Google OAuth via Supabase |
| 🗄️ **Database** | Supabase (PostgreSQL) with full RLS |
| 🌗 **Themes** | Dark / Light / System |
| ♿ **Accessibility** | WCAG 2.1 AA, keyboard nav, screen reader labels |
| 📱 **Responsive** | Mobile-first, works on phones and desktops |
| 🚀 **Deployment** | Vercel — zero config |

---

## Tech Stack

```
Next.js 15 (App Router)   TypeScript     Tailwind CSS
MediaPipe Hands (WASM)    TensorFlow.js  Supabase
Web Speech API            Zustand        Framer Motion
Vercel                    react-hot-toast next-themes
```

---

## Quick Start

```bash
# 1. Clone
git clone https://github.com/your-org/signcommute.git
cd signcommute

# 2. Install
npm install

# 3. Configure
cp .env.example .env.local
# → Fill in your Supabase URL and keys

# 4. Run the DB migration
# → Paste supabase/migrations/0001_initial_schema.sql into Supabase SQL Editor

# 5. Start
npm run dev
```

See [`docs/DEPLOYMENT.md`](./docs/DEPLOYMENT.md) for the full Vercel deployment guide.

---

## Project Structure

```
signcommute/
├── app/
│   ├── page.tsx                  ← Landing page
│   ├── layout.tsx                ← Root layout (fonts, providers, toast)
│   ├── globals.css               ← Tailwind base + design tokens
│   ├── not-found.tsx             ← 404 page
│   ├── global-error.tsx          ← Error boundary
│   ├── dashboard/
│   │   ├── page.tsx              ← Protected server component
│   │   └── DashboardClient.tsx   ← Camera + translation UI
│   ├── history/
│   │   ├── page.tsx              ← Fetches translations server-side
│   │   └── HistoryClient.tsx     ← Filterable history list
│   ├── profile/
│   │   ├── page.tsx              ← Fetches profile server-side
│   │   └── ProfileClient.tsx     ← Edit name, language, delete account
│   ├── auth/
│   │   ├── login/                ← Email + Google sign-in
│   │   ├── signup/               ← Registration with email confirm
│   │   └── callback/route.ts     ← OAuth code exchange
│   └── api/
│       ├── translate/route.ts    ← Save / fetch translations
│       ├── analytics/route.ts    ← Event tracking + stats
│       └── profile/route.ts      ← Profile read / update
│
├── components/
│   ├── camera/CameraFeed.tsx     ← Webcam + canvas landmark overlay
│   ├── layout/Navbar.tsx         ← Top navigation
│   ├── translation/
│   │   └── TranscriptPanel.tsx   ← Live chat-style transcript
│   └── ui/
│       ├── SignDisplay.tsx        ← Current recognised sign card
│       ├── ConfidenceMeter.tsx    ← Animated confidence bar
│       └── SettingsPanel.tsx      ← Language, TTS, threshold sliders
│
├── hooks/
│   ├── useCamera.ts              ← WebRTC stream lifecycle
│   ├── useMediaPipe.ts           ← MediaPipe init, RAF loop, drawing
│   ├── useTranslations.ts        ← Supabase CRUD for translations
│   ├── useAnalytics.ts           ← Fire-and-forget event tracking
│   └── usePersistTranslation.ts  ← Auto-save confirmed signs
│
├── lib/
│   ├── gesture-classifier.ts     ← Feature extraction + rule-based + TF.js
│   ├── isl-signs.ts              ← ISL dictionary with EN/HI/BN translations
│   ├── speech.ts                 ← Web Speech API wrapper
│   ├── store.ts                  ← Zustand global state
│   └── supabase/
│       ├── client.ts             ← Browser Supabase client
│       ├── server.ts             ← Server Supabase client (cookies)
│       └── middleware.ts         ← Session refresh + route guard
│
├── supabase/
│   ├── config.toml               ← Local dev config
│   └── migrations/
│       └── 0001_initial_schema.sql ← All tables, RLS, triggers
│
├── types/index.ts                ← All TypeScript types + DB schema
├── utils/index.ts                ← cn(), formatters, device helpers
├── middleware.ts                 ← Edge middleware (auth guard)
├── docs/
│   ├── ARCHITECTURE.md           ← System diagram + design decisions
│   └── DEPLOYMENT.md             ← Step-by-step Vercel deploy guide
├── public/
│   ├── icons/logo.svg
│   └── models/README.md          ← How to drop in a custom TF.js model
├── vercel.json                   ← Headers (COEP/COOP), regions, caching
├── next.config.ts                ← Webpack WASM config
├── tailwind.config.ts            ← Custom design system
└── .env.example                  ← Environment variables template
```

---

## How Recognition Works

1. **Webcam** streams at 30fps into a `<video>` element
2. **MediaPipe Hands** (loaded from CDN as WASM) runs on each frame via `requestAnimationFrame`, returning 21 3D landmarks per hand
3. **Feature extractor** normalises landmarks to be translation- and scale-invariant, then computes finger extension states and joint angles
4. **Classifier** (rule-based or TF.js if model present) maps features → sign label + confidence
5. **Temporal smoother** holds a 15-frame buffer and requires ≥ 60% majority + configured confidence threshold before confirming a sign
6. **Confirmed sign** triggers: transcript entry, Supabase save, and Web Speech TTS

---

## Adding a Custom TF.js Model

Drop your trained model into `public/models/isl_model/`. The app will automatically use it over the rule-based classifier. See [`public/models/README.md`](./public/models/README.md) for the expected input/output shape and label order.

---

## Accessibility

- All interactive elements have `aria-label`, `role`, and `aria-pressed` attributes
- Camera controls are keyboard-navigable
- Live transcript uses `aria-live="polite"` and `role="log"`
- Confidence meter uses `role="meter"` with `aria-valuenow`
- High-contrast mode toggle in Settings
- Respects `prefers-reduced-motion` (animations disabled via Tailwind)

---

## License

MIT © SignCommute
