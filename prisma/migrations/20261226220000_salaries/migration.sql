-- Everybody who is paid by the institute: teachers and other employees.
create table "Staff" (
  id text primary key,
  "instituteId" text not null default current_setting('app.institute_id', true) references "Institute"(id) on delete cascade,
  "teacherId" text references "Teacher"(id) on delete set null,
  name text not null,
  job text not null default '',
  phone text,
  active boolean not null default true,
  "payFixed" double precision, "payPercent" double precision, "payPerStudent" double precision, "payProfit" double precision,
  "countAllStudents" boolean not null default false,
  "createdAt" timestamp(3) not null default now(),
  "updatedAt" timestamp(3) not null,
  check ("payFixed" >= 0 and "payPerStudent" >= 0 and "payPercent" between 0 and 100 and "payProfit" between 0 and 100)
);
create unique index "Staff_teacherId_key" on "Staff"("teacherId");
create unique index "Staff_instituteId_id_key" on "Staff"("instituteId", id);

-- One person in one month. Before the approval only the changes by hand are here; after it, everything is fixed.
create table "Salary" (
  id text primary key,
  "instituteId" text not null default current_setting('app.institute_id', true) references "Institute"(id) on delete cascade,
  "staffId" text not null references "Staff"(id) on delete restrict,
  month integer not null check (month between 1 and 12), year integer not null,
  bonus double precision not null default 0 check (bonus >= 0), advance double precision not null default 0 check (advance >= 0), deduction double precision not null default 0 check (deduction >= 0),
  note text, lines jsonb, name text, job text, earned double precision, net double precision,
  "approvedAt" timestamp(3), "approvedBy" text,
  paid double precision not null default 0, "paidAt" timestamp(3), "paidMethod" text,
  "createdAt" timestamp(3) not null default now(), "updatedAt" timestamp(3) not null
);
create unique index "Salary_staffId_year_month_key" on "Salary"("staffId", year, month);
create index "Salary_instituteId_year_month_idx" on "Salary"("instituteId", year, month);

alter table "Staff" add constraint "Staff_teacherId_same_institute" foreign key ("instituteId", "teacherId") references "Teacher"("instituteId", id) deferrable initially deferred;
alter table "Salary" add constraint "Salary_staffId_same_institute" foreign key ("instituteId", "staffId") references "Staff"("instituteId", id) deferrable initially deferred;

-- An approved salary stays as it is. Only the payment may still be written down.
create function keep_approved_salary() returns trigger language plpgsql set search_path = '' as $$
begin
  if old."approvedAt" is null then return coalesce(new, old); end if;
  if tg_op = 'DELETE' then
    if exists (select 1 from public."Institute" i where i.id = old."instituteId") then raise exception 'approved salary is locked' using errcode = 'check_violation'; end if;
    return old;
  end if;
  if (new.bonus, new.advance, new.deduction, new.lines, new.earned, new.net, new."approvedAt", new."staffId", new.month, new.year) is distinct from (old.bonus, old.advance, old.deduction, old.lines, old.earned, old.net, old."approvedAt", old."staffId", old.month, old.year) then
    raise exception 'approved salary is locked' using errcode = 'check_violation';
  end if;
  return new;
end $$;
create trigger keep_approved_salary before update or delete on "Salary" for each row execute function keep_approved_salary();

-- The salaries of a month are one expense. It is made by the approval and cannot be made twice.
alter table "Expense" add column "salaryMonth" text;
create unique index "Expense_instituteId_salaryMonth_key" on "Expense"("instituteId", "salaryMonth");

-- The course a fee was for, so a teacher's share stays right when the student changes the course later.
alter table "Challan" add column "courseId" text;
update "Challan" c set "courseId" = s."courseId" from "Student" s where s.id = c."studentId";
create function challan_course() returns trigger language plpgsql set search_path = '' as $$
begin
  if new."courseId" is null then select s."courseId" into new."courseId" from public."Student" s where s.id = new."studentId"; end if;
  return new;
end $$;
create trigger challan_course before insert on "Challan" for each row execute function challan_course();

do $$
declare t text;
begin
  foreach t in array array['Staff','Salary'] loop
    execute format('grant select, insert, update, delete on %I to academydost_app', t);
    execute format('grant select on %I to academydost_backup', t);
    execute format('alter table %I enable row level security', t);
    execute format('alter table %I force row level security', t);
    execute format($p$create policy own_institute on %I to academydost_app using ("instituteId" = (select nullif(current_setting('app.institute_id', true), ''))) with check ("instituteId" = (select nullif(current_setting('app.institute_id', true), '')))$p$, t);
    execute format('create policy backup_reads on %I for select to academydost_backup using (true)', t);
  end loop;
end $$;
do $$ begin
  revoke all on "Staff", "Salary" from anon, authenticated;
exception when undefined_object then null; end $$;
