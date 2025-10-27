-- Create Test Users for Pitbox
-- Run this in Supabase SQL Editor to create dummy accounts for testing

-- Note: These users are created in the public.users table
-- For actual Supabase Auth integration, you'll need to create them through the Auth interface
-- This script creates the profile data that would normally be created during signup

-- 1. DRIVER PERSONA - "Max Verstappen"
INSERT INTO public.users (id, name, email, phone, roles, linked_driver_ids, team_ids)
VALUES (
  '11111111-1111-1111-1111-111111111111'::uuid,
  'Max Verstappen',
  'max@example.com',
  '+971 50 123 4567',
  ARRAY['driver']::user_role[],
  ARRAY['22222222-2222-2222-2222-222222222222'::uuid],
  ARRAY[]::uuid[]
)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  email = EXCLUDED.email,
  phone = EXCLUDED.phone,
  roles = EXCLUDED.roles,
  linked_driver_ids = EXCLUDED.linked_driver_ids;

-- 2. PARENT PERSONA - "Sarah Johnson"
INSERT INTO public.users (id, name, email, phone, roles, linked_driver_ids, team_ids)
VALUES (
  '33333333-3333-3333-3333-333333333333'::uuid,
  'Sarah Johnson',
  'sarah@example.com',
  '+971 50 234 5678',
  ARRAY['parent']::user_role[],
  ARRAY['44444444-4444-4444-4444-444444444444'::uuid, '55555555-5555-5555-5555-555555555555'::uuid],
  ARRAY[]::uuid[]
)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  email = EXCLUDED.email,
  phone = EXCLUDED.phone,
  roles = EXCLUDED.roles,
  linked_driver_ids = EXCLUDED.linked_driver_ids;

-- 3. TEAM OWNER PERSONA - "Ahmed Al Maktoum"
INSERT INTO public.users (id, name, email, phone, roles, linked_driver_ids, team_ids)
VALUES (
  '66666666-6666-6666-6666-666666666666'::uuid,
  'Ahmed Al Maktoum',
  'ahmed@example.com',
  '+971 50 345 6789',
  ARRAY['team_owner']::user_role[],
  ARRAY[]::uuid[],
  ARRAY['77777777-7777-7777-7777-777777777777'::uuid]
)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  email = EXCLUDED.email,
  phone = EXCLUDED.phone,
  roles = EXCLUDED.roles,
  team_ids = EXCLUDED.team_ids;

-- 4. MULTI-ROLE PERSONA - "Lisa Hamilton" (Parent + Team Owner)
INSERT INTO public.users (id, name, email, phone, roles, linked_driver_ids, team_ids)
VALUES (
  '88888888-8888-8888-8888-888888888888'::uuid,
  'Lisa Hamilton',
  'lisa@example.com',
  '+971 50 456 7890',
  ARRAY['parent', 'team_owner']::user_role[],
  ARRAY['99999999-9999-9999-9999-999999999999'::uuid],
  ARRAY['77777777-7777-7777-7777-777777777777'::uuid]
)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  email = EXCLUDED.email,
  phone = EXCLUDED.phone,
  roles = EXCLUDED.roles,
  linked_driver_ids = EXCLUDED.linked_driver_ids,
  team_ids = EXCLUDED.team_ids;

-- Create Team
INSERT INTO public.teams (team_id, name, logo_url, owner_user_id)
VALUES (
  '77777777-7777-7777-7777-777777777777'::uuid,
  'Dubai Racing Academy',
  NULL,
  '66666666-6666-6666-6666-666666666666'::uuid
)
ON CONFLICT (team_id) DO UPDATE SET
  name = EXCLUDED.name;

-- Create Driver Profiles

-- Driver 1: Max Verstappen (self-managed driver)
INSERT INTO public.driver_profiles (driver_id, user_id, name, class, racing_number, chassis_id, engine_id, team_id)
VALUES (
  '22222222-2222-2222-2222-222222222222'::uuid,
  '11111111-1111-1111-1111-111111111111'::uuid,
  'Max Verstappen',
  'X30 Senior',
  33,
  'CRG-2024-001',
  'IAME-X30-2024',
  '77777777-7777-7777-7777-777777777777'::uuid
)
ON CONFLICT (driver_id) DO UPDATE SET
  class = EXCLUDED.class,
  racing_number = EXCLUDED.racing_number;

-- Driver 2: Emma Johnson (child of Sarah - parent persona)
INSERT INTO public.driver_profiles (driver_id, user_id, name, class, racing_number, chassis_id, engine_id, team_id)
VALUES (
  '44444444-4444-4444-4444-444444444444'::uuid,
  NULL,
  'Emma Johnson',
  'X30 Junior',
  17,
  'Tony-Kart-2024-045',
  'IAME-X30-2024',
  '77777777-7777-7777-7777-777777777777'::uuid
)
ON CONFLICT (driver_id) DO UPDATE SET
  class = EXCLUDED.class,
  racing_number = EXCLUDED.racing_number;

