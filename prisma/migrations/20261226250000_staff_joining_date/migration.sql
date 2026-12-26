-- The day an employee joined. Empty for teachers whose own record has it.
alter table "Staff" add column "joiningDate" timestamp(3);
