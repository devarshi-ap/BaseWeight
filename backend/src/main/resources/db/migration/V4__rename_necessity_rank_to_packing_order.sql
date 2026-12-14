-- 1. Rename the column
ALTER TABLE systems 
RENAME COLUMN necessity_rank TO packing_order;

-- 2. Rename the check constraint
ALTER TABLE systems 
RENAME CONSTRAINT chk_rank_range TO chk_packing_range;

-- 3. Rename to systems_packing_order_key
ALTER TABLE systems
RENAME CONSTRAINT systems_necessity_rank_key TO systems_packing_order_key;