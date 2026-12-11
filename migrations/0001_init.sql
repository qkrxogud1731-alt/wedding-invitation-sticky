CREATE TABLE IF NOT EXISTS boards (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_boards_created_at ON boards(created_at DESC);

CREATE TABLE IF NOT EXISTS rsvp (
  id TEXT PRIMARY KEY,
  side TEXT NOT NULL CHECK (side IN ('groom', 'bride')),
  name TEXT NOT NULL,
  phone TEXT DEFAULT '',
  attendance INTEGER NOT NULL DEFAULT 1,
  meal TEXT NOT NULL DEFAULT 'yes' CHECK (meal IN ('yes', 'no', 'undecided')),
  guest_count INTEGER NOT NULL DEFAULT 1,
  memo TEXT DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_rsvp_created_at ON rsvp(created_at DESC);
