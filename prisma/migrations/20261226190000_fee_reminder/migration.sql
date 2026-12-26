-- When the office last sent this student a fee reminder on WhatsApp.
alter table "Student" add column "feeRemindedAt" timestamp(3);
