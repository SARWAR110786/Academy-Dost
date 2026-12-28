-- A notice can be for one batch only (its students and its teacher). Empty for every old notice: they stay for everyone.
alter table "Notice" add column "batchId" text;
alter table "Notice" add constraint "Notice_batch_same_institute" foreign key ("instituteId", "batchId") references "Batch"("instituteId", id) on delete restrict;
create index "Notice_batchId_idx" on "Notice"("batchId");
