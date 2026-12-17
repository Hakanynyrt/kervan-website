-- Shipping weights of spare parts for the Merchant Center feed (/merchant/feed.tsv, read by
-- functions/merchant/[[path]].ts). `key` is the part's 3D model file name without `.glb`, or
-- `page:<path>` for an item page without a model (sets, kits). Tips use skus.weight_max_kg.
-- Schema only: the values are drawing data and live in D1, never in git. Idempotent.
CREATE TABLE IF NOT EXISTS part_weights (
  key TEXT PRIMARY KEY,
  kg REAL NOT NULL CHECK (kg > 0),
  updated_at TEXT NOT NULL
);
