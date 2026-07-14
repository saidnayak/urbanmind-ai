-- UrbanMind AI — Supabase Database Schema
-- Apply this in: Supabase Dashboard → SQL Editor → New Query → Run

-- ============================================================
-- Extensions
-- ============================================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "postgis";

-- ============================================================
-- ENUMS
-- ============================================================
CREATE TYPE user_role AS ENUM ('citizen', 'authority', 'admin');
CREATE TYPE incident_category AS ENUM ('flood', 'fire', 'garbage', 'road_damage', 'water_leakage', 'streetlight', 'other');
CREATE TYPE incident_status AS ENUM ('pending', 'assigned', 'in_progress', 'resolved', 'rejected');
CREATE TYPE incident_severity AS ENUM ('critical', 'high', 'medium', 'low');
CREATE TYPE notification_type AS ENUM ('status_update', 'nearby_alert', 'system', 'assignment');

-- ============================================================
-- PROFILES (extends Supabase auth.users)
-- ============================================================
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  role user_role NOT NULL DEFAULT 'citizen',
  department TEXT,
  phone TEXT,
  bio TEXT,
  location_lat DOUBLE PRECISION,
  location_lng DOUBLE PRECISION,
  notification_preferences JSONB DEFAULT '{"email": true, "push": true, "nearby_alerts": true}'::jsonb,
  theme TEXT DEFAULT 'dark',
  language TEXT DEFAULT 'en',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Admins can view all profiles" ON public.profiles
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Admins can update all profiles" ON public.profiles
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Authority can view citizen profiles" ON public.profiles
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('authority', 'admin'))
  );

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    COALESCE((NEW.raw_user_meta_data->>'role')::user_role, 'citizen')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================
-- DEPARTMENTS
-- ============================================================
CREATE TABLE public.departments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  category_scope incident_category[] DEFAULT '{}',
  head_id UUID REFERENCES public.profiles(id),
  response_sla_hours INTEGER DEFAULT 24,
  contact_email TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Everyone can view departments" ON public.departments
  FOR SELECT USING (true);

CREATE POLICY "Admins can manage departments" ON public.departments
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- Seed default departments
INSERT INTO public.departments (name, category_scope, response_sla_hours, contact_email) VALUES
  ('Flood Control Authority', ARRAY['flood']::incident_category[], 4, 'flood@urbanmind.ai'),
  ('Fire & Emergency Services', ARRAY['fire']::incident_category[], 1, 'fire@urbanmind.ai'),
  ('Sanitation Department', ARRAY['garbage']::incident_category[], 12, 'sanitation@urbanmind.ai'),
  ('Roads & Infrastructure', ARRAY['road_damage']::incident_category[], 48, 'roads@urbanmind.ai'),
  ('Water Works Department', ARRAY['water_leakage']::incident_category[], 8, 'water@urbanmind.ai'),
  ('Street Lighting Division', ARRAY['streetlight']::incident_category[], 24, 'lighting@urbanmind.ai'),
  ('General Municipal Services', ARRAY['other']::incident_category[], 72, 'general@urbanmind.ai');

-- ============================================================
-- INCIDENTS
-- ============================================================
CREATE TABLE public.incidents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT,
  category incident_category NOT NULL DEFAULT 'other',
  status incident_status NOT NULL DEFAULT 'pending',
  severity incident_severity DEFAULT 'medium',
  severity_score INTEGER DEFAULT 50 CHECK (severity_score BETWEEN 0 AND 100),

  -- Location
  address TEXT,
  location GEOGRAPHY(POINT, 4326),
  location_lat DOUBLE PRECISION,
  location_lng DOUBLE PRECISION,

  -- Media
  images TEXT[] DEFAULT '{}',
  video_url TEXT,

  -- Relationships
  reporter_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  assigned_to UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  department_id UUID REFERENCES public.departments(id) ON DELETE SET NULL,

  -- AI Analysis
  ai_analysis JSONB DEFAULT NULL,
  ai_severity_explanation TEXT,
  ai_prediction JSONB DEFAULT NULL,
  ai_resource_plan JSONB DEFAULT NULL,

  -- Duplicate tracking
  duplicate_group_id UUID DEFAULT NULL,
  is_primary_in_group BOOLEAN DEFAULT TRUE,
  merged_count INTEGER DEFAULT 0,

  -- Timestamps
  resolved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.incidents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Citizens can view all incidents" ON public.incidents
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Citizens can create incidents" ON public.incidents
  FOR INSERT WITH CHECK (auth.uid() = reporter_id);

CREATE POLICY "Citizens can update their own incidents" ON public.incidents
  FOR UPDATE USING (auth.uid() = reporter_id AND status = 'pending');

CREATE POLICY "Authority and admin can update any incident" ON public.incidents
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('authority', 'admin'))
  );

CREATE POLICY "Admin can delete incidents" ON public.incidents
  FOR DELETE USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- Updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER incidents_updated_at
  BEFORE UPDATE ON public.incidents
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================================
-- INCIDENT ACTIVITY LOG
-- ============================================================
CREATE TABLE public.incident_activity (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  incident_id UUID NOT NULL REFERENCES public.incidents(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  notes TEXT,
  metadata JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.incident_activity ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view activity" ON public.incident_activity
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can add activity" ON public.incident_activity
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- ============================================================
-- NOTIFICATIONS
-- ============================================================
CREATE TABLE public.notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  body TEXT,
  type notification_type DEFAULT 'system',
  read BOOLEAN DEFAULT FALSE,
  incident_id UUID REFERENCES public.incidents(id) ON DELETE SET NULL,
  action_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own notifications" ON public.notifications
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own notifications" ON public.notifications
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Service role can insert notifications" ON public.notifications
  FOR INSERT WITH CHECK (true);

-- ============================================================
-- AUDIT LOGS
-- ============================================================
CREATE TABLE public.audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  resource TEXT NOT NULL,
  resource_id TEXT,
  metadata JSONB,
  ip_address TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view audit logs" ON public.audit_logs
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Service role can insert audit logs" ON public.audit_logs
  FOR INSERT WITH CHECK (true);

-- ============================================================
-- STORAGE BUCKETS (run separately if needed)
-- ============================================================
-- INSERT INTO storage.buckets (id, name, public) VALUES ('incident-media', 'incident-media', true);
-- INSERT INTO storage.buckets (id, name, public) VALUES ('avatars', 'avatars', true);

-- ============================================================
-- REALTIME
-- ============================================================
ALTER PUBLICATION supabase_realtime ADD TABLE public.incidents;
ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;
ALTER PUBLICATION supabase_realtime ADD TABLE public.incident_activity;
