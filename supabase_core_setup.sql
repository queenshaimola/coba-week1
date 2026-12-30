-- Schema core: dijalankan di Supabase SQL Editor. Idempoten (aman diulang).
CREATE SCHEMA IF NOT EXISTS core;

CREATE TABLE IF NOT EXISTS core.roles (
  id   TEXT PRIMARY KEY,
  name TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS core.users (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username      TEXT NOT NULL UNIQUE,
  full_name     TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role_id       TEXT NOT NULL REFERENCES core.roles(id),
  is_active     BOOLEAN NOT NULL DEFAULT TRUE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS core.audit_logs (
  id         BIGSERIAL PRIMARY KEY,
  user_id    UUID REFERENCES core.users(id),
  action     TEXT NOT NULL,
  detail     JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS core.classes (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name                TEXT NOT NULL UNIQUE,
  homeroom_teacher_id UUID REFERENCES core.users(id)
);

CREATE TABLE IF NOT EXISTS core.students (
  id        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id   UUID UNIQUE REFERENCES core.users(id),
  nis       TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  class_id  UUID NOT NULL REFERENCES core.classes(id)
);

-- Absensi per hari: satu baris per siswa per tanggal.
CREATE TABLE IF NOT EXISTS core.attendances (
  id          BIGSERIAL PRIMARY KEY,
  student_id  UUID NOT NULL REFERENCES core.students(id),
  date        DATE NOT NULL,
  status      TEXT NOT NULL CHECK (status IN ('HADIR','IZIN','SAKIT','ALPA')),
  note        TEXT,
  recorded_by UUID REFERENCES core.users(id),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (student_id, date)
);

INSERT INTO core.roles (id, name) VALUES
  ('admin', 'Administrator'),
  ('guru',  'Guru'),
  ('siswa', 'Siswa')
ON CONFLICT (id) DO NOTHING;

-- RLS aktif tanpa policy: kunci publishable ditolak; server (secret key) tetap bisa.
ALTER TABLE core.roles       ENABLE ROW LEVEL SECURITY;
ALTER TABLE core.users       ENABLE ROW LEVEL SECURITY;
ALTER TABLE core.audit_logs  ENABLE ROW LEVEL SECURITY;
ALTER TABLE core.classes     ENABLE ROW LEVEL SECURITY;
ALTER TABLE core.students    ENABLE ROW LEVEL SECURITY;
ALTER TABLE core.attendances ENABLE ROW LEVEL SECURITY;

GRANT USAGE ON SCHEMA core TO service_role;
GRANT ALL ON ALL TABLES IN SCHEMA core TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA core TO service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA core GRANT ALL ON TABLES TO service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA core GRANT ALL ON SEQUENCES TO service_role;
