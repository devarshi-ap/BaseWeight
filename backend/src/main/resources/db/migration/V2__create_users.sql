CREATE TABLE users (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    google_sub VARCHAR(255) NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL,
    name TEXT NOT NULL,
    unit_pref VARCHAR(10) NOT NULL DEFAULT 'imperial'
        CONSTRAINT chk_unit_pref CHECK (unit_pref IN ('imperial', 'metric')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
