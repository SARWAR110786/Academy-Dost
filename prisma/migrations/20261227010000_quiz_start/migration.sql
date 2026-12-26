-- When a student started a quiz, and the answers so far. The time is counted from here, not from the page.
create table "QuizStart" (
  "quizId" text not null references "Quiz"(id) on delete cascade,
  "studentId" text not null references "Student"(id) on delete cascade,
  "instituteId" text not null default current_setting('app.institute_id', true) references "Institute"(id) on delete cascade,
  "startedAt" timestamp(3) not null default now(),
  answers jsonb,
  leaves integer not null default 0,
  primary key ("quizId", "studentId")
);
create index "QuizStart_studentId_idx" on "QuizStart"("studentId");
create index "QuizStart_instituteId_idx" on "QuizStart"("instituteId");
alter table "QuizStart" add constraint "QuizStart_quizId_same_institute" foreign key ("instituteId", "quizId") references "Quiz"("instituteId", id) deferrable initially deferred;
alter table "QuizStart" add constraint "QuizStart_studentId_same_institute" foreign key ("instituteId", "studentId") references "Student"("instituteId", id) deferrable initially deferred;
grant select, insert, update, delete on "QuizStart" to academydost_app;
grant select on "QuizStart" to academydost_backup;
alter table "QuizStart" enable row level security;
alter table "QuizStart" force row level security;
create policy own_institute on "QuizStart" to academydost_app using ("instituteId" = (select nullif(current_setting('app.institute_id', true), ''))) with check ("instituteId" = (select nullif(current_setting('app.institute_id', true), '')));
create policy backup_reads on "QuizStart" for select to academydost_backup using (true);
do $$ begin
  revoke all on "QuizStart" from anon, authenticated;
exception when undefined_object then null; end $$;
