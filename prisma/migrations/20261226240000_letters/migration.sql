-- Letters to employees: offer, appointment, experience and warning.
create table "Letter" (
  id text primary key,
  "instituteId" text not null default current_setting('app.institute_id', true) references "Institute"(id) on delete cascade,
  "staffId" text references "Staff"(id) on delete set null,
  kind text not null check (kind in ('OFFER','APPOINTMENT','EXPERIENCE','WARNING')),
  "refNo" text not null,
  date timestamp(3) not null,
  "toTitle" text not null default '', "toName" text not null, job text not null default '',
  subject text not null, body text not null,
  "signName" text not null, "signJob" text not null default '',
  details jsonb,
  "createdAt" timestamp(3) not null default now(), "updatedAt" timestamp(3) not null
);
create unique index "Letter_instituteId_refNo_key" on "Letter"("instituteId", "refNo");
create index "Letter_instituteId_date_idx" on "Letter"("instituteId", date);
create index "Letter_staffId_idx" on "Letter"("staffId");
alter table "Letter" add constraint "Letter_staffId_same_institute" foreign key ("instituteId", "staffId") references "Staff"("instituteId", id) deferrable initially deferred;

-- An institute's own letterhead: one page as PDF or JPG. Without it the portal draws one.
create table "Letterhead" (
  "instituteId" text primary key default current_setting('app.institute_id', true) references "Institute"(id) on delete cascade,
  data bytea not null check (octet_length(data) <= 4000000),
  type text not null check (type in ('pdf','jpg')),
  "fileName" text not null default '',
  "useOwn" boolean not null default true,
  "topCm" double precision not null default 5 check ("topCm" between 1 and 15),
  "bottomCm" double precision not null default 3 check ("bottomCm" between 1 and 10),
  "updatedAt" timestamp(3) not null
);

do $$
declare t text;
begin
  foreach t in array array['Letter','Letterhead'] loop
    execute format('grant select, insert, update, delete on %I to academydost_app', t);
    execute format('grant select on %I to academydost_backup', t);
    execute format('alter table %I enable row level security', t);
    execute format('alter table %I force row level security', t);
    execute format($p$create policy own_institute on %I to academydost_app using ("instituteId" = (select nullif(current_setting('app.institute_id', true), ''))) with check ("instituteId" = (select nullif(current_setting('app.institute_id', true), '')))$p$, t);
    execute format('create policy backup_reads on %I for select to academydost_backup using (true)', t);
  end loop;
end $$;
do $$ begin
  revoke all on "Letter", "Letterhead" from anon, authenticated;
exception when undefined_object then null; end $$;
