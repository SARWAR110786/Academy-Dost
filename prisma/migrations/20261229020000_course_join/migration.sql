-- "Join courses": a batch remembers the course it came from, so the join can be undone for 30 days.
alter table "Batch" add column "joinedFromId" text, add column "joinedAt" timestamp(3), add column "joinUndo" jsonb;
alter table "Batch" add constraint "Batch_joined_same_institute" foreign key ("instituteId", "joinedFromId") references "Course"("instituteId", id) on delete restrict;
create index "Batch_joinedFromId_idx" on "Batch"("joinedFromId");