-- Driver 3: Oliver Johnson (child of Sarah - parent persona)
INSERT INTO public.driver_profiles (driver_id, user_id, name, class, racing_number, chassis_id, engine_id, team_id)
VALUES (
  '55555555-5555-5555-5555-555555555555'::uuid,
  NULL,
  'Oliver Johnson',
  'X30 Mini',
  24,
  'Tony-Kart-2023-112',
  'IAME-Mini-2023',
  '77777777-7777-7777-7777-777777777777'::uuid
)
ON CONFLICT (driver_id) DO UPDATE SET
  class = EXCLUDED.class,
  racing_number = EXCLUDED.racing_number;

-- Driver 4: Sophie Hamilton (child of Lisa - multi-role persona)
INSERT INTO public.driver_profiles (driver_id, user_id, name, class, racing_number, chassis_id, engine_id, team_id)
VALUES (
  '99999999-9999-9999-9999-999999999999'::uuid,
  NULL,
  'Sophie Hamilton',
  'X30 Junior',
  8,
  'CRG-2024-078',
  'IAME-X30-2024',
  '77777777-7777-7777-7777-777777777777'::uuid
)
ON CONFLICT (driver_id) DO UPDATE SET
  class = EXCLUDED.class,
  racing_number = EXCLUDED.racing_number;

-- Create some sample registrations
DO $$
DECLARE
  iame_round1_id UUID;
  rotax_round1_id UUID;
  col_exists boolean;
BEGIN
  -- Check if event_id column exists, otherwise use id
  SELECT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'events' AND column_name = 'event_id'
  ) INTO col_exists;

  -- Get the first IAME event ID (handle both column names)
  IF col_exists THEN
    SELECT event_id INTO iame_round1_id FROM public.events WHERE series_name = 'IAME UAE Championship' ORDER BY start_date LIMIT 1;
    SELECT event_id INTO rotax_round1_id FROM public.events WHERE series_name = 'Rotax UAE Championship' ORDER BY start_date LIMIT 1;
  ELSE
    SELECT id INTO iame_round1_id FROM public.events WHERE series_name = 'IAME UAE Championship' ORDER BY start_date LIMIT 1;
    SELECT id INTO rotax_round1_id FROM public.events WHERE series_name = 'Rotax UAE Championship' ORDER BY start_date LIMIT 1;
  END IF;

  -- Register Max Verstappen for IAME Round 1
  IF iame_round1_id IS NOT NULL THEN
    INSERT INTO public.registrations (event_id, driver_id, parent_id, team_id, status, class_selected, auto_filled)
    VALUES (
      iame_round1_id,
      '22222222-2222-2222-2222-222222222222'::uuid,
      NULL,
      '77777777-7777-7777-7777-777777777777'::uuid,
      'confirmed',
      'X30 Senior',
      true
    )
    ON CONFLICT (event_id, driver_id) DO NOTHING;
  END IF;

  -- Register Emma Johnson for IAME Round 1
  IF iame_round1_id IS NOT NULL THEN
    INSERT INTO public.registrations (event_id, driver_id, parent_id, team_id, status, class_selected, auto_filled)
    VALUES (
      iame_round1_id,
      '44444444-4444-4444-4444-444444444444'::uuid,
      '33333333-3333-3333-3333-333333333333'::uuid,
      '77777777-7777-7777-7777-777777777777'::uuid,
      'confirmed',
      'X30 Junior',
      true
    )
    ON CONFLICT (event_id, driver_id) DO NOTHING;
  END IF;

  -- Register Sophie Hamilton for Rotax Round 1
  IF rotax_round1_id IS NOT NULL THEN
    INSERT INTO public.registrations (event_id, driver_id, parent_id, team_id, status, class_selected, auto_filled)
    VALUES (
      rotax_round1_id,
      '99999999-9999-9999-9999-999999999999'::uuid,
      '88888888-8888-8888-8888-888888888888'::uuid,
      '77777777-7777-7777-7777-777777777777'::uuid,
      'pending',
      'Junior',
      true
    )
    ON CONFLICT (event_id, driver_id) DO NOTHING;
  END IF;
END $$;

-- Verify the data was created
SELECT 'Test users created successfully!' as status;
SELECT COUNT(*) as user_count FROM public.users WHERE email LIKE '%@example.com';
SELECT COUNT(*) as driver_count FROM public.driver_profiles;
SELECT COUNT(*) as team_count FROM public.teams;
SELECT COUNT(*) as registration_count FROM public.registrations;
