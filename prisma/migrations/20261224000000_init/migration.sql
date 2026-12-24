-- Academy Dost: the whole database. One database for all institutes; row level security keeps them apart.

create type "AssessmentMarkStatus" as enum ('MARKED','ABSENT','NOT_SUBMITTED');
create type "AssignStatus" as enum ('DRAFT','ASSIGNED');
create type "AttendanceStatus" as enum ('PRESENT','ABSENT');
create type "ChallanStatus" as enum ('UNPAID','PARTIAL','PAID');
create type "EnquiryStatus" as enum ('NEW','CONTACTED','ADMITTED','CLOSED');
create type "InstituteStatus" as enum ('TRIAL','ACTIVE','SUSPENDED');
create type "NoticeTarget" as enum ('ALL','TEACHERS','STUDENTS');
create type "QuizStatus" as enum ('DRAFT','ASSIGNED');
create type "Role" as enum ('ADMIN','TEACHER','STUDENT');
create type "StudentExitReason" as enum ('DROPOUT','PASSOUT');
create type "UserStatus" as enum ('ACTIVE','INACTIVE');

create table "Plan" (
  "id" text not null,
  "name" text not null,
  "maxStudents" integer,
  "monthlyPrice" double precision,
  "active" boolean not null default true,
  "position" integer not null default 0,
  "createdAt" timestamp(3) not null default now(),
  constraint "Plan_name_key" UNIQUE (name),
  constraint "Plan_pkey" PRIMARY KEY (id)
);
create table "Institute" (
  "id" text not null,
  "name" text not null,
  "slug" text not null,
  "city" text,
  "phone" text,
  "status" "InstituteStatus" not null default 'TRIAL'::"InstituteStatus",
  "trialEndsAt" timestamp(3),
  "planId" text,
  "studentLimit" integer,
  "createdAt" timestamp(3) not null default now(),
  "updatedAt" timestamp(3) not null,
  constraint "Institute_slug_key" UNIQUE (slug),
  constraint "Institute_pkey" PRIMARY KEY (id),
  constraint "Institute_slug_form" CHECK ((slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'))
);
create table "ActivityLog" (
  "id" text not null,
  "instituteId" text not null default current_setting('app.institute_id', true),
  "createdAt" timestamp(3) not null default now(),
  "userId" text not null,
  "userName" text not null,
  "userRole" text not null,
  "area" text not null,
  "action" text not null,
  "subject" text not null,
  "detail" text,
  "removed" boolean not null default false,
  "amount" double precision,
  constraint "ActivityLog_pkey" PRIMARY KEY (id)
);
create table "Assessment" (
  "id" text not null,
  "instituteId" text not null default current_setting('app.institute_id', true),
  "title" text not null,
  "type" text not null,
  "description" text,
  "courseId" text not null,
  "totalMarks" double precision not null,
  "date" timestamp(3) not null,
  "createdById" text,
  "createdAt" timestamp(3) not null default now(),
  "updatedAt" timestamp(3) not null,
  constraint "Assessment_pkey" PRIMARY KEY (id)
);
create table "AssessmentMark" (
  "id" text not null,
  "instituteId" text not null default current_setting('app.institute_id', true),
  "assessmentId" text not null,
  "studentId" text not null,
  "status" "AssessmentMarkStatus" not null default 'MARKED'::"AssessmentMarkStatus",
  "marks" double precision,
  "remarks" text,
  "createdAt" timestamp(3) not null default now(),
  "updatedAt" timestamp(3) not null,
  constraint "AssessmentMark_pkey" PRIMARY KEY (id)
);
create table "Assignment" (
  "id" text not null,
  "instituteId" text not null default current_setting('app.institute_id', true),
  "title" text not null,
  "description" text,
  "courseId" text not null,
  "teacherId" text not null,
  "marks" integer not null default 0,
  "dueDate" timestamp(3),
  "status" "AssignStatus" not null default 'DRAFT'::"AssignStatus",
  "createdAt" timestamp(3) not null default now(),
  "updatedAt" timestamp(3) not null,
  constraint "Assignment_pkey" PRIMARY KEY (id)
);
create table "AssignmentAttachment" (
  "id" text not null,
  "instituteId" text not null default current_setting('app.institute_id', true),
  "assignmentId" text not null,
  "fileName" text not null,
  "mimeType" text not null,
  "size" integer not null,
  "data" bytea not null,
  "createdAt" timestamp(3) not null default now(),
  constraint "AssignmentAttachment_pkey" PRIMARY KEY (id)
);
create table "AssignmentFile" (
  "id" text not null,
  "instituteId" text not null default current_setting('app.institute_id', true),
  "submissionId" text not null,
  "fileName" text not null,
  "mimeType" text not null,
  "size" integer not null,
  "data" bytea not null,
  "createdAt" timestamp(3) not null default now(),
  constraint "AssignmentFile_pkey" PRIMARY KEY (id)
);
create table "AssignmentSubmission" (
  "id" text not null,
  "instituteId" text not null default current_setting('app.institute_id', true),
  "assignmentId" text not null,
  "studentId" text not null,
  "note" text,
  "submittedAt" timestamp(3) not null default now(),
  "marksObtained" integer,
  constraint "AssignmentSubmission_pkey" PRIMARY KEY (id)
);
create table "Attendance" (
  "id" text not null,
  "instituteId" text not null default current_setting('app.institute_id', true),
  "studentId" text not null,
  "date" timestamp(3) not null,
  "status" "AttendanceStatus" not null,
  "markedById" text,
  "createdAt" timestamp(3) not null default now(),
  "updatedAt" timestamp(3) not null,
  constraint "Attendance_pkey" PRIMARY KEY (id)
);
create table "Challan" (
  "id" text not null,
  "instituteId" text not null default current_setting('app.institute_id', true),
  "challanNo" text not null,
  "studentId" text not null,
  "title" text not null,
  "amount" double precision not null,
  "paidAmount" double precision not null default 0,
  "dueDate" timestamp(3) not null,
  "status" "ChallanStatus" not null default 'UNPAID'::"ChallanStatus",
  "paidDate" timestamp(3),
  "paymentMethod" text,
  "notes" text,
  "createdAt" timestamp(3) not null default now(),
  "updatedAt" timestamp(3) not null,
  "feeMonth" integer,
  "feeYear" integer,
  "lateFee" double precision not null default 0,
  "items" jsonb,
  constraint "Challan_pkey" PRIMARY KEY (id)
);
create table "Course" (
  "id" text not null,
  "instituteId" text not null default current_setting('app.institute_id', true),
  "title" text not null,
  "description" text,
  "durationMonths" integer not null default 3,
  "active" boolean not null default true,
  "createdAt" timestamp(3) not null default now(),
  "teacherId" text,
  "code" text,
  "startDate" timestamp(3),
  "endDate" timestamp(3),
  constraint "Course_pkey" PRIMARY KEY (id)
);
create table "Enquiry" (
  "id" text not null,
  "instituteId" text not null default current_setting('app.institute_id', true),
  "name" text not null,
  "email" text,
  "phone" text,
  "courseId" text,
  "message" text,
  "status" "EnquiryStatus" not null default 'NEW'::"EnquiryStatus",
  "createdAt" timestamp(3) not null default now(),
  "service" text,
  constraint "Enquiry_pkey" PRIMARY KEY (id)
);
create table "Expense" (
  "id" text not null,
  "instituteId" text not null default current_setting('app.institute_id', true),
  "title" text not null,
  "category" text not null,
  "amount" double precision not null,
  "date" timestamp(3) not null,
  "paymentMethod" text,
  "notes" text,
  "createdAt" timestamp(3) not null default now(),
  "updatedAt" timestamp(3) not null,
  constraint "Expense_pkey" PRIMARY KEY (id)
);
create table "InstitutePayment" (
  "id" text not null,
  "instituteId" text not null,
  "amount" double precision not null,
  "periodStart" timestamp(3) not null,
  "periodEnd" timestamp(3) not null,
  "paidAt" timestamp(3),
  "method" text,
  "notes" text,
  "createdAt" timestamp(3) not null default now(),
  constraint "InstitutePayment_pkey" PRIMARY KEY (id)
);
create table "Notice" (
  "id" text not null,
  "instituteId" text not null default current_setting('app.institute_id', true),
  "title" text not null,
  "body" text not null,
  "target" "NoticeTarget" not null default 'ALL'::"NoticeTarget",
  "pinned" boolean not null default false,
  "createdById" text,
  "createdAt" timestamp(3) not null default now(),
  constraint "Notice_pkey" PRIMARY KEY (id)
);
create table "Quiz" (
  "id" text not null,
  "instituteId" text not null default current_setting('app.institute_id', true),
  "title" text not null,
  "description" text,
  "courseId" text not null,
  "teacherId" text not null,
  "durationMinutes" integer not null default 15,
  "totalMarks" integer not null default 0,
  "status" "QuizStatus" not null default 'DRAFT'::"QuizStatus",
  "createdAt" timestamp(3) not null default now(),
  "updatedAt" timestamp(3) not null,
  constraint "Quiz_pkey" PRIMARY KEY (id)
);
create table "QuizAttempt" (
  "id" text not null,
  "instituteId" text not null default current_setting('app.institute_id', true),
  "quizId" text not null,
  "studentId" text not null,
  "score" integer not null default 0,
  "total" integer not null default 0,
  "answers" jsonb,
  "submittedAt" timestamp(3) not null default now(),
  "violated" boolean not null default false,
  constraint "QuizAttempt_pkey" PRIMARY KEY (id)
);
create table "QuizBankQuestion" (
  "id" text not null,
  "instituteId" text not null default current_setting('app.institute_id', true),
  "teacherId" text not null,
  "courseId" text,
  "text" text not null,
  "optionA" text not null,
  "optionB" text not null,
  "optionC" text,
  "optionD" text,
  "correctOption" text not null,
  "marks" integer not null default 1,
  "createdAt" timestamp(3) not null default now(),
  constraint "QuizBankQuestion_pkey" PRIMARY KEY (id)
);
create table "QuizQuestion" (
  "id" text not null,
  "instituteId" text not null default current_setting('app.institute_id', true),
  "quizId" text not null,
  "questionId" text not null,
  "order" integer not null default 0,
  constraint "QuizQuestion_pkey" PRIMARY KEY (id)
);
create table "Setting" (
  "instituteId" text not null default current_setting('app.institute_id', true),
  "instituteName" text not null default 'My Institute',
  "tagline" text not null default 'Empowering Skills, Shaping Futures',
  "email" text not null default '',
  "phone" text not null default '+92 000 0000000',
  "address" text not null default '123 Education Street',
  "logoUrl" text,
  "currency" text not null default 'PKR',
  "aiEnabled" boolean not null default false,
  "updatedAt" timestamp(3) not null,
  "bankName" text,
  "bankBranch" text,
  "bankAccountTitle" text,
  "bankAccountNumber" text,
  "bankIban" text,
  "paymentInstructions" text,
  constraint "Setting_pkey" PRIMARY KEY ("instituteId")
);
create table "Student" (
  "id" text not null,
  "instituteId" text not null default current_setting('app.institute_id', true),
  "userId" text not null,
  "admissionNo" text not null,
  "dateOfBirth" timestamp(3),
  "gender" text,
  "address" text,
  "guardianName" text,
  "guardianPhone" text,
  "courseId" text,
  "admissionDate" timestamp(3) not null default now(),
  "status" "UserStatus" not null default 'ACTIVE'::"UserStatus",
  "cnic" text,
  "exitReason" "StudentExitReason",
  constraint "Student_pkey" PRIMARY KEY (id)
);
create table "Teacher" (
  "id" text not null,
  "instituteId" text not null default current_setting('app.institute_id', true),
  "userId" text not null,
  "joiningDate" timestamp(3),
  "bio" text,
  "createdAt" timestamp(3) not null default now(),
  "cnic" text,
  constraint "Teacher_pkey" PRIMARY KEY (id)
);
create table "Testimonial" (
  "id" text not null,
  "instituteId" text not null default current_setting('app.institute_id', true),
  "name" text not null,
  "role" text,
  "quote" text,
  "youtubeId" text,
  "featured" boolean not null default false,
  "published" boolean not null default false,
  "createdAt" timestamp(3) not null default now(),
  constraint "Testimonial_pkey" PRIMARY KEY (id)
);
create table "TopStudentsPublication" (
  "instituteId" text not null default current_setting('app.institute_id', true),
  "month" integer not null,
  "year" integer not null,
  "students" jsonb not null,
  "publishedAt" timestamp(3) not null default now(),
  "updatedAt" timestamp(3) not null,
  constraint "TopStudentsPublication_pkey" PRIMARY KEY ("instituteId")
);
create table "User" (
  "id" text not null,
  "instituteId" text not null default current_setting('app.institute_id', true),
  "name" text not null,
  "email" text not null,
  "password" text not null,
  "role" "Role" not null default 'STUDENT'::"Role",
  "status" "UserStatus" not null default 'ACTIVE'::"UserStatus",
  "phone" text,
  "avatarUrl" text,
  "createdAt" timestamp(3) not null default now(),
  "updatedAt" timestamp(3) not null,
  constraint "User_pkey" PRIMARY KEY (id)
);

CREATE INDEX "ActivityLog_area_createdAt_idx" ON "ActivityLog" (area, "createdAt");
CREATE INDEX "ActivityLog_createdAt_idx" ON "ActivityLog" ("createdAt");
CREATE INDEX "ActivityLog_instituteId_idx" ON "ActivityLog" ("instituteId");
CREATE INDEX "Assessment_courseId_idx" ON "Assessment" ("courseId");
CREATE INDEX "Assessment_date_idx" ON "Assessment" (date);
CREATE UNIQUE INDEX "Assessment_instituteId_id_key" ON "Assessment" ("instituteId", id);
CREATE UNIQUE INDEX "AssessmentMark_assessmentId_studentId_key" ON "AssessmentMark" ("assessmentId", "studentId");
CREATE INDEX "AssessmentMark_instituteId_idx" ON "AssessmentMark" ("instituteId");
CREATE INDEX "AssessmentMark_studentId_idx" ON "AssessmentMark" ("studentId");
CREATE INDEX "Assignment_courseId_idx" ON "Assignment" ("courseId");
CREATE UNIQUE INDEX "Assignment_instituteId_id_key" ON "Assignment" ("instituteId", id);
CREATE INDEX "Assignment_teacherId_idx" ON "Assignment" ("teacherId");
CREATE INDEX "AssignmentAttachment_assignmentId_idx" ON "AssignmentAttachment" ("assignmentId");
CREATE INDEX "AssignmentAttachment_instituteId_idx" ON "AssignmentAttachment" ("instituteId");
CREATE INDEX "AssignmentFile_instituteId_idx" ON "AssignmentFile" ("instituteId");
CREATE INDEX "AssignmentFile_submissionId_idx" ON "AssignmentFile" ("submissionId");
CREATE UNIQUE INDEX "AssignmentSubmission_assignmentId_studentId_key" ON "AssignmentSubmission" ("assignmentId", "studentId");
CREATE UNIQUE INDEX "AssignmentSubmission_instituteId_id_key" ON "AssignmentSubmission" ("instituteId", id);
CREATE INDEX "Attendance_date_idx" ON "Attendance" (date);
CREATE INDEX "Attendance_instituteId_idx" ON "Attendance" ("instituteId");
CREATE UNIQUE INDEX "Attendance_studentId_date_key" ON "Attendance" ("studentId", date);
CREATE INDEX "Challan_dueDate_idx" ON "Challan" ("dueDate");
CREATE UNIQUE INDEX "Challan_instituteId_challanNo_key" ON "Challan" ("instituteId", "challanNo");
CREATE INDEX "Challan_status_idx" ON "Challan" (status);
CREATE INDEX "Challan_studentId_idx" ON "Challan" ("studentId");
CREATE UNIQUE INDEX "Course_instituteId_code_key" ON "Course" ("instituteId", code);
CREATE UNIQUE INDEX "Course_instituteId_id_key" ON "Course" ("instituteId", id);
CREATE INDEX "Enquiry_instituteId_idx" ON "Enquiry" ("instituteId");
CREATE INDEX "Expense_category_idx" ON "Expense" (category);
CREATE INDEX "Expense_date_idx" ON "Expense" (date);
CREATE INDEX "Expense_instituteId_idx" ON "Expense" ("instituteId");
CREATE INDEX "Institute_planId_idx" ON "Institute" ("planId");
CREATE INDEX "Institute_status_idx" ON "Institute" (status);
CREATE INDEX "InstitutePayment_instituteId_periodStart_idx" ON "InstitutePayment" ("instituteId", "periodStart");
CREATE INDEX "Notice_instituteId_idx" ON "Notice" ("instituteId");
CREATE INDEX "Quiz_courseId_idx" ON "Quiz" ("courseId");
CREATE UNIQUE INDEX "Quiz_instituteId_id_key" ON "Quiz" ("instituteId", id);
CREATE INDEX "Quiz_teacherId_idx" ON "Quiz" ("teacherId");
CREATE INDEX "QuizAttempt_instituteId_idx" ON "QuizAttempt" ("instituteId");
CREATE UNIQUE INDEX "QuizAttempt_quizId_studentId_key" ON "QuizAttempt" ("quizId", "studentId");
CREATE INDEX "QuizBankQuestion_courseId_idx" ON "QuizBankQuestion" ("courseId");
CREATE UNIQUE INDEX "QuizBankQuestion_instituteId_id_key" ON "QuizBankQuestion" ("instituteId", id);
CREATE INDEX "QuizBankQuestion_teacherId_idx" ON "QuizBankQuestion" ("teacherId");
CREATE INDEX "QuizQuestion_instituteId_idx" ON "QuizQuestion" ("instituteId");
CREATE UNIQUE INDEX "QuizQuestion_quizId_questionId_key" ON "QuizQuestion" ("quizId", "questionId");
CREATE UNIQUE INDEX "Student_instituteId_admissionNo_key" ON "Student" ("instituteId", "admissionNo");
CREATE UNIQUE INDEX "Student_instituteId_id_key" ON "Student" ("instituteId", id);
CREATE UNIQUE INDEX "Student_userId_key" ON "Student" ("userId");
CREATE UNIQUE INDEX "Teacher_instituteId_id_key" ON "Teacher" ("instituteId", id);
CREATE UNIQUE INDEX "Teacher_userId_key" ON "Teacher" ("userId");
CREATE INDEX "Testimonial_instituteId_idx" ON "Testimonial" ("instituteId");
CREATE INDEX "Testimonial_published_featured_createdAt_idx" ON "Testimonial" (published, featured, "createdAt");
CREATE UNIQUE INDEX "User_email_key" ON "User" (email);
CREATE UNIQUE INDEX "User_instituteId_id_key" ON "User" ("instituteId", id);

alter table "User" add constraint "User_instituteId_fkey" FOREIGN KEY ("instituteId") REFERENCES "Institute"(id) ON UPDATE CASCADE ON DELETE CASCADE;
alter table "Course" add constraint "Course_instituteId_fkey" FOREIGN KEY ("instituteId") REFERENCES "Institute"(id) ON UPDATE CASCADE ON DELETE CASCADE;
alter table "Course" add constraint "Course_teacherId_fkey" FOREIGN KEY ("teacherId") REFERENCES "Teacher"(id) ON UPDATE CASCADE ON DELETE SET NULL;
alter table "Teacher" add constraint "Teacher_instituteId_fkey" FOREIGN KEY ("instituteId") REFERENCES "Institute"(id) ON UPDATE CASCADE ON DELETE CASCADE;
alter table "Teacher" add constraint "Teacher_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"(id) ON UPDATE CASCADE ON DELETE CASCADE;
alter table "Student" add constraint "Student_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "Course"(id) ON UPDATE CASCADE ON DELETE SET NULL;
alter table "Student" add constraint "Student_instituteId_fkey" FOREIGN KEY ("instituteId") REFERENCES "Institute"(id) ON UPDATE CASCADE ON DELETE CASCADE;
alter table "Student" add constraint "Student_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"(id) ON UPDATE CASCADE ON DELETE CASCADE;
alter table "Notice" add constraint "Notice_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"(id) ON UPDATE CASCADE ON DELETE SET NULL;
alter table "Notice" add constraint "Notice_instituteId_fkey" FOREIGN KEY ("instituteId") REFERENCES "Institute"(id) ON UPDATE CASCADE ON DELETE CASCADE;
alter table "Enquiry" add constraint "Enquiry_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "Course"(id) ON UPDATE CASCADE ON DELETE SET NULL;
alter table "Enquiry" add constraint "Enquiry_instituteId_fkey" FOREIGN KEY ("instituteId") REFERENCES "Institute"(id) ON UPDATE CASCADE ON DELETE CASCADE;
alter table "Setting" add constraint "Setting_instituteId_fkey" FOREIGN KEY ("instituteId") REFERENCES "Institute"(id) ON UPDATE CASCADE ON DELETE CASCADE;
alter table "Attendance" add constraint "Attendance_instituteId_fkey" FOREIGN KEY ("instituteId") REFERENCES "Institute"(id) ON UPDATE CASCADE ON DELETE CASCADE;
alter table "Attendance" add constraint "Attendance_markedById_fkey" FOREIGN KEY ("markedById") REFERENCES "User"(id) ON UPDATE CASCADE ON DELETE SET NULL;
alter table "Attendance" add constraint "Attendance_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "Student"(id) ON UPDATE CASCADE ON DELETE CASCADE;
alter table "Challan" add constraint "Challan_instituteId_fkey" FOREIGN KEY ("instituteId") REFERENCES "Institute"(id) ON UPDATE CASCADE ON DELETE CASCADE;
alter table "Challan" add constraint "Challan_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "Student"(id) ON UPDATE CASCADE ON DELETE CASCADE;
alter table "QuizBankQuestion" add constraint "QuizBankQuestion_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "Course"(id) ON UPDATE CASCADE ON DELETE SET NULL;
alter table "QuizBankQuestion" add constraint "QuizBankQuestion_instituteId_fkey" FOREIGN KEY ("instituteId") REFERENCES "Institute"(id) ON UPDATE CASCADE ON DELETE CASCADE;
alter table "QuizBankQuestion" add constraint "QuizBankQuestion_teacherId_fkey" FOREIGN KEY ("teacherId") REFERENCES "Teacher"(id) ON UPDATE CASCADE ON DELETE CASCADE;
alter table "Quiz" add constraint "Quiz_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "Course"(id) ON UPDATE CASCADE ON DELETE CASCADE;
alter table "Quiz" add constraint "Quiz_instituteId_fkey" FOREIGN KEY ("instituteId") REFERENCES "Institute"(id) ON UPDATE CASCADE ON DELETE CASCADE;
alter table "Quiz" add constraint "Quiz_teacherId_fkey" FOREIGN KEY ("teacherId") REFERENCES "Teacher"(id) ON UPDATE CASCADE ON DELETE CASCADE;
alter table "QuizQuestion" add constraint "QuizQuestion_instituteId_fkey" FOREIGN KEY ("instituteId") REFERENCES "Institute"(id) ON UPDATE CASCADE ON DELETE CASCADE;
alter table "QuizQuestion" add constraint "QuizQuestion_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "QuizBankQuestion"(id) ON UPDATE CASCADE ON DELETE CASCADE;
alter table "QuizQuestion" add constraint "QuizQuestion_quizId_fkey" FOREIGN KEY ("quizId") REFERENCES "Quiz"(id) ON UPDATE CASCADE ON DELETE CASCADE;
alter table "QuizAttempt" add constraint "QuizAttempt_instituteId_fkey" FOREIGN KEY ("instituteId") REFERENCES "Institute"(id) ON UPDATE CASCADE ON DELETE CASCADE;
alter table "QuizAttempt" add constraint "QuizAttempt_quizId_fkey" FOREIGN KEY ("quizId") REFERENCES "Quiz"(id) ON UPDATE CASCADE ON DELETE CASCADE;
alter table "QuizAttempt" add constraint "QuizAttempt_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "Student"(id) ON UPDATE CASCADE ON DELETE CASCADE;
alter table "Assignment" add constraint "Assignment_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "Course"(id) ON UPDATE CASCADE ON DELETE CASCADE;
alter table "Assignment" add constraint "Assignment_instituteId_fkey" FOREIGN KEY ("instituteId") REFERENCES "Institute"(id) ON UPDATE CASCADE ON DELETE CASCADE;
alter table "Assignment" add constraint "Assignment_teacherId_fkey" FOREIGN KEY ("teacherId") REFERENCES "Teacher"(id) ON UPDATE CASCADE ON DELETE CASCADE;
alter table "AssignmentAttachment" add constraint "AssignmentAttachment_assignmentId_fkey" FOREIGN KEY ("assignmentId") REFERENCES "Assignment"(id) ON UPDATE CASCADE ON DELETE CASCADE;
alter table "AssignmentAttachment" add constraint "AssignmentAttachment_instituteId_fkey" FOREIGN KEY ("instituteId") REFERENCES "Institute"(id) ON UPDATE CASCADE ON DELETE CASCADE;
alter table "AssignmentSubmission" add constraint "AssignmentSubmission_assignmentId_fkey" FOREIGN KEY ("assignmentId") REFERENCES "Assignment"(id) ON UPDATE CASCADE ON DELETE CASCADE;
alter table "AssignmentSubmission" add constraint "AssignmentSubmission_instituteId_fkey" FOREIGN KEY ("instituteId") REFERENCES "Institute"(id) ON UPDATE CASCADE ON DELETE CASCADE;
alter table "AssignmentSubmission" add constraint "AssignmentSubmission_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "Student"(id) ON UPDATE CASCADE ON DELETE CASCADE;
alter table "AssignmentFile" add constraint "AssignmentFile_instituteId_fkey" FOREIGN KEY ("instituteId") REFERENCES "Institute"(id) ON UPDATE CASCADE ON DELETE CASCADE;
alter table "AssignmentFile" add constraint "AssignmentFile_submissionId_fkey" FOREIGN KEY ("submissionId") REFERENCES "AssignmentSubmission"(id) ON UPDATE CASCADE ON DELETE CASCADE;
alter table "Expense" add constraint "Expense_instituteId_fkey" FOREIGN KEY ("instituteId") REFERENCES "Institute"(id) ON UPDATE CASCADE ON DELETE CASCADE;
alter table "TopStudentsPublication" add constraint "TopStudentsPublication_instituteId_fkey" FOREIGN KEY ("instituteId") REFERENCES "Institute"(id) ON UPDATE CASCADE ON DELETE CASCADE;
alter table "Assessment" add constraint "Assessment_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "Course"(id) ON UPDATE CASCADE ON DELETE CASCADE;
alter table "Assessment" add constraint "Assessment_instituteId_fkey" FOREIGN KEY ("instituteId") REFERENCES "Institute"(id) ON UPDATE CASCADE ON DELETE CASCADE;
alter table "AssessmentMark" add constraint "AssessmentMark_assessmentId_fkey" FOREIGN KEY ("assessmentId") REFERENCES "Assessment"(id) ON UPDATE CASCADE ON DELETE CASCADE;
alter table "AssessmentMark" add constraint "AssessmentMark_instituteId_fkey" FOREIGN KEY ("instituteId") REFERENCES "Institute"(id) ON UPDATE CASCADE ON DELETE CASCADE;
alter table "AssessmentMark" add constraint "AssessmentMark_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "Student"(id) ON UPDATE CASCADE ON DELETE CASCADE;
alter table "Testimonial" add constraint "Testimonial_instituteId_fkey" FOREIGN KEY ("instituteId") REFERENCES "Institute"(id) ON UPDATE CASCADE ON DELETE CASCADE;
alter table "ActivityLog" add constraint "ActivityLog_instituteId_fkey" FOREIGN KEY ("instituteId") REFERENCES "Institute"(id) ON UPDATE CASCADE ON DELETE CASCADE;
alter table "Institute" add constraint "Institute_planId_fkey" FOREIGN KEY ("planId") REFERENCES "Plan"(id) ON UPDATE CASCADE ON DELETE SET NULL;
alter table "InstitutePayment" add constraint "InstitutePayment_instituteId_fkey" FOREIGN KEY ("instituteId") REFERENCES "Institute"(id) ON UPDATE CASCADE ON DELETE CASCADE;

-- A row may only point to rows of its own institute.
alter table "Course" add constraint "Course_teacherId_same_institute" FOREIGN KEY ("instituteId", "teacherId") REFERENCES "Teacher"("instituteId", id) DEFERRABLE INITIALLY DEFERRED;
alter table "Teacher" add constraint "Teacher_userId_same_institute" FOREIGN KEY ("instituteId", "userId") REFERENCES "User"("instituteId", id) DEFERRABLE INITIALLY DEFERRED;
alter table "Student" add constraint "Student_courseId_same_institute" FOREIGN KEY ("instituteId", "courseId") REFERENCES "Course"("instituteId", id) DEFERRABLE INITIALLY DEFERRED;
alter table "Student" add constraint "Student_userId_same_institute" FOREIGN KEY ("instituteId", "userId") REFERENCES "User"("instituteId", id) DEFERRABLE INITIALLY DEFERRED;
alter table "Notice" add constraint "Notice_createdById_same_institute" FOREIGN KEY ("instituteId", "createdById") REFERENCES "User"("instituteId", id) DEFERRABLE INITIALLY DEFERRED;
alter table "Enquiry" add constraint "Enquiry_courseId_same_institute" FOREIGN KEY ("instituteId", "courseId") REFERENCES "Course"("instituteId", id) DEFERRABLE INITIALLY DEFERRED;
alter table "Attendance" add constraint "Attendance_markedById_same_institute" FOREIGN KEY ("instituteId", "markedById") REFERENCES "User"("instituteId", id) DEFERRABLE INITIALLY DEFERRED;
alter table "Attendance" add constraint "Attendance_studentId_same_institute" FOREIGN KEY ("instituteId", "studentId") REFERENCES "Student"("instituteId", id) DEFERRABLE INITIALLY DEFERRED;
alter table "Challan" add constraint "Challan_studentId_same_institute" FOREIGN KEY ("instituteId", "studentId") REFERENCES "Student"("instituteId", id) DEFERRABLE INITIALLY DEFERRED;
alter table "QuizBankQuestion" add constraint "QuizBankQuestion_courseId_same_institute" FOREIGN KEY ("instituteId", "courseId") REFERENCES "Course"("instituteId", id) DEFERRABLE INITIALLY DEFERRED;
alter table "QuizBankQuestion" add constraint "QuizBankQuestion_teacherId_same_institute" FOREIGN KEY ("instituteId", "teacherId") REFERENCES "Teacher"("instituteId", id) DEFERRABLE INITIALLY DEFERRED;
alter table "Quiz" add constraint "Quiz_courseId_same_institute" FOREIGN KEY ("instituteId", "courseId") REFERENCES "Course"("instituteId", id) DEFERRABLE INITIALLY DEFERRED;
alter table "Quiz" add constraint "Quiz_teacherId_same_institute" FOREIGN KEY ("instituteId", "teacherId") REFERENCES "Teacher"("instituteId", id) DEFERRABLE INITIALLY DEFERRED;
alter table "QuizQuestion" add constraint "QuizQuestion_questionId_same_institute" FOREIGN KEY ("instituteId", "questionId") REFERENCES "QuizBankQuestion"("instituteId", id) DEFERRABLE INITIALLY DEFERRED;
alter table "QuizQuestion" add constraint "QuizQuestion_quizId_same_institute" FOREIGN KEY ("instituteId", "quizId") REFERENCES "Quiz"("instituteId", id) DEFERRABLE INITIALLY DEFERRED;
alter table "QuizAttempt" add constraint "QuizAttempt_quizId_same_institute" FOREIGN KEY ("instituteId", "quizId") REFERENCES "Quiz"("instituteId", id) DEFERRABLE INITIALLY DEFERRED;
alter table "QuizAttempt" add constraint "QuizAttempt_studentId_same_institute" FOREIGN KEY ("instituteId", "studentId") REFERENCES "Student"("instituteId", id) DEFERRABLE INITIALLY DEFERRED;
alter table "Assignment" add constraint "Assignment_courseId_same_institute" FOREIGN KEY ("instituteId", "courseId") REFERENCES "Course"("instituteId", id) DEFERRABLE INITIALLY DEFERRED;
alter table "Assignment" add constraint "Assignment_teacherId_same_institute" FOREIGN KEY ("instituteId", "teacherId") REFERENCES "Teacher"("instituteId", id) DEFERRABLE INITIALLY DEFERRED;
alter table "AssignmentAttachment" add constraint "AssignmentAttachment_assignmentId_same_institute" FOREIGN KEY ("instituteId", "assignmentId") REFERENCES "Assignment"("instituteId", id) DEFERRABLE INITIALLY DEFERRED;
alter table "AssignmentSubmission" add constraint "AssignmentSubmission_assignmentId_same_institute" FOREIGN KEY ("instituteId", "assignmentId") REFERENCES "Assignment"("instituteId", id) DEFERRABLE INITIALLY DEFERRED;
alter table "AssignmentSubmission" add constraint "AssignmentSubmission_studentId_same_institute" FOREIGN KEY ("instituteId", "studentId") REFERENCES "Student"("instituteId", id) DEFERRABLE INITIALLY DEFERRED;
alter table "AssignmentFile" add constraint "AssignmentFile_submissionId_same_institute" FOREIGN KEY ("instituteId", "submissionId") REFERENCES "AssignmentSubmission"("instituteId", id) DEFERRABLE INITIALLY DEFERRED;
alter table "Assessment" add constraint "Assessment_courseId_same_institute" FOREIGN KEY ("instituteId", "courseId") REFERENCES "Course"("instituteId", id) DEFERRABLE INITIALLY DEFERRED;
alter table "AssessmentMark" add constraint "AssessmentMark_assessmentId_same_institute" FOREIGN KEY ("instituteId", "assessmentId") REFERENCES "Assessment"("instituteId", id) DEFERRABLE INITIALLY DEFERRED;
alter table "AssessmentMark" add constraint "AssessmentMark_studentId_same_institute" FOREIGN KEY ("instituteId", "studentId") REFERENCES "Student"("instituteId", id) DEFERRABLE INITIALLY DEFERRED;

-- The app signs in to PostgreSQL with this role. It owns nothing and cannot skip the rules below.
do $$ begin create role academydost_app nologin; exception when duplicate_object then null; end $$;
grant usage on schema public to academydost_app;
grant select on "Plan", "Institute", "InstitutePayment" to academydost_app;

do $$
declare t text;
begin
  foreach t in array array['ActivityLog','Assessment','AssessmentMark','Assignment','AssignmentAttachment','AssignmentFile','AssignmentSubmission','Attendance','Challan','Course','Enquiry','Expense','Notice','Quiz','QuizAttempt','QuizBankQuestion','QuizQuestion','Setting','Student','Teacher','Testimonial','TopStudentsPublication','User'] loop
    execute format('grant select, insert, update, delete on %I to academydost_app', t);
    execute format('alter table %I enable row level security', t);
    execute format('alter table %I force row level security', t);
    execute format($p$create policy own_institute on %I to academydost_app using ("instituteId" = (select nullif(current_setting('app.institute_id', true), ''))) with check ("instituteId" = (select nullif(current_setting('app.institute_id', true), '')))$p$, t);
  end loop;
end $$;

-- The record of who did what can be read and added to, never changed.
revoke update, delete on "ActivityLog" from academydost_app;

alter table "Plan" enable row level security;
alter table "Institute" enable row level security;
alter table "InstitutePayment" enable row level security;
create policy everyone on "Plan" for select to academydost_app using (active);
create policy own_institute on "InstitutePayment" for select to academydost_app using ("instituteId" = (select nullif(current_setting('app.institute_id', true), '')));

-- Before sign-in the institute is not known yet: show only the one account that is asked for, and its institute.
create policy sign_in on "User" for select to academydost_app using (
  email = (select nullif(current_setting('app.login_email', true), '')) or id = (select nullif(current_setting('app.login_id', true), '')));
create policy visible on "Institute" for select to academydost_app using (
  id = (select nullif(current_setting('app.institute_id', true), ''))
  or slug = (select nullif(current_setting('app.institute_slug', true), ''))
  or id in (select u."instituteId" from "User" u where u.email = nullif(current_setting('app.login_email', true), '') or u.id = nullif(current_setting('app.login_id', true), '')));

-- Supabase opens the public schema to the internet by default. Nobody but the app may use it.
do $$ begin
  revoke all on all tables in schema public from anon, authenticated;
  alter default privileges in schema public revoke all on tables from anon, authenticated;
exception when undefined_object then null; end $$;
