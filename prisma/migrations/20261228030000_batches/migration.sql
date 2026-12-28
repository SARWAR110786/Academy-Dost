-- Course batches: Course -> Batch -> Students. Three new tables, and an empty batch column on the records that belong to a batch.
create type "BatchStatus" as enum ('ACTIVE', 'COMPLETED');

create table "Batch" (
  id text primary key,
  "instituteId" text not null default current_setting('app.institute_id', true) references "Institute"(id) on delete cascade,
  "courseId" text not null,
  name text not null,
  days text[] not null default '{}',
  "startTime" text,
  "endTime" text,
  room text,
  "startDate" timestamp(3),
  "endDate" timestamp(3),
  seats integer check (seats is null or seats > 0),
  fee double precision check (fee is null or fee >= 0),
  status "BatchStatus" not null default 'ACTIVE',
  "createdAt" timestamp(3) not null default now(),
  "updatedAt" timestamp(3) not null default now(),
  unique ("instituteId", id),
  foreign key ("instituteId", "courseId") references "Course"("instituteId", id) on delete restrict
);
create index "Batch_courseId_idx" on "Batch"("courseId");
create index "Batch_instituteId_idx" on "Batch"("instituteId");

create table "BatchStudent" (
  id text primary key,
  "instituteId" text not null default current_setting('app.institute_id', true) references "Institute"(id) on delete cascade,
  "batchId" text not null,
  "studentId" text not null,
  "joinedAt" timestamp(3) not null default now(),
  "leftAt" timestamp(3),
  fee double precision check (fee is null or fee >= 0),
  check ("leftAt" is null or "leftAt" >= "joinedAt"),
  foreign key ("instituteId", "batchId") references "Batch"("instituteId", id) on delete restrict,
  foreign key ("instituteId", "studentId") references "Student"("instituteId", id) on delete cascade
);
create index "BatchStudent_batchId_idx" on "BatchStudent"("batchId");
create index "BatchStudent_studentId_idx" on "BatchStudent"("studentId");
create index "BatchStudent_instituteId_idx" on "BatchStudent"("instituteId");
-- A student is in a batch only once at a time.
create unique index "BatchStudent_open" on "BatchStudent"("batchId", "studentId") where "leftAt" is null;

create table "BatchTeacher" (
  id text primary key,
  "instituteId" text not null default current_setting('app.institute_id', true) references "Institute"(id) on delete cascade,
  "batchId" text not null,
  "teacherId" text not null,
  "fromDate" timestamp(3) not null default now(),
  "toDate" timestamp(3),
  check ("toDate" is null or "toDate" >= "fromDate"),
  foreign key ("instituteId", "batchId") references "Batch"("instituteId", id) on delete restrict,
  foreign key ("instituteId", "teacherId") references "Teacher"("instituteId", id) on delete cascade
);
create index "BatchTeacher_batchId_idx" on "BatchTeacher"("batchId");
create index "BatchTeacher_teacherId_idx" on "BatchTeacher"("teacherId");
create index "BatchTeacher_instituteId_idx" on "BatchTeacher"("instituteId");
-- One teacher at a time for a batch.
create unique index "BatchTeacher_open" on "BatchTeacher"("batchId") where "toDate" is null;

-- The records that belong to a batch. Empty for old records and for work set for all batches of a course.
do $$ declare t text; begin
  foreach t in array array['Attendance', 'Quiz', 'Assignment', 'Assessment', 'Challan'] loop
    execute format('alter table %I add column "batchId" text', t);
    execute format('alter table %I add constraint %I foreign key ("instituteId", "batchId") references "Batch"("instituteId", id) on delete restrict', t, t || '_batch_same_institute');
    execute format('create index %I on %I ("batchId")', t || '_batchId_idx', t);
  end loop;
end $$;

-- A student in two batches is marked in each: one attendance per student, day and batch. Old rows (empty batch) stay one per day.
alter table "Attendance" drop constraint if exists "Attendance_studentId_date_key";
drop index if exists "Attendance_studentId_date_key";
create unique index "Attendance_student_date_batch" on "Attendance"("studentId", date, "batchId") nulls not distinct;

-- Every course gets its first batch, with its students and teacher of today. Old records are not changed.
-- Every Main batch starts running, also for a course that is switched off: its students may still be active.
insert into "Batch" (id, "instituteId", "courseId", name, "startDate", "endDate")
  select 'b_' || c.id, c."instituteId", c.id, 'Main batch', c."startDate", c."endDate" from "Course" c;
insert into "BatchStudent" (id, "instituteId", "batchId", "studentId", "joinedAt", "leftAt")
  -- Joined on the admission day, or on the first day with attendance if that is earlier, so old attendance shows in the batch.
  select 'bs_' || s.id, s."instituteId", 'b_' || s."courseId", s.id,
    least(s."admissionDate", coalesce((select min(a.date) from "Attendance" a where a."studentId" = s.id), s."admissionDate")),
    case when s."exitReason" is null then null else greatest(s."admissionDate", now()) end
  from "Student" s where s."courseId" is not null;
