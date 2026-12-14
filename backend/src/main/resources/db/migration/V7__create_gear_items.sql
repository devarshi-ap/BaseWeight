CREATE TABLE gear_items (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    slot_id BIGINT NOT NULL REFERENCES slots(id) ON DELETE RESTRICT,
    name TEXT NOT NULL,
    unit_weight_g INTEGER NOT NULL,
    quantity INTEGER NOT NULL DEFAULT 1,
    photo_url TEXT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    -- Named Constraints
    CONSTRAINT chk_weight CHECK (unit_weight_g > 0),
    CONSTRAINT chk_quantity CHECK (quantity >= 1)

);

CREATE INDEX idx_gear_items_user_id ON gear_items (user_id);
