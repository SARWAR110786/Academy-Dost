-- Faster lists and deletes: these columns point to other tables and had no index.
CREATE INDEX "AssignmentSubmission_studentId_idx" ON "AssignmentSubmission"("studentId");
CREATE INDEX "Attendance_markedById_idx" ON "Attendance"("markedById");
CREATE INDEX "Course_teacherId_idx" ON "Course"("teacherId");
CREATE INDEX "Enquiry_courseId_idx" ON "Enquiry"("courseId");
CREATE INDEX "Notice_createdById_idx" ON "Notice"("createdById");
CREATE INDEX "QuizAttempt_studentId_idx" ON "QuizAttempt"("studentId");
CREATE INDEX "QuizQuestion_questionId_idx" ON "QuizQuestion"("questionId");
CREATE INDEX "Student_courseId_idx" ON "Student"("courseId");
