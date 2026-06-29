-- Run this file if you already applied the original schema.sql.
alter table projects add column if not exists subtitle text;
alter table projects add column if not exists language text;
alter table projects add column if not exists project_type text;
alter table projects add column if not exists live_url text;

create table if not exists site_settings (
  id bigint primary key default 1,
  resume_enabled boolean not null default true,
  constraint one_settings_row check (id = 1)
);
alter table site_settings enable row level security;
drop policy if exists "public read settings" on site_settings;
drop policy if exists "admin settings" on site_settings;
create policy "public read settings" on site_settings for select using (true);
create policy "admin settings" on site_settings for all to authenticated using (true) with check (true);
insert into site_settings (id, resume_enabled) values (1, true) on conflict do nothing;

insert into storage.buckets (id, name, public)
values ('portfolio', 'portfolio', true) on conflict do nothing;
drop policy if exists "public portfolio files" on storage.objects;
drop policy if exists "admin uploads portfolio files" on storage.objects;
drop policy if exists "admin updates portfolio files" on storage.objects;
create policy "public portfolio files" on storage.objects for select using (bucket_id = 'portfolio');
create policy "admin uploads portfolio files" on storage.objects for insert to authenticated with check (bucket_id = 'portfolio');
create policy "admin updates portfolio files" on storage.objects for update to authenticated using (bucket_id = 'portfolio');
