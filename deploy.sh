#!/bin/bash
# ============================================================
# SignCommute — One-command Vercel Deployment Script
# Usage: bash deploy.sh
# ============================================================

set -e

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}"
echo "  ███████╗██╗ ██████╗ ███╗   ██╗ ██████╗ ██████╗ ███╗   ███╗███╗   ███╗██╗   ██╗████████╗███████╗"
echo "  ██╔════╝██║██╔════╝ ████╗  ██║██╔════╝██╔═══██╗████╗ ████║████╗ ████║██║   ██║╚══██╔══╝██╔════╝"
echo "  ███████╗██║██║  ███╗██╔██╗ ██║██║     ██║   ██║██╔████╔██║██╔████╔██║██║   ██║   ██║   █████╗  "
echo "  ╚════██║██║██║   ██║██║╚██╗██║██║     ██║   ██║██║╚██╔╝██║██║╚██╔╝██║██║   ██║   ██║   ██╔══╝  "
echo "  ███████║██║╚██████╔╝██║ ╚████║╚██████╗╚██████╔╝██║ ╚═╝ ██║██║ ╚═╝ ██║╚██████╔╝   ██║   ███████╗"
echo "  ╚══════╝╚═╝ ╚═════╝ ╚═╝  ╚═══╝ ╚═════╝ ╚═════╝ ╚═╝     ╚═╝╚═╝     ╚═╝ ╚═════╝    ╚═╝   ╚══════╝"
echo -e "${NC}"
echo -e "${BLUE}  Deployment Script v1.0${NC}"
echo ""

# Check Node.js
echo -e "${YELLOW}[1/6] Checking prerequisites...${NC}"
node --version || { echo -e "${RED}Node.js not found. Install from https://nodejs.org${NC}"; exit 1; }
npm --version

# Install deps
echo -e "${YELLOW}[2/6] Installing dependencies...${NC}"
npm install

# Check for .env.local
echo -e "${YELLOW}[3/6] Checking environment variables...${NC}"
if [ ! -f ".env.local" ]; then
  echo -e "${RED}ERROR: .env.local not found!${NC}"
  echo ""
  echo "Create .env.local with your Supabase credentials:"
  echo ""
  echo "  NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co"
  echo "  NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key"
  echo "  SUPABASE_SERVICE_ROLE_KEY=your-service-role-key"
  echo "  NEXT_PUBLIC_APP_URL=https://your-app.vercel.app"
  echo ""
  echo "Get these from: https://supabase.com/dashboard/project/_/settings/api"
  exit 1
fi

# Validate required vars
source .env.local
if [ -z "$NEXT_PUBLIC_SUPABASE_URL" ] || [[ "$NEXT_PUBLIC_SUPABASE_URL" == *"your-project"* ]]; then
  echo -e "${RED}ERROR: NEXT_PUBLIC_SUPABASE_URL is not set in .env.local${NC}"; exit 1
fi
if [ -z "$NEXT_PUBLIC_SUPABASE_ANON_KEY" ] || [[ "$NEXT_PUBLIC_SUPABASE_ANON_KEY" == *"your-anon"* ]]; then
  echo -e "${RED}ERROR: NEXT_PUBLIC_SUPABASE_ANON_KEY is not set in .env.local${NC}"; exit 1
fi
echo -e "${GREEN}✓ Environment variables look good${NC}"

# Build
echo -e "${YELLOW}[4/6] Building production bundle...${NC}"
npm run build
echo -e "${GREEN}✓ Build successful${NC}"

# Vercel login check
echo -e "${YELLOW}[5/6] Checking Vercel authentication...${NC}"
if ! vercel whoami &>/dev/null; then
  echo "Not logged in to Vercel. Running login..."
  vercel login
fi
echo -e "${GREEN}✓ Logged in as: $(vercel whoami)${NC}"

# Deploy
echo -e "${YELLOW}[6/6] Deploying to Vercel...${NC}"
echo ""
echo "Uploading environment variables and deploying..."
echo ""

vercel --prod \
  --env NEXT_PUBLIC_SUPABASE_URL="$NEXT_PUBLIC_SUPABASE_URL" \
  --env NEXT_PUBLIC_SUPABASE_ANON_KEY="$NEXT_PUBLIC_SUPABASE_ANON_KEY" \
  --env SUPABASE_SERVICE_ROLE_KEY="$SUPABASE_SERVICE_ROLE_KEY" \
  --env NEXT_PUBLIC_APP_URL="$NEXT_PUBLIC_APP_URL" \
  --yes

echo ""
echo -e "${GREEN}╔══════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║  🎉 SignCommute deployed successfully!   ║${NC}"
echo -e "${GREEN}╚══════════════════════════════════════════╝${NC}"
echo ""
echo "Next steps:"
echo "  1. Open your Vercel URL above"
echo "  2. Run the Supabase migration SQL (supabase/migrations/0001_initial_schema.sql)"
echo "  3. Enable Google OAuth in Supabase Dashboard → Auth → Providers"
echo ""
