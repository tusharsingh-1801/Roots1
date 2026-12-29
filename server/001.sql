CREATE SCHEMA roots
  CREATE TABLE users (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    issuer text NOT NULL,
    subject text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (issuer, subject)
  )
  CREATE TABLE permissions (
    user_id uuid NOT NULL REFERENCES roots.users(id),
    capability text NOT NULL CHECK (capability IN ('notes.read','notes.write','automations.run')),
    granted boolean NOT NULL DEFAULT false,
    changed_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, capability)
  );
