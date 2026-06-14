# 🚀 Deploy SignCommute — Step by Step

## What you need (5 minutes total)

1. A **Vercel** account → [vercel.com/signup](https://vercel.com/signup) (free)
2. A **Supabase** account → [supabase.com](https://supabase.com) (free)

---

## Step 1 — Create Supabase Project (2 min)

1. Go to [supabase.com/dashboard](https://supabase.com/dashboard) → **New Project**
2. Name: `signcommute` | Region: **South Asia (Mumbai)** | Set a DB password
3. Wait ~1 min for project to spin up
4. Go to **Settings → API** and copy:
   - `Project URL` → your `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key → your `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role secret` key → your `SUPABASE_SERVICE_ROLE_KEY`

5. Go to **SQL Editor** → paste and run this file:
   ```
   supabase/migrations/0001_initial_schema.sql
   ```

---

## Step 2 — Create .env.local

In the `signcommute/` folder, create a file called `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://xyzxyz.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
NEXT_PUBLIC_APP_URL=https://signcommute.vercel.app
```

---

## Step 3 — Deploy to Vercel

### Option A — GitHub (Recommended, easiest)

```bash
# 1. Push to GitHub
git init
git add .
git commit -m "Initial SignCommute"
git remote add origin https://github.com/YOUR_USERNAME/signcommute.git
git push -u origin main

# 2. Go to vercel.com/new → Import your GitHub repo
# 3. Add the 4 environment variables from Step 2
# 4. Click Deploy ✓
```

### Option B — Vercel CLI (Direct)

```bash
# In the signcommute/ folder:
npm install -g vercel
vercel login          # Opens browser to authenticate
vercel --prod         # Deploys immediately, prompts for env vars
```

### Option C — One-command script (if .env.local is set)

```bash
bash deploy.sh
```

---

## Step 4 — After Deploy

1. **Update `NEXT_PUBLIC_APP_URL`** in Vercel dashboard to your actual URL
2. **Enable Google OAuth** (optional):
   - Supabase → Authentication → Providers → Google
   - Add your Google OAuth credentials
   - Add `https://YOUR-PROJECT.supabase.co/auth/v1/callback` to Google's allowed redirects

---

## Vercel Environment Variables (add these in dashboard)

| Key | Value |
|-----|-------|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://xxx.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `eyJ...` |
| `SUPABASE_SERVICE_ROLE_KEY` | `eyJ...` |
| `NEXT_PUBLIC_APP_URL` | `https://your-app.vercel.app` |

---

## Troubleshooting

| Problem | Fix |
|---------|-----|
| `Build failed` | Check env vars are set in Vercel dashboard |
| `Camera not working` | Make sure site is on HTTPS (Vercel always is) |
| `Auth not working` | Run the SQL migration in Supabase |
| `Google login fails` | Add callback URL to Google Console |
| `Signs not saving` | Check RLS policies ran in SQL migration |

