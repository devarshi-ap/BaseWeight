CREATE TABLE slots (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    system_id BIGINT NOT NULL REFERENCES systems(id) ON DELETE RESTRICT,
    user_id uuid NULL REFERENCES users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    is_core BOOLEAN NOT NULL DEFAULT FALSE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT uq_slots_system_user_name 
        UNIQUE NULLS NOT DISTINCT (system_id, user_id, name)
);

CREATE INDEX idx_slots_user_id ON slots (user_id);
