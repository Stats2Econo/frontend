-- =============================================================================
-- Course detail fields shown on the public course page and edited in the admin.
-- =============================================================================
alter table courses
  add column if not exists prerequisites    text   not null default '',
  add column if not exists assessment_short text   not null default '',
  add column if not exists assessment       text   not null default '',
  add column if not exists lead_bio         text   not null default '',
  add column if not exists key_outcomes     text[] not null default '{}',
  add column if not exists desired_skills   text[] not null default '{}',
  add column if not exists further_reading  text[] not null default '{}';
