-- =============================================================================
-- Review ratings in half-star steps: 1, 1.5, 2, … 4.5, 5.
-- =============================================================================
alter table reviews drop constraint if exists reviews_rating_check;
alter table reviews alter column rating type numeric(2, 1) using rating::numeric;
alter table reviews add constraint reviews_rating_check
  check (rating between 1 and 5 and rating * 2 = round(rating * 2));
