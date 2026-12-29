-- =========================================================
-- LOCKER EARTH - SUPABASE POSTGRESQL SCHEMA & RLS POLICIES
-- =========================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Profiles Table
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  avatar_url TEXT,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Lockers Table (Finite 10,000 Lockers)
CREATE TABLE IF NOT EXISTS public.lockers (
  id INT PRIMARY KEY CHECK (id >= 1 AND id <= 10000),
  number INT NOT NULL UNIQUE CHECK (number >= 1 AND number <= 10000),
  district_id INT NOT NULL CHECK (district_id >= 1 AND district_id <= 10),
  status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'reserved', 'claimed', 'suspended')),
  owner_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  owner_name TEXT,
  owner_avatar TEXT,
  claimed_at TIMESTAMPTZ,
  color TEXT NOT NULL DEFAULT 'electric-blue',
  finish TEXT NOT NULL DEFAULT 'metallic',
  title TEXT,
  message TEXT,
  bio TEXT,
  external_link TEXT,
  icon TEXT DEFAULT 'box',
  views_count INT NOT NULL DEFAULT 0,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for lightning queries
CREATE INDEX IF NOT EXISTS idx_lockers_district ON public.lockers(district_id);
CREATE INDEX IF NOT EXISTS idx_lockers_status ON public.lockers(status);
CREATE INDEX IF NOT EXISTS idx_lockers_owner ON public.lockers(owner_id);

-- 3. Reservations Table (Temporary hold during checkout)
CREATE TABLE IF NOT EXISTS public.reservations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  locker_id INT NOT NULL REFERENCES public.lockers(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'expired')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_reservations_locker_user ON public.reservations(locker_id, user_id, status);

-- 4. Payments Table (Idempotent records)
CREATE TABLE IF NOT EXISTS public.payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  locker_id INT NOT NULL REFERENCES public.lockers(id),
  user_id UUID NOT NULL REFERENCES public.profiles(id),
  amount_cents INT NOT NULL DEFAULT 50,
  currency TEXT NOT NULL DEFAULT 'usd',
  provider TEXT NOT NULL DEFAULT 'stripe',
  provider_session_id TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'succeeded', 'failed', 'refunded')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_payments_session ON public.payments(provider_session_id);

-- 5. Payment Webhook Events (Deduplication)
CREATE TABLE IF NOT EXISTS public.payment_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_type TEXT NOT NULL,
  provider_event_id TEXT NOT NULL UNIQUE,
  payload JSONB NOT NULL,
  processed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Memories Table (Public & Protected Private Memories)
CREATE TABLE IF NOT EXISTS public.memories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  locker_id INT NOT NULL REFERENCES public.lockers(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  image_url TEXT,
  is_private BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_memories_locker ON public.memories(locker_id);

-- 7. Content Reports Table
CREATE TABLE IF NOT EXISTS public.content_reports (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  locker_id INT NOT NULL REFERENCES public.lockers(id),
  reporter_id UUID REFERENCES public.profiles(id),
  reason TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'reviewed', 'dismissed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Admin Audit Logs
CREATE TABLE IF NOT EXISTS public.admin_audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  admin_user_id UUID REFERENCES public.profiles(id),
  action TEXT NOT NULL,
  target_type TEXT NOT NULL,
  target_id TEXT NOT NULL,
  details JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =========================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =========================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lockers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reservations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.memories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.content_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_audit_logs ENABLE ROW LEVEL SECURITY;

-- Profiles: Anyone can view public profile names, users can update their own
CREATE POLICY "Public profiles are viewable by everyone" ON public.profiles
  FOR SELECT USING (true);

CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

-- Lockers: Viewable by all; updates only by authenticated owner
CREATE POLICY "Lockers are viewable by everyone" ON public.lockers
  FOR SELECT USING (true);

CREATE POLICY "Owners can update their locker" ON public.lockers
  FOR UPDATE USING (auth.uid() = owner_id);

-- Memories: Public memories viewable by all; Private ONLY viewable by owner
CREATE POLICY "Public memories viewable by everyone" ON public.memories
  FOR SELECT USING (
    NOT is_private OR 
    auth.uid() = (SELECT owner_id FROM public.lockers WHERE lockers.id = memories.locker_id)
  );

CREATE POLICY "Owners can insert memories" ON public.memories
  FOR INSERT WITH CHECK (
    auth.uid() = (SELECT owner_id FROM public.lockers WHERE lockers.id = memories.locker_id)
  );

CREATE POLICY "Owners can update memories" ON public.memories
  FOR UPDATE USING (
    auth.uid() = (SELECT owner_id FROM public.lockers WHERE lockers.id = memories.locker_id)
  );

CREATE POLICY "Owners can delete memories" ON public.memories
  FOR DELETE USING (
    auth.uid() = (SELECT owner_id FROM public.lockers WHERE lockers.id = memories.locker_id)
  );

-- =========================================================
-- SEED SCRIPT: POPULATE EXACTLY 10,000 LOCKERS
-- =========================================================
CREATE OR REPLACE FUNCTION seed_10000_lockers()
RETURNS VOID AS $$
BEGIN
  INSERT INTO public.lockers (id, number, district_id, status, color, finish)
  SELECT 
    i AS id,
    i AS number,
    ((i - 1) / 1000 + 1) AS district_id,
    'available' AS status,
    CASE (i % 8)
      WHEN 0 THEN 'electric-blue'
      WHEN 1 THEN 'neon-purple'
      WHEN 2 THEN 'emerald-green'
      WHEN 3 THEN 'sunset-orange'
      WHEN 4 THEN 'rose-pink'
      WHEN 5 THEN 'gold'
      WHEN 6 THEN 'cyan'
      ELSE 'crimson-red'
    END AS color,
    'metallic' AS finish
  FROM generate_series(1, 10000) AS i
  ON CONFLICT (id) DO NOTHING;
END;
$$ LANGUAGE plpgsql;

-- Execute seed
SELECT seed_10000_lockers();
