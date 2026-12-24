-- Each institute has its own short code, the first part of its roll numbers: CA-26-001-01.
alter table "Institute" add column code text;
update "Institute" set code = translate(upper(substr(md5(id), 1, 4)), '0123456789', 'GHIJKLMNOP');
alter table "Institute" alter column code set not null;
alter table "Institute" add constraint "Institute_code_check" check (code ~ '^[A-Z]{2,4}$');
create unique index "Institute_code_key" on "Institute" (code);

-- After the first student the code stays, so a roll number never changes its meaning.
create function keep_institute_code() returns trigger language plpgsql set search_path = public as $$
begin
  if new.code is distinct from old.code and exists (select 1 from "Student" s where s."instituteId" = old.id) then
    raise exception 'institute code is locked' using errcode = 'check_violation';
  end if;
  return new;
end $$;
create trigger keep_institute_code before update of code on "Institute" for each row execute function keep_institute_code();

-- The person who runs Academy Dost. Not a user of any institute.
create table "Owner" (
  "id" text not null,
  "name" text not null,
  "email" text,
  "password" text,
  "setupHash" text,
  "setupUntil" timestamp(3),
  "createdAt" timestamp(3) not null default now(),
  "updatedAt" timestamp(3) not null default now(),
  constraint "Owner_pkey" primary key (id)
);
create unique index "Owner_email_key" on "Owner" (email);
alter table "Owner" enable row level security;
do $$ begin
  revoke all on "Owner" from anon, authenticated;
exception when undefined_object then null; end $$;

-- The owner page uses its own database role. It manages institutes and their admin logins, and it can count students,
-- but it cannot read a student, a teacher, a fee or a result. The portal's role cannot see the owner at all.
do $$ begin create role academydost_owner nologin; exception when duplicate_object then null; end $$;
grant usage on schema public to academydost_owner;
grant select, update on "Owner" to academydost_owner;
grant select, insert, update on "Institute" to academydost_owner;
grant select, insert, delete on "InstitutePayment" to academydost_owner;
grant insert on "Setting" to academydost_owner;
grant insert on "User" to academydost_owner;
grant select (id, "instituteId", name, email, role, status, "createdAt"), update (password, "updatedAt") on "User" to academydost_owner;
grant select ("instituteId", status) on "Student" to academydost_owner;

create policy owner on "Owner" to academydost_owner using (true) with check (true);
create policy owner on "Institute" to academydost_owner using (true) with check (true);
create policy owner on "InstitutePayment" to academydost_owner using (true) with check (true);
create policy owner_opens on "Setting" for insert to academydost_owner with check (true);
create policy owner_admins on "User" to academydost_owner using (role = 'ADMIN') with check (role = 'ADMIN');
create policy owner_counts on "Student" for select to academydost_owner using (true);
