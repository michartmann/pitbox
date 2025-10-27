-- Create Test Users for Pitbox - Simple Version
-- This version works with the current database schema as-is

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

-- 4. MULTI-ROLE PERSONA - "Lisa Hamilton"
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

-- Create Team (skip if constraint error - team may already exist)
DO $$
BEGIN
  INSERT INTO public.teams (name, owner_user_id)
  VALUES (
    'Dubai Racing Academy',
    '66666666-6666-6666-6666-666666666666'::uuid
  );
EXCEPTION
  WHEN others THEN
    -- Team might already exist, update it
    UPDATE public.teams
    SET name = 'Dubai Racing Academy',
        owner_user_id = '66666666-6666-6666-6666-666666666666'::uuid
    WHERE owner_user_id = '66666666-6666-6666-6666-666666666666'::uuid
    OR name = 'Dubai Racing Academy';
END $$;

-- Create Driver Profiles
INSERT INTO public.driver_profiles (driver_id, name, class, racing_number, chassis_id, engine_id)
VALUES (
  '22222222-2222-2222-2222-222222222222'::uuid,
  'Max Verstappen',
  'X30 Senior',
  33,
  'CRG-2024-001',
  'IAME-X30-2024'
)
ON CONFLICT (driver_id) DO UPDATE SET
  class = EXCLUDED.class,
  racing_number = EXCLUDED.racing_number,
  chassis_id = EXCLUDED.chassis_id,
  engine_id = EXCLUDED.engine_id;

INSERT INTO public.driver_profiles (driver_id, name, class, racing_number, chassis_id, engine_id)
VALUES (
  '44444444-4444-4444-4444-444444444444'::uuid,
  'Emma Johnson',
  'X30 Junior',
  17,
  'Tony-Kart-2024-045',
  'IAME-X30-2024'
)
ON CONFLICT (driver_id) DO UPDATE SET
  class = EXCLUDED.class,
  racing_number = EXCLUDED.racing_number,
  chassis_id = EXCLUDED.chassis_id,
  engine_id = EXCLUDED.engine_id;

INSERT INTO public.driver_profiles (driver_id, name, class, racing_number, chassis_id, engine_id)
VALUES (
  '55555555-5555-5555-5555-555555555555'::uuid,
  'Oliver Johnson',
  'X30 Mini',
  24,
  'Tony-Kart-2023-112',
  'IAME-Mini-2023'
)
ON CONFLICT (driver_id) DO UPDATE SET
  class = EXCLUDED.class,
  racing_number = EXCLUDED.racing_number,
  chassis_id = EXCLUDED.chassis_id,
  engine_id = EXCLUDED.engine_id;

INSERT INTO public.driver_profiles (driver_id, name, class, racing_number, chassis_id, engine_id)
VALUES (
  '99999999-9999-9999-9999-999999999999'::uuid,
  'Sophie Hamilton',
  'X30 Junior',
  8,
  'CRG-2024-078',
  'IAME-X30-2024'
)
ON CONFLICT (driver_id) DO UPDATE SET
  class = EXCLUDED.class,
  racing_number = EXCLUDED.racing_number,
  chassis_id = EXCLUDED.chassis_id,
  engine_id = EXCLUDED.engine_id;

-- Verify the data was created
SELECT 'Test users created successfully!' as status;
SELECT COUNT(*) as user_count FROM public.users WHERE email LIKE '%@example.com';
SELECT COUNT(*) as driver_count FROM public.driver_profiles;
