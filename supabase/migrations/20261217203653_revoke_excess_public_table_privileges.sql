-- Restrict exposed-schema privileges to the minimum needed by MineSeek.
-- RLS and the existing SELECT/INSERT grants remain unchanged.
REVOKE TRUNCATE, REFERENCES, TRIGGER, MAINTAIN
  ON ALL TABLES IN SCHEMA public
  FROM anon, authenticated, service_role;
