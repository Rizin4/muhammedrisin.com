-- Run this file if you already applied the original schema.sql.
alter table projects add column if not exists subtitle text;
alter table projects add column if not exists language text;
alter table projects add column if not exists project_type text;
alter table projects add column if not exists live_url text;

create table if not exists site_settings (
  id bigint primary key default 1,
  resume_enabled boolean not null default true,
  certifications_enabled boolean not null default true,
  blog_enabled boolean not null default true,
  constraint one_settings_row check (id = 1)
);
alter table site_settings add column if not exists certifications_enabled boolean not null default true;
alter table site_settings add column if not exists blog_enabled boolean not null default true;
alter table site_settings enable row level security;
drop policy if exists "public read settings" on site_settings;
drop policy if exists "admin settings" on site_settings;
create policy "public read settings" on site_settings for select using (true);
create policy "admin settings" on site_settings for all to authenticated using ((auth.jwt() ->> 'email') = 'muhammedrisin9207@gmail.com') with check ((auth.jwt() ->> 'email') = 'muhammedrisin9207@gmail.com');
insert into site_settings (id, resume_enabled, certifications_enabled, blog_enabled)
values (1, true, true, true)
on conflict (id) do update
set certifications_enabled = coalesce(site_settings.certifications_enabled, excluded.certifications_enabled),
    blog_enabled = coalesce(site_settings.blog_enabled, excluded.blog_enabled);

drop policy if exists "admin profile" on profile;
drop policy if exists "admin skills" on skills;
drop policy if exists "admin experience" on experience;
drop policy if exists "admin projects" on projects;
drop policy if exists "admin certifications" on certifications;
drop policy if exists "admin posts" on posts;
drop policy if exists "admin messages" on contact_messages;
drop policy if exists "admin resumes" on resume_files;
create policy "admin profile" on profile for all to authenticated using ((auth.jwt() ->> 'email') = 'muhammedrisin9207@gmail.com') with check ((auth.jwt() ->> 'email') = 'muhammedrisin9207@gmail.com');
create policy "admin skills" on skills for all to authenticated using ((auth.jwt() ->> 'email') = 'muhammedrisin9207@gmail.com') with check ((auth.jwt() ->> 'email') = 'muhammedrisin9207@gmail.com');
create policy "admin experience" on experience for all to authenticated using ((auth.jwt() ->> 'email') = 'muhammedrisin9207@gmail.com') with check ((auth.jwt() ->> 'email') = 'muhammedrisin9207@gmail.com');
create policy "admin projects" on projects for all to authenticated using ((auth.jwt() ->> 'email') = 'muhammedrisin9207@gmail.com') with check ((auth.jwt() ->> 'email') = 'muhammedrisin9207@gmail.com');
create policy "admin certifications" on certifications for all to authenticated using ((auth.jwt() ->> 'email') = 'muhammedrisin9207@gmail.com') with check ((auth.jwt() ->> 'email') = 'muhammedrisin9207@gmail.com');
create policy "admin posts" on posts for all to authenticated using ((auth.jwt() ->> 'email') = 'muhammedrisin9207@gmail.com') with check ((auth.jwt() ->> 'email') = 'muhammedrisin9207@gmail.com');
create policy "admin messages" on contact_messages for all to authenticated using ((auth.jwt() ->> 'email') = 'muhammedrisin9207@gmail.com') with check ((auth.jwt() ->> 'email') = 'muhammedrisin9207@gmail.com');
create policy "admin resumes" on resume_files for all to authenticated using ((auth.jwt() ->> 'email') = 'muhammedrisin9207@gmail.com') with check ((auth.jwt() ->> 'email') = 'muhammedrisin9207@gmail.com');

insert into storage.buckets (id, name, public)
values ('portfolio', 'portfolio', true) on conflict do nothing;
drop policy if exists "public portfolio files" on storage.objects;
drop policy if exists "admin uploads portfolio files" on storage.objects;
drop policy if exists "admin updates portfolio files" on storage.objects;
drop policy if exists "admin deletes portfolio files" on storage.objects;
create policy "public portfolio files" on storage.objects for select using (bucket_id = 'portfolio');
create policy "admin uploads portfolio files" on storage.objects for insert to authenticated with check (bucket_id = 'portfolio' and (auth.jwt() ->> 'email') = 'muhammedrisin9207@gmail.com');
create policy "admin updates portfolio files" on storage.objects for update to authenticated using (bucket_id = 'portfolio' and (auth.jwt() ->> 'email') = 'muhammedrisin9207@gmail.com') with check (bucket_id = 'portfolio' and (auth.jwt() ->> 'email') = 'muhammedrisin9207@gmail.com');
create policy "admin deletes portfolio files" on storage.objects for delete to authenticated using (bucket_id = 'portfolio' and (auth.jwt() ->> 'email') = 'muhammedrisin9207@gmail.com');
