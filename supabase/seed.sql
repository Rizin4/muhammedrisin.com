-- Loads the starting content so it can be edited at /admin.
-- Run once in the Supabase SQL editor, after schema.sql or the migration.
-- It only fills tables that are empty and profile fields that are blank, so it
-- never overwrites something you have already saved.
begin;

alter table profile add column if not exists headline text;
alter table profile add column if not exists intro text;
alter table projects add column if not exists subtitle text;
alter table projects add column if not exists language text;
alter table projects add column if not exists project_type text;
alter table projects add column if not exists live_url text;

insert into profile (name) select null where not exists (select 1 from profile);
update profile set
  name = coalesce(nullif(name, ''), 'Muhammed Risin P'),
  title = coalesce(nullif(title, ''), 'Software Developer'),
  headline = coalesce(nullif(headline, ''), 'I build backends that move files, loans and messages'),
  intro = coalesce(nullif(intro, ''), 'I work on Python applications and APIs at Tata Consultancy Services. My own projects run from a file sharing app to a loan system made of six services.'),
  about = coalesce(nullif(about, ''), 'I''m a software developer at Tata Consultancy Services. My work so far covers APIs, automation, web applications, cloud services, real-time systems and AI-assisted products. I care more about choosing the right tool and understanding the whole system than about sticking to one stack. I''m early in my career, and I learn fastest by shipping.'),
  location = coalesce(nullif(location, ''), 'Kozhikode, Kerala, India'),
  email = coalesce(nullif(email, ''), 'mail.risin@gmail.com'),
  github = coalesce(nullif(github, ''), 'https://github.com/Rizin4'),
  linkedin = coalesce(nullif(linkedin, ''), 'https://linkedin.com/in/muhammedrisin'),
  stats_json = case when coalesce(stats_json, '[]'::jsonb) = '[]'::jsonb
    then '[["1+","Year of experience"],["5+","Projects"],["8.0","B.Tech CGPA"]]'::jsonb else stats_json end
where id = (select min(id) from profile);

insert into skills (category, name, "order")
select * from (values
  ('Languages', 'Python', 0),
  ('Languages', 'Java', 1),
  ('Languages', 'JavaScript', 2),
  ('Languages', 'HTML', 3),
  ('Languages', 'CSS', 4),
  ('Frameworks', 'Flask', 5),
  ('Frameworks', 'Django', 6),
  ('Frameworks', 'Spring Boot', 7),
  ('Frameworks', 'React', 8),
  ('Frameworks', 'Tailwind', 9),
  ('Backend', 'REST API Design', 10),
  ('Backend', 'Spring Security', 11),
  ('Backend', 'JPA / Hibernate', 12),
  ('Databases', 'MySQL', 13),
  ('Databases', 'PostgreSQL', 14),
  ('Databases', 'H2', 15),
  ('DevOps', 'Docker', 16),
  ('DevOps', 'Git', 17),
  ('Design', 'Figma', 18),
  ('Cloud & Tools', 'Supabase', 19),
  ('Cloud & Tools', 'Vercel', 20),
  ('Cloud & Tools', 'Maven', 21),
  ('Practices', 'Agile', 22),
  ('Practices', 'Unit Testing', 23),
  ('Practices', 'Microservices', 24)
) as v
where not exists (select 1 from skills);

insert into experience (company, role, duration, location, bullets_json, "order")
select * from (values
  ('Tata Consultancy Services', 'Assistant System Engineer', 'June 2025 to present', 'Chennai, India', '["Develop and maintain end-to-end Python applications for internal and client projects, collaborating within cross-functional Agile teams through sprints, standups, and code reviews.","Contribute to a full-stack application for a US client, building UI components, supporting integration, and designing Selenium automation scripts to extract and populate data across the client''s systems.","Build and maintain RESTful APIs using Python and Flask, integrated into larger service-oriented systems."]'::jsonb, 0),
  ('Futura Labs', 'Frontend Developer Intern', 'May to June 2023', 'Kozhikode, Kerala', '["Developed frontend interfaces using React as part of the engineering team","Gained hands-on exposure to professional workflows and production-level coding standards"]'::jsonb, 1)
) as v
where not exists (select 1 from experience);

insert into projects (name, subtitle, description, language, project_type, stack_json, github_url, live_url, "order")
select * from (values
  ('DropCode', 'P2P File Sharing App', 'Upload a file, get a 6-digit pickup code, no login required. Cloud storage and automatic cleanup, fully deployed.', 'Python', 'Web App', '["Python","Flask","Supabase","Vercel"]'::jsonb, 'https://github.com/Rizin4/p2p-file-sharing', 'https://dropcode-sharing.vercel.app/', 0),
  ('FinPulse', 'Loan Processing System', 'Production-style loan backend split into six Spring Boot services: API gateway, service discovery, auth, customer, loan and notification.', 'Java', 'Distributed System', '["Java","Spring Boot","Security","Microservices"]'::jsonb, 'https://github.com/Rizin4/Loan-Processing-System-backend', null, 1),
  ('Next Set', 'Workout Tracker for Android', 'Works out the weight and reps to aim for next from your last session. It runs offline with no account, keeps all data on the phone, and sounds the rest timer even when the screen is locked.', 'TypeScript', 'Mobile App', '["TypeScript","React","Capacitor","IndexedDB"]'::jsonb, null, null, 2),
  ('ChatterBox', 'Real-Time Chat Backend', 'Dockerized real-time messaging backend using STOMP, JPA persistence, and PostgreSQL.', 'Java', 'Real-time System', '["Java","Spring Boot","WebSocket","Docker"]'::jsonb, 'https://github.com/Rizin4/chatterbox-backend', null, 3),
  ('Dr.Assist', 'AI Healthcare Chatbot', 'Conversational patient intake that generates structured clinical case reports with a Django API and React UI.', 'Python', 'AI Product', '["Python","Django","React"]'::jsonb, 'https://github.com/Rizin4/Dr.Assist', null, 4),
  ('Food Order', 'REST API Backend', 'Clean backend for menu management, order handling, and service-layer business logic.', 'Java', 'Backend API', '["Java","Spring Boot","Maven"]'::jsonb, 'https://github.com/Rizin4/Food-Order-backend', null, 5)
) as v
where not exists (select 1 from projects);

insert into certifications (name, issuer)
select * from (values
  ('Google AI Essentials', 'Google'),
  ('Python (Basics)', 'HackerRank')
) as v
where not exists (select 1 from certifications);

insert into posts (title, slug, excerpt, content, tags_json, published_at, is_published)
select * from (values
  ('What building real software taught me', 'building-real-software', 'Moving from tutorials to deployed systems changes the questions you ask.', '## Shipping changes everything

A deployed project makes architecture tangible. Reliability, cleanup jobs, security and feedback stop being abstract ideas.

```python
def build_for_reality(idea):
    return ship(learn(iterate(idea)))
```

The most useful habit I have built is finishing small systems end to end.', '["Engineering","Learning"]'::jsonb, '2026-01-18'::timestamptz, true)
) as v
where not exists (select 1 from posts);

commit;

-- Makes the new columns visible to the site straight away.
notify pgrst, 'reload schema';
