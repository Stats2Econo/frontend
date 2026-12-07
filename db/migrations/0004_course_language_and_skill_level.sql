-- =============================================================================
-- Language of instruction and skill level, shown on the course page's payment slip.
-- Empty skill_level hides it on the page.
-- =============================================================================
alter table courses
  add column if not exists language    text not null default 'English',
  add column if not exists skill_level text not null default '';
