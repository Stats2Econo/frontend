-- =============================================================================
-- REVIEWS — star ratings and written reviews.
--   course_id set  → shown on that course's page
--   course_id NULL → a general review (only appears on the homepage)
--   show_on_homepage → also appears in the homepage slider
-- =============================================================================
create table reviews (
  id                uuid primary key default gen_random_uuid(),
  course_id         uuid references courses (id) on delete cascade,
  reviewer_name     text not null check (char_length(reviewer_name) between 1 and 120),
  reviewer_title    text not null default '' check (char_length(reviewer_title) <= 200),
  avatar_url        text,
  rating            smallint not null check (rating between 1 and 5),
  body              text not null check (char_length(body) between 1 and 4000),
  is_published      boolean not null default true,
  show_on_homepage  boolean not null default false,
  sort_order        integer not null default 0,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

create index reviews_course_idx on reviews (course_id, sort_order);
create index reviews_homepage_idx on reviews (show_on_homepage) where show_on_homepage;

create trigger reviews_updated_at
  before update on reviews
  for each row execute function set_updated_at();
