-- ============================================================================
-- SignCommute — Supabase Database Schema
-- Migration: 0001_initial_schema.sql
-- ============================================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ────────────────────────────────────────────────────────────────────────────
-- ENUM TYPES
-- ────────────────────────────────────────────────────────────────────────────

CREATE TYPE supported_language AS ENUM ('en', 'hi', 'bn');

-- ────────────────────────────────────────────────────────────────────────────
-- PROFILES TABLE
-- Extends Supabase auth.users with app-specific fields.
-- ────────────────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.profiles (
  id                 UUID          PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email              TEXT          NOT NULL,
  full_name          TEXT,
  avatar_url         TEXT,
  preferred_language supported_language NOT NULL DEFAULT 'en',
  created_at         TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  updated_at         TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Auto-create profile on new auth user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name'),
    NEW.raw_user_meta_data->>'avatar_url'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ────────────────────────────────────────────────────────────────────────────
-- SESSIONS TABLE
-- Each time a user opens the dashboard, a session is created.
-- ────────────────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.sessions (
  id           UUID               PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id      UUID               NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  language     supported_language NOT NULL DEFAULT 'en',
  started_at   TIMESTAMPTZ        NOT NULL DEFAULT NOW(),
  ended_at     TIMESTAMPTZ,
  total_signs  INTEGER            NOT NULL DEFAULT 0,
  accuracy_avg NUMERIC(5, 2)      NOT NULL DEFAULT 0.0,

  CONSTRAINT accuracy_range CHECK (accuracy_avg >= 0 AND accuracy_avg <= 100)
);

CREATE INDEX IF NOT EXISTS sessions_user_id_idx     ON public.sessions(user_id);
CREATE INDEX IF NOT EXISTS sessions_started_at_idx  ON public.sessions(started_at DESC);

-- ────────────────────────────────────────────────────────────────────────────
-- TRANSLATIONS TABLE
-- Each confirmed sign prediction saved by the user.
-- ────────────────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.translations (
  id          UUID               PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID               NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  session_id  UUID               REFERENCES public.sessions(id) ON DELETE SET NULL,
  sign        TEXT               NOT NULL,
  text        TEXT               NOT NULL,
  language    supported_language NOT NULL DEFAULT 'en',
  confidence  NUMERIC(4, 3)      NOT NULL DEFAULT 0.0,
  created_at  TIMESTAMPTZ        NOT NULL DEFAULT NOW(),

  CONSTRAINT confidence_range CHECK (confidence >= 0 AND confidence <= 1),
  CONSTRAINT sign_not_empty   CHECK (char_length(trim(sign)) > 0),
  CONSTRAINT text_not_empty   CHECK (char_length(trim(text)) > 0)
);

CREATE INDEX IF NOT EXISTS translations_user_id_idx    ON public.translations(user_id);
CREATE INDEX IF NOT EXISTS translations_created_at_idx ON public.translations(created_at DESC);
CREATE INDEX IF NOT EXISTS translations_language_idx   ON public.translations(language);
CREATE INDEX IF NOT EXISTS translations_session_idx    ON public.translations(session_id);

-- ────────────────────────────────────────────────────────────────────────────
-- ANALYTICS TABLE
-- Lightweight event tracking — all processing done client-side.
-- ────────────────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.analytics (
  id         UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id    UUID        NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  event      TEXT        NOT NULL,
  metadata   JSONB       NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS analytics_user_id_idx    ON public.analytics(user_id);
CREATE INDEX IF NOT EXISTS analytics_event_idx      ON public.analytics(event);
CREATE INDEX IF NOT EXISTS analytics_created_at_idx ON public.analytics(created_at DESC);

-- ────────────────────────────────────────────────────────────────────────────
-- ROW LEVEL SECURITY (RLS)
-- All tables: users can only read/write their own rows.
-- ────────────────────────────────────────────────────────────────────────────

ALTER TABLE public.profiles     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sessions     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.translations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics    ENABLE ROW LEVEL SECURITY;

-- profiles
CREATE POLICY "profiles: own row select"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "profiles: own row update"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "profiles: insert on signup"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- sessions
CREATE POLICY "sessions: own rows select"
  ON public.sessions FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "sessions: own rows insert"
  ON public.sessions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "sessions: own rows update"
  ON public.sessions FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "sessions: own rows delete"
  ON public.sessions FOR DELETE
  USING (auth.uid() = user_id);

-- translations
CREATE POLICY "translations: own rows select"
  ON public.translations FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "translations: own rows insert"
  ON public.translations FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "translations: own rows delete"
  ON public.translations FOR DELETE
  USING (auth.uid() = user_id);

-- analytics
CREATE POLICY "analytics: own rows select"
  ON public.analytics FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "analytics: own rows insert"
  ON public.analytics FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- ────────────────────────────────────────────────────────────────────────────
-- VIEWS
-- ────────────────────────────────────────────────────────────────────────────

-- Per-user summary stats view
CREATE OR REPLACE VIEW public.user_stats AS
SELECT
  p.id                                          AS user_id,
  p.email,
  p.full_name,
  p.preferred_language,
  COUNT(t.id)                                   AS total_translations,
  ROUND(AVG(t.confidence) * 100, 1)             AS avg_confidence_pct,
  COUNT(DISTINCT t.session_id)                  AS total_sessions,
  MAX(t.created_at)                             AS last_translation_at,
  json_object_agg(
    COALESCE(t.language::text, 'unknown'),
    COUNT(t.id)
  ) FILTER (WHERE t.language IS NOT NULL)       AS translations_by_language
FROM public.profiles p
LEFT JOIN public.translations t ON t.user_id = p.id
WHERE p.id = auth.uid()
GROUP BY p.id, p.email, p.full_name, p.preferred_language;

GRANT SELECT ON public.user_stats TO authenticated;

-- ────────────────────────────────────────────────────────────────────────────
-- REALTIME (optional — enable for live transcript sync across tabs)
-- ────────────────────────────────────────────────────────────────────────────

ALTER PUBLICATION supabase_realtime ADD TABLE public.translations;
