-- =============================================================================
-- Stats2Econo — initial schema (plain PostgreSQL 13+)
-- Applied by `npm run db:migrate`.
--
-- Access control lives in the Node.js server code (lib/auth.ts and the
-- requireAdmin / enrollment checks), not in the database.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Shared helpers
-- -----------------------------------------------------------------------------
create or replace function set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- PROFILES — one row per user, created on first Google login
-- -----------------------------------------------------------------------------
create table profiles (
  id                    uuid primary key default gen_random_uuid(),
  google_sub            text unique,                -- Google account id ("sub" claim)
  email                 text not null default '',
  full_name             text,
  avatar_url            text,
  phone                 text,
  whatsapp              text,
  date_of_birth         date,
  gender                text,
  occupation            text,
  institution           text,
  designation           text,
  highest_qualification text,
  address_line1         text,
  address_line2         text,
  city                  text,
  state                 text,
  country               text default 'India',
  pincode               text,
  role                  text not null default 'student' check (role in ('student', 'admin')),
  profile_completed     boolean not null default false,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);

create index profiles_created_at_idx on profiles (created_at desc);
create index profiles_email_idx on profiles (lower(email));

create trigger profiles_updated_at
  before update on profiles
  for each row execute function set_updated_at();

-- -----------------------------------------------------------------------------
-- SESSIONS — login sessions; the cookie holds a random token, we store its hash
-- -----------------------------------------------------------------------------
create table sessions (
  id          text primary key,                     -- sha256(token), hex
  user_id     uuid not null references profiles (id) on delete cascade,
  expires_at  timestamptz not null,
  created_at  timestamptz not null default now()
);

create index sessions_user_idx on sessions (user_id);
create index sessions_expires_idx on sessions (expires_at);

-- -----------------------------------------------------------------------------
-- COURSES
-- -----------------------------------------------------------------------------
create table courses (
  id                uuid primary key default gen_random_uuid(),
  slug              text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title             text not null,
  short_description text not null default '',
  overview          text not null default '',
  software          text not null default '',
  mode              text not null default 'Live Online',
  schedule          text not null default '',
  duration          text not null default '',
  start_date        date,
  end_date          date,
  price_inr         integer not null default 0 check (price_inr >= 0),
  syllabus          text[] not null default '{}',
  brochure_url      text,
  is_published      boolean not null default false,
  is_featured       boolean not null default false,
  enrollment_open   boolean not null default true,
  sort_order        integer not null default 0,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

create trigger courses_updated_at
  before update on courses
  for each row execute function set_updated_at();

-- -----------------------------------------------------------------------------
-- PAYMENTS — one row per Razorpay order
-- -----------------------------------------------------------------------------
create table payments (
  id                  uuid primary key default gen_random_uuid(),
  user_id             uuid references profiles (id) on delete set null,
  user_email          text not null default '',
  course_id           uuid references courses (id) on delete set null,
  course_title        text not null default '',
  amount              integer not null,            -- in paise
  currency            text not null default 'INR',
  razorpay_order_id   text not null unique,
  razorpay_payment_id text unique,
  razorpay_signature  text,
  status              text not null default 'created' check (status in ('created', 'paid', 'failed')),
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

create index payments_user_idx on payments (user_id);
create index payments_created_at_idx on payments (created_at desc);

create trigger payments_updated_at
  before update on payments
  for each row execute function set_updated_at();

-- -----------------------------------------------------------------------------
-- ENROLLMENTS — which user has access to which course
-- -----------------------------------------------------------------------------
create table enrollments (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references profiles (id) on delete cascade,
  course_id   uuid not null references courses (id) on delete cascade,
  payment_id  uuid references payments (id) on delete set null,
  status      text not null default 'active' check (status in ('active', 'revoked')),
  source      text not null default 'payment' check (source in ('payment', 'manual', 'free')),
  created_at  timestamptz not null default now(),
  unique (user_id, course_id)
);

create index enrollments_course_idx on enrollments (course_id);

-- -----------------------------------------------------------------------------
-- COURSE CONTENT — videos, files, links and notes unlocked after enrollment
-- Uploaded files live on disk under STORAGE_DIR as <course_id>/<file name>.
-- -----------------------------------------------------------------------------
create table course_content (
  id            uuid primary key default gen_random_uuid(),
  course_id     uuid not null references courses (id) on delete cascade,
  section       text not null default '',
  title         text not null,
  description   text not null default '',
  content_type  text not null check (content_type in ('video', 'file', 'link', 'note')),
  url           text,
  file_path     text,
  body          text,
  sort_order    integer not null default 0,
  is_published  boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index course_content_course_idx on course_content (course_id, sort_order);

create trigger course_content_updated_at
  before update on course_content
  for each row execute function set_updated_at();

-- -----------------------------------------------------------------------------
-- ANNOUNCEMENTS — course_id NULL means "all registered students"
-- -----------------------------------------------------------------------------
create table announcements (
  id                uuid primary key default gen_random_uuid(),
  course_id         uuid references courses (id) on delete cascade,
  title             text not null,
  body              text not null default '',
  is_pinned         boolean not null default false,
  show_on_homepage  boolean not null default false,
  created_by        uuid references profiles (id) on delete set null,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

create index announcements_created_at_idx on announcements (created_at desc);

create trigger announcements_updated_at
  before update on announcements
  for each row execute function set_updated_at();

-- -----------------------------------------------------------------------------
-- CONTACT MESSAGES — from the "Let's Connect" form on the homepage
-- -----------------------------------------------------------------------------
create table contact_messages (
  id          uuid primary key default gen_random_uuid(),
  first_name  text not null default '',
  last_name   text not null default '',
  email       text not null check (char_length(email) between 3 and 320),
  subject     text not null default '' check (char_length(subject) <= 300),
  message     text not null default '' check (char_length(message) <= 5000),
  is_read     boolean not null default false,
  created_at  timestamptz not null default now()
);
