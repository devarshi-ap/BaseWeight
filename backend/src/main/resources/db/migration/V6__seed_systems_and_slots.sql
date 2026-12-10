-- 1. Insert Systems table data (parent) [id is auto-generated so don't specify]
INSERT INTO systems (name, packing_order)
VALUES 
  ('Pack', 1),
  ('Shelter', 2),
  ('Sleep', 3),
  ('Kitchen', 4),
  ('Water', 5),
  ('Clothing', 6),
  ('Navigation', 7),
  ('Lighting & Power', 8),
  ('Hygiene', 9),
  ('First Aid & Safety', 10),
  ('Extras', 11);

-- 2. Insert Slots table data (child) [id is auto-generated so don't specify]
INSERT INTO slots (system_id, name, is_core)
SELECT s.id, v.slot_name, v.is_core
FROM (VALUES
    -- #1) Pack
    ('Pack', 'Backpack', TRUE),
    ('Pack', 'Pack liner', FALSE),
    ('Pack', 'Rain cover', FALSE),
    ('Pack', 'Stuff sack', FALSE),
    -- #2) Shelter
    ('Shelter', 'Tent/Shelter', TRUE),
    ('Shelter', 'Footprint', FALSE),
    ('Shelter', 'Stakes', FALSE),
    -- #3 Sleep
    ('Sleep', 'Sleeping bag', TRUE),
    ('Sleep', 'Sleeping pad', TRUE),
    ('Sleep', 'Pillow', FALSE),
    ('Sleep', 'Bag Liner', FALSE),
    -- #4) Kitchen
    ('Kitchen', 'Stove', TRUE),
    ('Kitchen', 'Fuel', TRUE),
    ('Kitchen', 'Pot', TRUE),
    ('Kitchen', 'Firestarter', TRUE),
    ('Kitchen', 'Utensils', TRUE),
    ('Kitchen', 'Food storage', FALSE),
    -- #5) Water
    ('Water', 'Water treatment', TRUE),
    ('Water', 'Water bottle', TRUE),
    -- #6) Clothing
    ('Clothing', 'Shirts', FALSE),
    ('Clothing', 'Bottoms', FALSE),
    ('Clothing', 'Footwear', FALSE),
    ('Clothing', 'Socks', FALSE),
    ('Clothing', 'Insulated Layer', FALSE),
    ('Clothing', 'Rain Layer', FALSE),
    -- #7) Nav
    ('Navigation', 'Offline/Paper Map', TRUE),
    ('Navigation', 'GPS', FALSE),
    -- #8) Lighting/Power
    ('Lighting & Power', 'Headlamp', TRUE),
    ('Lighting & Power', 'Power bank', TRUE),
    -- #9) Hygiene
    ('Hygiene', 'Sunscreen', TRUE),
    ('Hygiene', 'Bug spray', TRUE),
    ('Hygiene', 'Trash bag', TRUE),
    ('Hygiene', 'Trowel', FALSE),
    ('Hygiene', 'TP', FALSE),
    ('Hygiene', 'Sanitizer', FALSE),
    ('Hygiene', 'Toothbrush/paste', FALSE),
    -- #10) First Aid & Safety
    ('First Aid & Safety', 'First aid kit', TRUE),
    ('First Aid & Safety', 'Blistercare', FALSE),
    ('First Aid & Safety', 'Meds', FALSE),
    -- #11) Extras
    ('Extras', 'Trekking Poles', FALSE),
    ('Extras', 'Multi-tool', FALSE),
    ('Extras', 'Repair kit', FALSE),
    ('Extras', 'Bear spray', FALSE)

) AS v(system_name, slot_name, is_core)
JOIN systems s ON s.name = v.system_name;