-- Staff logins with limits: one new table. A row here limits an office login; the owner has none.
create table "StaffLogin" (
  "userId" text primary key references "User"(id) on delete cascade,
  "instituteId" text not null default current_setting('app.institute_id', true) references "Institute"(id) on delete cascade,
  job text not null default '',
  areas text[] not null default '{}',
  "mayDelete" boolean not null default false,
  "createdAt" timestamp(3) not null default now()
);
create index "StaffLogin_instituteId_idx" on "StaffLogin"("instituteId");
alter table "StaffLogin" add constraint "StaffLogin_userId_same_institute" foreign key ("instituteId", "userId") references "User"("instituteId", id) deferrable initially deferred;
grant select, insert, update, delete on "StaffLogin" to academydost_app;
grant select on "StaffLogin" to academydost_backup;
alter table "StaffLogin" enable row level security;
alter table "StaffLogin" force row level security;
create policy own_institute on "StaffLogin" to academydost_app using ("instituteId" = (select nullif(current_setting('app.institute_id', true), ''))) with check ("instituteId" = (select nullif(current_setting('app.institute_id', true), '')));
-- The login check reads the limits together with the account, before the institute is known.
create policy sign_in on "StaffLogin" for select to academydost_app using ("userId" = (select nullif(current_setting('app.login_id', true), '')));
create policy backup_reads on "StaffLogin" for select to academydost_backup using (true);
do $$ begin revoke all on "StaffLogin" from anon, authenticated; exception when undefined_object then null; end $$;
