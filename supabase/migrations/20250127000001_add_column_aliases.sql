-- Add view or rename columns to match application expectations
-- This migration fixes column name mismatches between schema and application code

-- For events table: add event_id as alias for id
ALTER TABLE events RENAME COLUMN id TO event_id;
ALTER TABLE events RENAME COLUMN type TO event_type;
ALTER TABLE events RENAME COLUMN title TO name;
ALTER TABLE events RENAME COLUMN notes TO description;

-- For tracks table: rename track fields
ALTER TABLE tracks RENAME COLUMN id TO track_id;
ALTER TABLE tracks RENAME COLUMN emirate TO location;

-- For teams table: rename id to team_id
ALTER TABLE teams RENAME COLUMN id TO team_id;

-- For registrations: add registration_id alias and remove unused columns
ALTER TABLE registrations RENAME COLUMN id TO registration_id;
ALTER TABLE registrations ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES users(id) ON DELETE SET NULL;
ALTER TABLE registrations ADD COLUMN IF NOT EXISTS notes TEXT;

-- Update existing registrations to set user_id from parent_id or derive from driver
UPDATE registrations r
SET user_id = COALESCE(
  r.parent_id,
  (SELECT dp.user_id FROM driver_profiles dp WHERE dp.driver_id = r.driver_id LIMIT 1)
);

-- Fix foreign key references after renaming
ALTER TABLE events DROP CONSTRAINT IF EXISTS events_track_id_fkey;
ALTER TABLE events ADD CONSTRAINT events_track_id_fkey
  FOREIGN KEY (track_id) REFERENCES tracks(track_id) ON DELETE CASCADE;

ALTER TABLE events DROP CONSTRAINT IF EXISTS events_created_by_team_id_fkey;
ALTER TABLE events ADD CONSTRAINT events_created_by_team_id_fkey
  FOREIGN KEY (created_by_team_id) REFERENCES teams(team_id) ON DELETE SET NULL;

ALTER TABLE driver_profiles DROP CONSTRAINT IF EXISTS driver_profiles_team_id_fkey;
ALTER TABLE driver_profiles ADD CONSTRAINT driver_profiles_team_id_fkey
  FOREIGN KEY (team_id) REFERENCES teams(team_id) ON DELETE SET NULL;

ALTER TABLE registrations DROP CONSTRAINT IF EXISTS registrations_event_id_fkey;
ALTER TABLE registrations ADD CONSTRAINT registrations_event_id_fkey
  FOREIGN KEY (event_id) REFERENCES events(event_id) ON DELETE CASCADE;

ALTER TABLE registrations DROP CONSTRAINT IF EXISTS registrations_team_id_fkey;
ALTER TABLE registrations ADD CONSTRAINT registrations_team_id_fkey
  FOREIGN KEY (team_id) REFERENCES teams(team_id) ON DELETE SET NULL;

ALTER TABLE event_packs DROP CONSTRAINT IF EXISTS event_packs_event_id_fkey;
ALTER TABLE event_packs ADD CONSTRAINT event_packs_event_id_fkey
  FOREIGN KEY (event_id) REFERENCES events(event_id) ON DELETE CASCADE;

-- Update indexes
DROP INDEX IF EXISTS idx_events_track;
CREATE INDEX idx_events_track ON events(track_id);

DROP INDEX IF EXISTS idx_registrations_event;
CREATE INDEX idx_registrations_event ON registrations(event_id);

DROP INDEX IF EXISTS idx_registrations_driver;
CREATE INDEX idx_registrations_driver ON registrations(driver_id);
