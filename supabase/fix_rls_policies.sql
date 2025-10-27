-- Fix RLS policies for development
-- This allows the app to read user data without authentication

-- Enable RLS on users table (if not already enabled)
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Allow public read access to users" ON public.users;
DROP POLICY IF EXISTS "Allow public insert to users" ON public.users;
DROP POLICY IF EXISTS "Allow public update own user" ON public.users;

-- Create policy to allow public read access (for dev-login)
CREATE POLICY "Allow public read access to users"
ON public.users
FOR SELECT
TO public
USING (true);

-- Create policy to allow public insert (for signup)
CREATE POLICY "Allow public insert to users"
ON public.users
FOR INSERT
TO public
WITH CHECK (true);

-- Create policy to allow users to update their own data
CREATE POLICY "Allow public update own user"
ON public.users
FOR UPDATE
TO public
USING (true)
WITH CHECK (true);

-- Enable RLS on driver_profiles
ALTER TABLE public.driver_profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read driver_profiles" ON public.driver_profiles;
DROP POLICY IF EXISTS "Allow public insert driver_profiles" ON public.driver_profiles;
DROP POLICY IF EXISTS "Allow public update driver_profiles" ON public.driver_profiles;

CREATE POLICY "Allow public read driver_profiles"
ON public.driver_profiles
FOR SELECT
TO public
USING (true);

CREATE POLICY "Allow public insert driver_profiles"
ON public.driver_profiles
FOR INSERT
TO public
WITH CHECK (true);

CREATE POLICY "Allow public update driver_profiles"
ON public.driver_profiles
FOR UPDATE
TO public
USING (true)
WITH CHECK (true);

-- Enable RLS on other tables
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tracks ENABLE ROW LEVEL SECURITY;

-- Allow public read on events and tracks
DROP POLICY IF EXISTS "Allow public read events" ON public.events;
CREATE POLICY "Allow public read events"
ON public.events FOR SELECT TO public USING (true);

DROP POLICY IF EXISTS "Allow public read tracks" ON public.tracks;
CREATE POLICY "Allow public read tracks"
ON public.tracks FOR SELECT TO public USING (true);

DROP POLICY IF EXISTS "Allow public read teams" ON public.teams;
CREATE POLICY "Allow public read teams"
ON public.teams FOR SELECT TO public USING (true);

-- Allow public access to registrations
DROP POLICY IF EXISTS "Allow public read registrations" ON public.registrations;
CREATE POLICY "Allow public read registrations"
ON public.registrations FOR SELECT TO public USING (true);

DROP POLICY IF EXISTS "Allow public insert registrations" ON public.registrations;
CREATE POLICY "Allow public insert registrations"
ON public.registrations FOR INSERT TO public WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public update registrations" ON public.registrations;
CREATE POLICY "Allow public update registrations"
ON public.registrations FOR UPDATE TO public USING (true) WITH CHECK (true);

-- Verify policies were created
SELECT 'RLS policies created successfully!' as status;
SELECT tablename, policyname
FROM pg_policies
WHERE schemaname = 'public'
ORDER BY tablename, policyname;
