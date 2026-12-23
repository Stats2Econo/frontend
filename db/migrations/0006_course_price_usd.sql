alter table courses add column if not exists price_usd numeric(10,2) check (price_usd > 0);
