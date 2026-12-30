CREATE TABLE IF NOT EXISTS organisations (
  id TEXT PRIMARY KEY,
  org_id TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  settings JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  org_id TEXT NOT NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'viewer',
  refresh_tokens JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS ports (
  code TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  country TEXT,
  lat REAL,
  lng REAL,
  congestion REAL DEFAULT 0,
  east_coast BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS vessels (
  id TEXT NOT NULL,
  org_id TEXT NOT NULL,
  vessel TEXT,
  service TEXT,
  from_port TEXT,
  to_port TEXT,
  departure TIMESTAMPTZ,
  arrival TIMESTAMPTZ,
  capacity_tonnes INTEGER,
  booked_tonnes INTEGER NOT NULL DEFAULT 0,
  reserved_tonnes INTEGER NOT NULL DEFAULT 0,
  freight_per_tonne INTEGER,
  delay_days INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'scheduled',
  is_cut_off BOOLEAN NOT NULL DEFAULT false,
  seed BOOLEAN NOT NULL DEFAULT false,
  capacity_confidence JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS shipments (
  id TEXT NOT NULL,
  org_id TEXT NOT NULL,
  booking_id TEXT NOT NULL,
  sailing_id TEXT NOT NULL,
  origin TEXT,
  destination TEXT,
  cargo_tonnes INTEGER NOT NULL,
  cargo_type TEXT,
  priority TEXT NOT NULL DEFAULT 'standard',
  cut_off TIMESTAMPTZ,
  freight_per_tonne INTEGER,
  storage_per_day INTEGER,
  demurrage_per_day INTEGER,
  contract_penalty_per_day INTEGER,
  sla_grace_days INTEGER,
  status TEXT NOT NULL DEFAULT 'booked',
  roll_count INTEGER NOT NULL DEFAULT 0,
  last_rolled_event TEXT,
  recovery_options JSONB NOT NULL DEFAULT '[]'::jsonb,
  cards JSONB NOT NULL DEFAULT '[]'::jsonb,
  source TEXT NOT NULL DEFAULT 'seed',
  seed BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS requests (
  id TEXT NOT NULL,
  org_id TEXT NOT NULL,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  detail TEXT,
  tonnes INTEGER,
  sailing_id TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  cost INTEGER,
  seed BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS state (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS vessels_org_id_unique ON vessels (org_id, id);
CREATE UNIQUE INDEX IF NOT EXISTS shipments_org_id_unique ON shipments (org_id, id);
CREATE UNIQUE INDEX IF NOT EXISTS requests_org_id_unique ON requests (org_id, id);
