-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create custom types
CREATE TYPE user_role AS ENUM ('driver', 'parent', 'team_owner');
CREATE TYPE event_type AS ENUM ('race_weekend', 'practice_day');
CREATE TYPE registration_status AS ENUM ('pending', 'confirmed', 'cancelled');
CREATE TYPE karting_class AS ENUM (
  'Mini', 'Junior', 'Senior',
  'X30 Mini', 'X30 Junior', 'X30 Senior',
  'DD2', 'Shifter'
);

-- Users table
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  phone TEXT,
  roles user_role[] NOT NULL DEFAULT '{}',
  linked_driver_ids UUID[] NOT NULL DEFAULT '{}',
  team_ids UUID[] NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Teams table
CREATE TABLE teams (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  logo_url TEXT,
  owner_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Driver Profiles table
CREATE TABLE driver_profiles (
  driver_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  class karting_class NOT NULL,
  racing_number INTEGER NOT NULL,
  chassis_id TEXT,
  engine_id TEXT,
  team_id UUID REFERENCES teams(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tracks table
CREATE TABLE tracks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  emirate TEXT NOT NULL,
  map_link TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Events table
CREATE TABLE events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  type event_type NOT NULL,
  title TEXT NOT NULL,
  series_name TEXT,
  start_date TIMESTAMPTZ NOT NULL,
  end_date TIMESTAMPTZ NOT NULL,
  track_id UUID NOT NULL REFERENCES tracks(id) ON DELETE CASCADE,
  classes karting_class[] NOT NULL DEFAULT '{}',
  capacity INTEGER NOT NULL,
  notes TEXT,
  created_by_team_id UUID REFERENCES teams(id) ON DELETE SET NULL,
  is_official BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Registrations table
CREATE TABLE registrations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  driver_id UUID NOT NULL REFERENCES driver_profiles(driver_id) ON DELETE CASCADE,
  parent_id UUID REFERENCES users(id) ON DELETE SET NULL,
  team_id UUID REFERENCES teams(id) ON DELETE SET NULL,
  status registration_status NOT NULL DEFAULT 'pending',
  class_selected karting_class NOT NULL,
  auto_filled BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(event_id, driver_id)
);

-- Event Packs table
CREATE TABLE event_packs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  driver_id UUID NOT NULL REFERENCES driver_profiles(driver_id) ON DELETE CASCADE,
  arrival_time TEXT,
  notes TEXT,
  track_link TEXT,
  fee_breakdown JSONB NOT NULL DEFAULT '[]',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(event_id, driver_id)
);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Add updated_at triggers to all tables
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_teams_updated_at BEFORE UPDATE ON teams
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_driver_profiles_updated_at BEFORE UPDATE ON driver_profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_tracks_updated_at BEFORE UPDATE ON tracks
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_events_updated_at BEFORE UPDATE ON events
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_registrations_updated_at BEFORE UPDATE ON registrations
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_event_packs_updated_at BEFORE UPDATE ON event_packs
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create indexes for better performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_driver_profiles_user_id ON driver_profiles(user_id);
CREATE INDEX idx_driver_profiles_team_id ON driver_profiles(team_id);
CREATE INDEX idx_events_start_date ON events(start_date);
CREATE INDEX idx_events_track_id ON events(track_id);
CREATE INDEX idx_events_type ON events(type);
CREATE INDEX idx_registrations_event_id ON registrations(event_id);
CREATE INDEX idx_registrations_driver_id ON registrations(driver_id);
CREATE INDEX idx_registrations_status ON registrations(status);

-- Row Level Security (RLS) Policies

-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE driver_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE tracks ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE event_packs ENABLE ROW LEVEL SECURITY;

-- Users policies
CREATE POLICY "Users can view their own data"
  ON users FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update their own data"
  ON users FOR UPDATE
  USING (auth.uid() = id);

-- Teams policies
CREATE POLICY "Anyone can view teams"
  ON teams FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Team owners can manage their teams"
  ON teams FOR ALL
  USING (auth.uid() = owner_user_id);

-- Driver profiles policies
CREATE POLICY "Anyone can view driver profiles"
  ON driver_profiles FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can manage their own driver profiles"
  ON driver_profiles FOR ALL
  USING (
    auth.uid() = user_id OR
    auth.uid() IN (
      SELECT id FROM users WHERE driver_id = ANY(linked_driver_ids)
    )
  );

-- Tracks policies
CREATE POLICY "Anyone can view tracks"
  ON tracks FOR SELECT
  TO authenticated
  USING (true);

-- Events policies
CREATE POLICY "Anyone can view events"
  ON events FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Team owners can create events"
  ON events FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() IN (
      SELECT owner_user_id FROM teams WHERE id = created_by_team_id
    )
  );

CREATE POLICY "Team owners can manage their events"
  ON events FOR UPDATE
  USING (
    auth.uid() IN (
      SELECT owner_user_id FROM teams WHERE id = created_by_team_id
    )
  );

-- Registrations policies
CREATE POLICY "Users can view registrations for their events or drivers"
  ON registrations FOR SELECT
  TO authenticated
  USING (
    -- Users can see their own registrations
    auth.uid() = parent_id OR
    -- Team owners can see registrations for their events
    auth.uid() IN (
      SELECT owner_user_id FROM teams
      JOIN events ON events.created_by_team_id = teams.id
      WHERE events.id = event_id
    ) OR
    -- Users can see registrations for their linked drivers
    driver_id IN (
      SELECT unnest(linked_driver_ids) FROM users WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can create registrations"
  ON registrations FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = parent_id OR
    driver_id IN (
      SELECT unnest(linked_driver_ids) FROM users WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can update their registrations"
  ON registrations FOR UPDATE
  USING (
    auth.uid() = parent_id OR
    driver_id IN (
      SELECT unnest(linked_driver_ids) FROM users WHERE id = auth.uid()
    )
  );

-- Event packs policies
CREATE POLICY "Users can view their event packs"
  ON event_packs FOR SELECT
  TO authenticated
  USING (
    driver_id IN (
      SELECT unnest(linked_driver_ids) FROM users WHERE id = auth.uid()
    ) OR
    auth.uid() IN (
      SELECT owner_user_id FROM teams
      JOIN events ON events.created_by_team_id = teams.id
      WHERE events.id = event_id
    )
  );

CREATE POLICY "System can create event packs"
  ON event_packs FOR INSERT
  TO authenticated
  WITH CHECK (true);