insert into "BatchTeacher" (id, "instituteId", "batchId", "teacherId", "fromDate")
  select 'bt_' || c.id, c."instituteId", 'b_' || c.id, c."teacherId", c."createdAt" from "Course" c where c."teacherId" is not null;

-- Each institute sees only its own rows.
do $$ declare t text; begin
  foreach t in array array['Batch', 'BatchStudent', 'BatchTeacher'] loop
    execute format('grant select, insert, update, delete on %I to academydost_app', t);
    execute format('grant select on %I to academydost_backup', t);
    execute format('alter table %I enable row level security', t);
    execute format('alter table %I force row level security', t);
    execute format($p$create policy own_institute on %I to academydost_app using ("instituteId" = (select nullif(current_setting('app.institute_id', true), ''))) with check ("instituteId" = (select nullif(current_setting('app.institute_id', true), '')))$p$, t);
    execute format('create policy backup_reads on %I for select to academydost_backup using (true)', t);
    begin execute format('revoke all on %I from anon, authenticated', t); exception when undefined_object then null; end;
  end loop;
end $$;

-- Keeps batches in step however a course or student is saved (forms, imports, admissions).
create or replace function batch_place(p_student text, p_course text, p_institute text) returns void language plpgsql as $$
declare b text;
begin
  if p_course is null then return; end if;
  if exists (select 1 from "BatchStudent" m join "Batch" x on x.id = m."batchId" where m."studentId" = p_student and m."leftAt" is null and x."courseId" = p_course) then return; end if;
  -- The first running batch with a free seat; if all are full, the first running one; the office can move the student later.
  select x.id into b from "Batch" x where x."courseId" = p_course and x.status = 'ACTIVE'
    order by (x.seats is not null and (select count(*) from "BatchStudent" m where m."batchId" = x.id and m."leftAt" is null) >= x.seats), x."createdAt" limit 1;
  if b is null then select x.id into b from "Batch" x where x."courseId" = p_course order by x."createdAt" limit 1; end if;
  if b is null then return; end if;
  insert into "BatchStudent" (id, "instituteId", "batchId", "studentId") values (gen_random_uuid()::text, p_institute, b, p_student);
end $$;

create or replace function batch_course_added() returns trigger language plpgsql as $$
begin
  insert into "Batch" (id, "instituteId", "courseId", name, "startDate", "endDate") values ('b_' || new.id, new."instituteId", new.id, 'Main batch', new."startDate", new."endDate");
  if new."teacherId" is not null then
    insert into "BatchTeacher" (id, "instituteId", "batchId", "teacherId") values (gen_random_uuid()::text, new."instituteId", 'b_' || new.id, new."teacherId");
  end if;
  return new;
end $$;
create trigger batch_course_added after insert on "Course" for each row execute function batch_course_added();

create or replace function batch_course_teacher() returns trigger language plpgsql as $$
declare b text;
begin
  if new."teacherId" is not distinct from old."teacherId" then return new; end if;
  -- Only a course with one running batch: with several, teachers are given per batch.
  if (select count(*) from "Batch" x where x."courseId" = new.id and x.status = 'ACTIVE') <> 1 then return new; end if;
  select x.id into b from "Batch" x where x."courseId" = new.id and x.status = 'ACTIVE';
  if exists (select 1 from "BatchTeacher" t where t."batchId" = b and t."toDate" is null and t."teacherId" is not distinct from new."teacherId") then return new; end if;
  update "BatchTeacher" set "toDate" = greatest("fromDate", now()) where "batchId" = b and "toDate" is null;
  if new."teacherId" is not null then
    insert into "BatchTeacher" (id, "instituteId", "batchId", "teacherId") values (gen_random_uuid()::text, new."instituteId", b, new."teacherId");
  end if;
  return new;
end $$;
create trigger batch_course_teacher after update of "teacherId" on "Course" for each row execute function batch_course_teacher();

create or replace function batch_student_saved() returns trigger language plpgsql as $$
begin
  if tg_op = 'INSERT' then
    if new."exitReason" is null then perform batch_place(new.id, new."courseId", new."instituteId"); end if;
    return new;
  end if;
  -- A new course: the batches of the old course end today; old records stay with them.
  if new."courseId" is distinct from old."courseId" then
    update "BatchStudent" m set "leftAt" = greatest(m."joinedAt", now()) from "Batch" x
      where x.id = m."batchId" and m."studentId" = new.id and m."leftAt" is null and x."courseId" is not distinct from old."courseId";
  end if;
  -- Leaving the institute (dropout, passout) ends every batch. Inactive is only a short login block and keeps the batch.
  if new."exitReason" is not null then
    update "BatchStudent" set "leftAt" = greatest("joinedAt", now()) where "studentId" = new.id and "leftAt" is null;
  else
    perform batch_place(new.id, new."courseId", new."instituteId");
  end if;
  return new;
end $$;
create trigger batch_student_added after insert on "Student" for each row execute function batch_student_saved();
create trigger batch_student_changed after update of "courseId", "exitReason" on "Student" for each row execute function batch_student_saved();
