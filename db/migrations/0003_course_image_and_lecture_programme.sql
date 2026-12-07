-- =============================================================================
-- 1. Course cover image uploaded by an admin. Stored on disk under STORAGE_DIR as
--    <course_id>/cover/<file name>. NULL means "use the default illustration".
-- 2. Lecture programme with sub-points: syllabus changes from text[] to jsonb,
--    an array of {"title": text, "points": [text, ...]}.
-- =============================================================================
alter table courses add column if not exists image_path text;

-- Turns a plain list of topics into lecture-programme entries without sub-points.
-- Also used by db/seed.sql and db/mock.sql.
create or replace function lecture_topics(items text[])
returns jsonb
language sql
immutable
as $$
  select coalesce(
    jsonb_agg(jsonb_build_object('title', t, 'points', '[]'::jsonb) order by n),
    '[]'::jsonb
  )
  from unnest(items) with ordinality as u(t, n)
$$;

alter table courses add column syllabus_new jsonb not null default '[]'::jsonb;
update courses set syllabus_new = lecture_topics(syllabus);
alter table courses drop column syllabus;
alter table courses rename column syllabus_new to syllabus;
