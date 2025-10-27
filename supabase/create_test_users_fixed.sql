-- Create Test Users for Pitbox (Fixed Version)
-- Run this in Supabase SQL Editor to create dummy accounts for testing
-- This version matches the current database schema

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

-- Create Team (handles both id and team_id column names)
DO $$
BEGIN
  -- Try with team_id first (most likely)
  BEGIN
    INSERT INTO public.teams (team_id, name, owner_user_id)
    VALUES (
      '77777777-7777-7777-7777-777777777777'::uuid,
      'Dubai Racing Academy',
      '66666666-6666-6666-6666-666666666666'::uuid
    )
    ON CONFLICT (team_id) DO UPDATE SET
      name = EXCLUDED.name,
      owner_user_id = EXCLUDED.owner_user_id;
  EXCEPTION
    WHEN undefined_column THEN
      -- Fallback to id if team_id doesn't exist
      INSERT INTO public.teams (id, name, owner_user_id)
      VALUES (
        '77777777-7777-7777-7777-777777777777'::uuid,
        'Dubai Racing Academy',
        '66666666-6666-6666-6666-666666666666'::uuid
      )
      ON CONFLICT (id) DO UPDATE SET
        name = EXCLUDED.name,
        owner_user_id = EXCLUDED.owner_user_id;
  END;
END $$;

-- Create Driver Profiles

-- Driver 1: Max Verstappen (self-managed driver)
INSERT INTO public.driver_profiles (driver_id, name, class, racing_number, chassis_id, engine_id, team_id)
VALUES (
  '22222222-2222-2222-2222-222222222222'::uuid,
  'Max Verstappen',
  'X30 Senior',
  33,
  'CRG-2024-001',
  'IAME-X30-2024',
  '77777777-7777-7777-7777-777777777777'::uuid
)
ON CONFLICT (driver_id) DO UPDATE SET
  class = EXCLUDED.class,
  racing_number = EXCLUDED.racing_number,
  chassis_id = EXCLUDED.chassis_id,
  engine_id = EXCLUDED.engine_id;

-- Driver 2: Emma Johnson (child of Sarah - parent persona)
INSERT INTO public.driver_profiles (driver_id, name, class, racing_number, chassis_id, engine_id, team_id)
VALUES (
  '44444444-4444-4444-4444-444444444444'::uuid,
  'Emma Johnson',
  'X30 Junior',
  17,
  'Tony-Kart-2024-045',
  'IAME-X30-2024',
  '77777777-7777-7777-7777-777777777777'::uuid
)
ON CONFLICT (driver_id) DO UPDATE SET
  class = EXCLUDED.class,
  racing_number = EXCLUDED.racing_number,
  chassis_id = EXCLUDED.chassis_id,
  engine_id = EXCLUDED.engine_id;

-- Driver 3: Oliver Johnson (child of Sarah - parent persona)
INSERT INTO public.driver_profiles (driver_id, name, class, racing_number, chassis_id, engine_id, team_id)
VALUES (
  '55555555-5555-5555-5555-555555555555'::uuid,
  'Oliver Johnson',
  'X30 Mini',
  24,
  'Tony-Kart-2023-112',
  'IAME-Mini-2023',
  '77777777-7777-7777-7777-777777777777'::uuid
)
ON CONFLICT (driver_id) DO UPDATE SET
  class = EXCLUDED.class,
  racing_number = EXCLUDED.racing_number,
  chassis_id = EXCLUDED.chassis_id,
  engine_id = EXCLUDED.engine_id;

-- Driver 4: Sophie Hamilton (child of Lisa - multi-role persona)
INSERT INTO public.driver_profiles (driver_id, name, class, racing_number, chassis_id, engine_id, team_id)
VALUES (
  '99999999-9999-9999-9999-999999999999'::uuid,
  'Sophie Hamilton',
  'X30 Junior',
  8,
  'CRG-2024-078',
  'IAME-X30-2024',
  '77777777-7777-7777-7777-777777777777'::uuid
)
ON CONFLICT (driver_id) DO UPDATE SET
  class = EXCLUDED.class,
  racing_number = EXCLUDED.racing_number,
  chassis_id = EXCLUDED.chassis_id,
  engine_id = EXCLUDED.engine_id;

-- Create some sample registrations
DO $$
DECLARE
  iame_round1_id UUID;
  rotax_round1_id UUID;
BEGIN
  -- Get the first IAME event ID
  SELECT id INTO iame_round1_id FROM public.events WHERE series_name = 'IAME UAE Championship' ORDER BY start_date LIMIT 1;

  -- Get the first Rotax event ID
  SELECT id INTO rotax_round1_id FROM public.events WHERE series_name = 'Rotax UAE Championship' ORDER BY start_date LIMIT 1;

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
      'X30 Junior',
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
