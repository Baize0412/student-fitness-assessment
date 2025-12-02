-- CreateIndex
CREATE INDEX "Assessment_testDate_idx" ON "Assessment"("testDate");

-- CreateIndex
CREATE INDEX "Assessment_grade_idx" ON "Assessment"("grade");

-- CreateIndex
CREATE INDEX "Assessment_bmiCategory_idx" ON "Assessment"("bmiCategory");

-- CreateIndex
CREATE INDEX "Assessment_studentId_semester_idx" ON "Assessment"("studentId", "semester");

-- CreateIndex
CREATE INDEX "Student_grade_class_idx" ON "Student"("grade", "class");

-- CreateIndex
CREATE INDEX "Student_gender_idx" ON "Student"("gender");
