-- SAMPLE reviews for development and demos. NOT real reviews.
-- Load with `npm run db:mock-reviews`. Safe to re-run (it replaces earlier samples).
--
-- Adds 3-5 reviews to every course, puts some of them on the homepage,
-- and adds 2 general (no course) homepage reviews.
--
-- Every sample review id starts with 00000000-0000-4000-8000-, so they can be
-- removed in one go before real reviews go live:
--   delete from reviews where id::text like '00000000-0000-4000-8000-%';

delete from reviews where id::text like '00000000-0000-4000-8000-%';

with samples (n, reviewer_name, reviewer_title, rating, body) as (
  values
    (1, 'Ananya Sharma', 'PhD Scholar, Economics', 5,
     'The course explained the theory behind every method before we touched the software. For the first time I understood why a test works, not just which command to type.'),
    (2, 'Rahul Verma', 'Assistant Professor, Commerce', 4.5,
     'Very well structured. The practical sessions with real datasets and the individual help with errors made a huge difference. I now use these methods in my own research.'),
    (3, 'Fatima Khan', 'M.A. Economics student', 4,
     'Clear explanations and a lot of patience with questions. Some sessions were fast for a beginner, but the recordings and notes helped me catch up.'),
    (4, 'Arjun Mehta', 'Research Analyst', 5,
     'Practical, rigorous and affordable. The focus on interpreting results, not just running them, is exactly what most courses miss.'),
    (5, 'Priya Nair', 'Doctoral researcher, Public Policy', 4.5,
     'Great balance between theory and application. I would have liked one more session on reporting tables, but overall excellent value.')
)
insert into reviews (id, course_id, reviewer_name, reviewer_title, rating, body, show_on_homepage, sort_order)
select
  ('00000000-0000-4000-8000-' || substr(md5(c.id::text || s.n::text), 1, 12))::uuid,
  c.id, s.reviewer_name, s.reviewer_title, s.rating, s.body,
  -- three different reviewers on the homepage, so the slider shows no repeats
  (c.rn = 1 and s.n in (1, 2)) or (c.rn = 2 and s.n = 4),
  s.n * 10
from (select id, row_number() over (order by sort_order, created_at) as rn from courses where is_published) c
join samples s on s.n <= 3 + (c.rn % 3);  -- 3, 4 or 5 reviews per course

insert into reviews (id, course_id, reviewer_name, reviewer_title, rating, body, show_on_homepage, sort_order)
values
  ('00000000-0000-4000-8000-0000000000a1', null, 'Dr. Meera Iyer', 'Faculty member, Central University', 5,
   'I have recommended Stats2Econo to my own students. The instructor is genuinely invested in making applied econometrics accessible and affordable.', true, 1),
  ('00000000-0000-4000-8000-0000000000a2', null, 'Karan Singh', 'Data analyst, development sector', 4.5,
   'The NSSO workshop saved me weeks of trial and error. Extraction, merging and weights finally make sense.', true, 2);
