-- Cards and certificates: four new tables. Nothing that exists is changed.
create table "StudentPhoto" (
  "studentId" text primary key references "Student"(id) on delete cascade,
  "instituteId" text not null default current_setting('app.institute_id', true) references "Institute"(id) on delete cascade,
  data bytea not null,
  "updatedAt" timestamp(3) not null default now()
);
create table "CardStyle" (
  "instituteId" text not null default current_setting('app.institute_id', true) references "Institute"(id) on delete cascade,
  kind text not null,
  look jsonb not null,
  primary key ("instituteId", kind)
);
create table "CardSign" (
  id text primary key,
  "instituteId" text not null default current_setting('app.institute_id', true) references "Institute"(id) on delete cascade,
  name text not null default '',
  job text not null default '',
  data bytea,
  "createdAt" timestamp(3) not null default now()
);
create table "IssuedCard" (
  id text primary key,
  "instituteId" text not null default current_setting('app.institute_id', true) references "Institute"(id) on delete cascade,
  "studentId" text not null references "Student"(id) on delete cascade,
  kind text not null,
  certificate boolean not null,
  title text not null,
  look jsonb not null,
  facts jsonb not null,
  date timestamp(3) not null,
  batch text not null,
  "signId" text references "CardSign"(id) on delete set null,
  "createdAt" timestamp(3) not null default now()
);
create index "IssuedCard_studentId_idx" on "IssuedCard"("studentId");
create index "IssuedCard_batch_idx" on "IssuedCard"(batch);
create index "IssuedCard_instituteId_createdAt_idx" on "IssuedCard"("instituteId", "createdAt");
create index "StudentPhoto_instituteId_idx" on "StudentPhoto"("instituteId");
create index "CardSign_instituteId_createdAt_idx" on "CardSign"("instituteId", "createdAt");
alter table "CardSign" add constraint "CardSign_instituteId_id_key" unique ("instituteId", id);
alter table "StudentPhoto" add constraint "StudentPhoto_studentId_same_institute" foreign key ("instituteId", "studentId") references "Student"("instituteId", id) deferrable initially deferred;
alter table "IssuedCard" add constraint "IssuedCard_studentId_same_institute" foreign key ("instituteId", "studentId") references "Student"("instituteId", id) deferrable initially deferred;
alter table "IssuedCard" add constraint "IssuedCard_signId_same_institute" foreign key ("instituteId", "signId") references "CardSign"("instituteId", id) deferrable initially deferred;

grant select, insert, update, delete on "StudentPhoto" to academydost_app;
grant select on "StudentPhoto" to academydost_backup;
alter table "StudentPhoto" enable row level security;
alter table "StudentPhoto" force row level security;
create policy own_institute on "StudentPhoto" to academydost_app using ("instituteId" = (select nullif(current_setting('app.institute_id', true), ''))) with check ("instituteId" = (select nullif(current_setting('app.institute_id', true), '')));
create policy backup_reads on "StudentPhoto" for select to academydost_backup using (true);
do $$ begin revoke all on "StudentPhoto" from anon, authenticated; exception when undefined_object then null; end $$;

grant select, insert, update, delete on "CardStyle" to academydost_app;
grant select on "CardStyle" to academydost_backup;
alter table "CardStyle" enable row level security;
alter table "CardStyle" force row level security;
create policy own_institute on "CardStyle" to academydost_app using ("instituteId" = (select nullif(current_setting('app.institute_id', true), ''))) with check ("instituteId" = (select nullif(current_setting('app.institute_id', true), '')));
create policy backup_reads on "CardStyle" for select to academydost_backup using (true);
do $$ begin revoke all on "CardStyle" from anon, authenticated; exception when undefined_object then null; end $$;

grant select, insert, update, delete on "CardSign" to academydost_app;
grant select on "CardSign" to academydost_backup;
alter table "CardSign" enable row level security;
alter table "CardSign" force row level security;
create policy own_institute on "CardSign" to academydost_app using ("instituteId" = (select nullif(current_setting('app.institute_id', true), ''))) with check ("instituteId" = (select nullif(current_setting('app.institute_id', true), '')));
create policy backup_reads on "CardSign" for select to academydost_backup using (true);
do $$ begin revoke all on "CardSign" from anon, authenticated; exception when undefined_object then null; end $$;

grant select, insert, update, delete on "IssuedCard" to academydost_app;
grant select on "IssuedCard" to academydost_backup;
alter table "IssuedCard" enable row level security;
alter table "IssuedCard" force row level security;
create policy own_institute on "IssuedCard" to academydost_app using ("instituteId" = (select nullif(current_setting('app.institute_id', true), ''))) with check ("instituteId" = (select nullif(current_setting('app.institute_id', true), '')));
create policy backup_reads on "IssuedCard" for select to academydost_backup using (true);
do $$ begin revoke all on "IssuedCard" from anon, authenticated; exception when undefined_object then null; end $$;
