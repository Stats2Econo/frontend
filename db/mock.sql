-- Mock courses for local development and testing. NOT real course data.
-- Load with `npm run db:mock`. Safe to re-run (existing slugs are skipped).
--
-- Covers the states the UI needs to handle:
--   paid + open, paid + closed, free + open, featured, draft (unpublished), past dates.
--
-- Remove everything again with:
--   delete from courses where slug like 'mock-%';

insert into courses
  (slug, title, short_description, overview, software, mode, schedule, duration,
   start_date, end_date, price_inr, syllabus, is_published, is_featured, enrollment_open, sort_order)
values
  (
    'mock-intro-to-r',
    'Introduction to R for Economists',
    'Hands-on beginner course on data handling, visualisation, and basic analysis in R and RStudio.',
    E'A gentle start for students who have never written code.\n\nWe work with real economic datasets from the first session and finish with a small reproducible project you can put on your CV.',
    'R', 'Live Online', 'Sat & Sun, 10:00 AM - 12:00 PM IST', '4 weeks (16 hours)',
    '2027-01-09', '2027-01-31', 2999,
    lecture_topics(array[
      'Installing R and RStudio, projects, and scripts',
      'Vectors, data frames, and importing CSV/Excel data',
      'Data wrangling with dplyr and tidyr',
      'Charts with ggplot2',
      'Summary statistics and a first regression'
    ]),
    true, true, true, 101
  ),
  (
    'mock-panel-data-stata',
    'Panel Data Econometrics with STATA',
    'Applied panel data methods, from fixed effects to dynamic panels, with replication exercises.',
    E'For researchers who know OLS and want to work with longitudinal data.\n\nEach week ends with replicating a table from a published paper.',
    'STATA', 'Live Online', 'Mon, Wed, Fri, 7:00 PM - 8:30 PM IST', '6 weeks (27 hours)',
    '2027-02-01', '2027-03-12', 5499,
    -- Lecture programme with sub-points.
    '[
      {"title": "Panel structure, xtset, and reshaping data",
       "points": ["Long vs wide formats", "reshape long / reshape wide", "Balanced and unbalanced panels"]},
      {"title": "Fixed effects, random effects, and the Hausman test",
       "points": ["Within and between variation", "xtreg, fe vs xtreg, re", "Interpreting the Hausman test"]},
      {"title": "Clustered and Driscoll-Kraay standard errors", "points": []},
      {"title": "Difference-in-differences and event studies",
       "points": ["Parallel trends", "Two-way fixed effects", "Plotting event-study coefficients"]},
      {"title": "Dynamic panels: Arellano-Bond and system GMM",
       "points": ["Nickell bias", "xtabond2 syntax", "Sargan/Hansen and AR(2) tests"]}
    ]'::jsonb,
    true, false, true, 102
  ),
  (
    'mock-python-data-analysis',
    'Python for Data Analysis',
    'Pandas, NumPy, and statsmodels for economic and survey data.',
    E'A practical course for analysts moving from spreadsheets or STATA to Python.',
    'Python', 'Live Online', 'Tue & Thu, 8:00 PM - 9:30 PM IST', '5 weeks (15 hours)',
    '2027-01-12', '2027-02-11', 3999,
    lecture_topics(array[
      'Jupyter notebooks and Python basics',
      'pandas: indexing, grouping, merging',
      'Cleaning messy survey data',
      'Plotting with matplotlib and seaborn',
      'Regression with statsmodels'
    ]),
    true, false, false, 103
  ),
  (
    'mock-free-research-methods',
    'Research Methods Workshop (Free)',
    'A free weekend workshop on framing research questions and writing an empirical paper.',
    E'Open to all registered students at no cost.',
    'None', 'Live Online', 'Sunday, 11:00 AM - 1:00 PM IST', '1 day (2 hours)',
    '2026-12-13', '2026-12-13', 0,
    lecture_topics(array[
      'From topic to research question',
      'Finding and evaluating data sources',
      'Structuring an empirical paper',
      'Common mistakes reviewers flag'
    ]),
    true, false, true, 104
  ),
  (
    'mock-machine-learning-economics',
    'Machine Learning for Economists',
    'Prediction, regularisation, and causal machine learning methods in R.',
    E'Draft course: not visible to students yet.',
    'R', 'Live Online', 'TBA', '8 weeks',
    null, null, 7999,
    lecture_topics(array[
      'Prediction vs. causal inference',
      'Lasso, ridge, and elastic net',
      'Trees, random forests, and boosting',
      'Double/debiased machine learning',
      'Causal forests and heterogeneous effects'
    ]),
    false, false, false, 105
  ),
  (
    'mock-excel-basics-archived',
    'Excel for Economic Data (Past Batch)',
    'A completed batch on spreadsheets, pivot tables, and charts for economic data.',
    E'This batch has finished. Recordings are available to enrolled students.',
    'Excel', 'Recorded', '', '3 weeks',
    '2026-06-01', '2026-06-21', 1499,
    lecture_topics(array[
      'Formulas, references, and named ranges',
      'Pivot tables and lookups',
      'Charts for reports and presentations'
    ]),
    true, false, false, 106
  )
on conflict (slug) do nothing;

-- Content unlocked after enrollment (only added if the course has none yet).
insert into course_content (course_id, section, title, description, content_type, url, body, sort_order)
select c.id, v.section, v.title, v.description, v.content_type, v.url, v.body, v.sort_order
from courses c
join (values
  ('mock-intro-to-r', 'Week 1', 'Welcome and course plan', 'Read before the first session.', 'note', null,
     E'Welcome! Please install R and RStudio before Saturday. Bring a laptop and any dataset you are curious about.', 1),
  ('mock-intro-to-r', 'Week 1', 'Session 1 recording', 'Installing R, RStudio projects.', 'video', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', null, 2),
  ('mock-intro-to-r', 'Week 1', 'R for Data Science (free book)', 'Chapters 1-3 for this week.', 'link', 'https://r4ds.hadley.nz/', null, 3),
  ('mock-intro-to-r', 'Week 2', 'Session 2 recording', 'Data frames and importing data.', 'video', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', null, 4),
  ('mock-panel-data-stata', 'Week 1', 'Joining instructions', '', 'note', null,
     E'Zoom link will be shared by email 1 hour before each session.', 1),
  ('mock-panel-data-stata', 'Week 1', 'xtset and reshape walkthrough', '', 'video', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', null, 2),
  ('mock-panel-data-stata', 'Week 1', 'STATA panel data manual', '', 'link', 'https://www.stata.com/manuals/xt.pdf', null, 3),
  ('mock-free-research-methods', 'Workshop', 'Workshop slides', '', 'link', 'https://example.com/slides', null, 1),
  ('mock-excel-basics-archived', 'Recordings', 'Session 1: Formulas', '', 'video', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', null, 1),
  ('mock-excel-basics-archived', 'Recordings', 'Session 2: Pivot tables', '', 'video', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', null, 2)
) as v(slug, section, title, description, content_type, url, body, sort_order) on v.slug = c.slug
where not exists (select 1 from course_content cc where cc.course_id = c.id);

-- One course-specific announcement.
insert into announcements (course_id, title, body, is_pinned, show_on_homepage)
select id, 'New batch: Introduction to R', 'Registrations are open for the January batch. Seats are limited.', true, true
from courses
where slug = 'mock-intro-to-r'
  and not exists (select 1 from announcements a where a.course_id = courses.id);
