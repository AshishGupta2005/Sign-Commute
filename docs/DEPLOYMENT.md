# SignCommute — Deployment Guide

## Prerequisites

- Node.js 18+
- A [Supabase](https://supabase.com) project
- A [Vercel](https://vercel.com) account
- (Optional) Google OAuth credentials

---

## Step 1 — Clone and install

```bash
git clone https://github.com/your-org/signcommute.git
cd signcommute
npm install
```

---

## Step 2 — Set up Supabase

### 2a. Create a project

1. Go to [supabase.com](https://supabase.com) → New Project
2. Choose a region close to your users (e.g. `ap-south-1` for India)
3. Note your **Project URL** and **anon key** from Settings → API

### 2b. Run the schema migration

In the Supabase Dashboard → SQL Editor, paste and run the contents of:

```
supabase/migrations/0001_initial_schema.sql
```

This creates all tables, RLS policies, triggers, indexes, and views.

### 2c. Enable Google OAuth (optional)

1. Supabase Dashboard → Authentication → Providers → Google
2. Add your Google OAuth Client ID and Secret
3. Add `https://your-project.supabase.co/auth/v1/callback` as an Authorized redirect URI in Google Cloud Console

---

## Step 3 — Configure environment variables

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Fill in your values:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
NEXT_PUBLIC_APP_URL=https://your-app.vercel.app
```

---

## Step 4 — Test locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

To verify the build passes:

```bash
npm run build
npm start
```

---

## Step 5 — Deploy to Vercel

### Option A — Vercel CLI (recommended)

```bash
npm i -g vercel
vercel login
vercel --prod
```

When prompted, add your environment variables. The included `vercel.json` handles all headers and routing automatically.

### Option B — GitHub integration

1. Push to GitHub
2. Go to [vercel.com/new](https://vercel.com/new) → Import your repo
3. Framework: **Next.js** (auto-detected)
4. Add environment variables in the Vercel dashboard
5. Deploy

---

## Step 6 — Post-deployment checklist

- [ ] Open your Vercel URL — landing page loads
- [ ] Sign up with email → confirmation email arrives (if enabled)
- [ ] Sign in → redirected to Dashboard
- [ ] Click "Start Camera" → browser asks for camera permission
- [ ] Show a hand → landmarks appear on canvas overlay
- [ ] Hold a sign (try an open palm for **HELLO**) → text appears in transcript
- [ ] Speech output works (unmute your device)
- [ ] History page shows saved translations
- [ ] Profile page lets you update name and language

---

## Environment Variables Reference

| Variable | Required | Description |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | ✅ | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | ✅ | Supabase anon (public) key |
| `SUPABASE_SERVICE_ROLE_KEY` | ✅ | Supabase service role key (server only) |
| `NEXT_PUBLIC_APP_URL` | ✅ | Your deployment URL (no trailing slash) |
| `NEXT_PUBLIC_ANALYTICS_ENABLED` | ❌ | `true` to enable event tracking |
| `NEXT_PUBLIC_ENABLE_HINDI` | ❌ | `true` to show Hindi output option |
| `NEXT_PUBLIC_ENABLE_BENGALI` | ❌ | `true` to show Bengali output option |

---

## Troubleshooting

### Camera shows "Cross-Origin-Opener-Policy" error
Ensure `vercel.json` headers are deployed. Run `vercel --prod` again.

### MediaPipe fails to load
MediaPipe loads from `cdn.jsdelivr.net`. If blocked, add it to your CSP or use a custom host.

### Signs not being recognised
- Ensure your hand is well-lit and fully visible
- Hold the sign steady for ~1 second (10 frames at 30fps)
- Reduce **Confidence Threshold** in Settings to `50%`
- Try with the right hand facing the camera

### TF.js model not loading
The custom model at `/public/models/isl_model/model.json` is optional. Without it, the rule-based classifier runs automatically. See `public/models/README.md` for training instructions.

### Supabase RLS blocking inserts
Verify you ran the full migration SQL. Check Supabase Dashboard → Authentication → Policies.

---

## Performance tips

- Deploy to `bom1` (Mumbai) or `sin1` (Singapore) region for lowest latency in India
- Enable [Vercel Speed Insights](https://vercel.com/docs/speed-insights) for real-user metrics
- The MediaPipe WASM binary (~8 MB) is cached by the browser after first load
