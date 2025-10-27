-- Seed UAE Karting Tracks
INSERT INTO tracks (name, emirate, map_link) VALUES
  ('Dubai Kartdrome', 'Dubai', 'https://maps.app.goo.gl/DubaiKartdrome'),
  ('Al Ain Raceway', 'Abu Dhabi', 'https://maps.app.goo.gl/AlAinRaceway'),
  ('Yas Marina Karting', 'Abu Dhabi', 'https://maps.app.goo.gl/YasMarinaKarting'),
  ('Dubai Autodrome', 'Dubai', 'https://maps.app.goo.gl/DubaiAutodrome');

-- Seed 2026 Race Calendar (IAME UAE & Rotax UAE)
-- Note: These are example dates and should be updated with actual calendar
DO $$
DECLARE
  dubai_kartdrome_id UUID;
  al_ain_id UUID;
  yas_marina_id UUID;
BEGIN
  -- Get track IDs
  SELECT id INTO dubai_kartdrome_id FROM tracks WHERE name = 'Dubai Kartdrome';
  SELECT id INTO al_ain_id FROM tracks WHERE name = 'Al Ain Raceway';
  SELECT id INTO yas_marina_id FROM tracks WHERE name = 'Yas Marina Karting';

  -- IAME UAE Championship 2026 Rounds
  INSERT INTO events (type, title, series_name, start_date, end_date, track_id, classes, capacity, is_official) VALUES
    (
      'race_weekend',
      'IAME UAE Round 1',
      'IAME UAE Championship',
      '2026-01-16 08:00:00+04',
      '2026-01-18 18:00:00+04',
      dubai_kartdrome_id,
      ARRAY['X30 Mini', 'X30 Junior', 'X30 Senior']::karting_class[],
      120,
      true
    ),
    (
      'race_weekend',
      'IAME UAE Round 2',
      'IAME UAE Championship',
      '2026-02-13 08:00:00+04',
      '2026-02-15 18:00:00+04',
      al_ain_id,
      ARRAY['X30 Mini', 'X30 Junior', 'X30 Senior']::karting_class[],
      120,
      true
    ),
    (
      'race_weekend',
      'IAME UAE Round 3',
      'IAME UAE Championship',
      '2026-03-12 08:00:00+04',
      '2026-03-14 18:00:00+04',
      yas_marina_id,
      ARRAY['X30 Mini', 'X30 Junior', 'X30 Senior']::karting_class[],
      120,
      true
    );

  -- Rotax UAE Championship 2026 Rounds
  INSERT INTO events (type, title, series_name, start_date, end_date, track_id, classes, capacity, is_official) VALUES
    (
      'race_weekend',
      'Rotax UAE Round 1',
      'Rotax UAE Championship',
      '2026-01-23 08:00:00+04',
      '2026-01-25 18:00:00+04',
      dubai_kartdrome_id,
      ARRAY['Mini', 'Junior', 'Senior', 'DD2']::karting_class[],
      100,
      true
    ),
    (
      'race_weekend',
      'Rotax UAE Round 2',
      'Rotax UAE Championship',
      '2026-02-20 08:00:00+04',
      '2026-02-22 18:00:00+04',
      yas_marina_id,
      ARRAY['Mini', 'Junior', 'Senior', 'DD2']::karting_class[],
      100,
      true
    ),
    (
      'race_weekend',
      'Rotax UAE Round 3',
      'Rotax UAE Championship',
      '2026-03-19 08:00:00+04',
      '2026-03-21 18:00:00+04',
      al_ain_id,
      ARRAY['Mini', 'Junior', 'Senior', 'DD2']::karting_class[],
      100,
      true
    );
END $$;
