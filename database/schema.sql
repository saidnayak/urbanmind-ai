-- UrbanMind AI Database Schema
-- Production-grade PostgreSQL database schema for Supabase

-- Enable required extensions
create extension if not exists "uuid-ossp";

-- 1. PROFILES TABLE (linked to auth.users)
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  updated_at timestamp with time zone default timezone('utc'::text, now()),
  full_name text,
  avatar_url text,
  role text default 'user' check (role in ('admin', 'analyst', 'user')),
  organization text
);

-- Enable RLS on Profiles
alter table public.profiles enable row level security;

-- Policies for Profiles
create policy "Public profiles are viewable by everyone." on public.profiles
  for select using (true);

create policy "Users can update their own profile." on public.profiles
  for update using (auth.uid() = id);

-- 2. PROJECTS TABLE
create table public.projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references public.profiles(id) on delete cascade not null,
  name text not null,
  description text,
  location_name text not null,
  latitude double precision not null,
  longitude double precision not null,
  zoom_level double precision default 12.0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS on Projects
alter table public.projects enable row level security;

-- Policies for Projects
create policy "Users can view their own projects." on public.projects
  for select using (auth.uid() = owner_id);

create policy "Users can insert their own projects." on public.projects
  for insert with check (auth.uid() = owner_id);

create policy "Users can update their own projects." on public.projects
  for update using (auth.uid() = owner_id);

create policy "Users can delete their own projects." on public.projects
  for delete using (auth.uid() = owner_id);

-- 3. MAP LAYERS TABLE (associated with Projects)
create table public.map_layers (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references public.projects(id) on delete cascade not null,
  name text not null,
  layer_type text not null check (layer_type in ('geojson', 'raster', 'vector', 'heatmap')),
  is_visible boolean default true,
  opacity numeric default 0.8 check (opacity >= 0.0 and opacity <= 1.0),
  color_hex text default '#4F46E5',
  geo_data jsonb default '{}'::jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS on Map Layers
alter table public.map_layers enable row level security;

-- Policies for Map Layers
create policy "Users can view layers belonging to their projects." on public.map_layers
  for select using (
    exists (
      select 1 from public.projects
      where projects.id = map_layers.project_id and projects.owner_id = auth.uid()
    )
  );

create policy "Users can modify layers belonging to their projects." on public.map_layers
  for all using (
    exists (
      select 1 from public.projects
      where projects.id = map_layers.project_id and projects.owner_id = auth.uid()
    )
  );

-- 4. URBAN METRICS TABLE (walkability, green space, noise, transit)
create table public.urban_metrics (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references public.projects(id) on delete cascade not null,
  metric_type text not null check (metric_type in ('walkability', 'green_space', 'transit_accessibility', 'noise_level', 'air_quality')),
  score numeric not null check (score >= 0.0 and score <= 100.0),
  analysis_bounds jsonb default '{}'::jsonb,
  recommendations text[] default '{}'::text[],
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS on Urban Metrics
alter table public.urban_metrics enable row level security;

-- Policies for Urban Metrics
create policy "Users can view metrics belonging to their projects." on public.urban_metrics
  for select using (
    exists (
      select 1 from public.projects
      where projects.id = urban_metrics.project_id and projects.owner_id = auth.uid()
    )
  );

create policy "Users can modify metrics belonging to their projects." on public.urban_metrics
  for all using (
    exists (
      select 1 from public.projects
      where projects.id = urban_metrics.project_id and projects.owner_id = auth.uid()
    )
  );

-- 5. PROFILE TRIGGER ON USER SIGNUP
-- Automatically creates a profile when a new user signs up
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, avatar_url, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', 'UrbanMind User'),
    coalesce(new.raw_user_meta_data->>'avatar_url', ''),
    'user'
  );
  return new;
end;
$$ language plpgsql security definer;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
