-- CreateTable
CREATE TABLE "Settings" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "schoolName" TEXT NOT NULL DEFAULT '学校名称',
    "academicYear" TEXT NOT NULL DEFAULT '2024-2025',
    "semester" TEXT NOT NULL DEFAULT '秋季',
    "scoringStandardVersion" TEXT NOT NULL DEFAULT '2014版',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
