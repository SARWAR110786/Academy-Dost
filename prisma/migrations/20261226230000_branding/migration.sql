-- The institute's own look: logo, colour and a few words for its website.
alter table "Setting" add column "siteAbout" text, add column "siteColor" text check ("siteColor" ~ '^#[0-9a-f]{6}$');
-- True when name.theskilltek.com was connected on the hosting.
alter table "Institute" add column "addressLive" boolean not null default false;
create table "Logo" (
  "instituteId" text primary key default current_setting('app.institute_id', true) references "Institute"(id) on delete cascade,
  data bytea not null check (octet_length(data) <= 1000000),
  "updatedAt" timestamp(3) not null
);
grant select, insert, update, delete on "Logo" to academydost_app;
grant select on "Logo" to academydost_backup;
alter table "Logo" enable row level security;
alter table "Logo" force row level security;
create policy own_institute on "Logo" to academydost_app using ("instituteId" = (select nullif(current_setting('app.institute_id', true), ''))) with check ("instituteId" = (select nullif(current_setting('app.institute_id', true), '')));
create policy backup_reads on "Logo" for select to academydost_backup using (true);
do $$ begin
  revoke all on "Logo" from anon, authenticated;
exception when undefined_object then null; end $$;
