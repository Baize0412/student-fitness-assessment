// Enums as const objects for type safety
export const Gender = {
  MALE: 'MALE',
  FEMALE: 'FEMALE',
} as const;

export type Gender = typeof Gender[keyof typeof Gender];

export const BMICategory = {
  UNDERWEIGHT: 'UNDERWEIGHT',
  NORMAL: 'NORMAL',
  OVERWEIGHT: 'OVERWEIGHT',
  OBESE: 'OBESE',
} as const;

export type BMICategory = typeof BMICategory[keyof typeof BMICategory];

export const ScoreGrade = {
  EXCELLENT: 'EXCELLENT',
  GOOD: 'GOOD',
  PASS: 'PASS',
  FAIL: 'FAIL',
} as const;

export type ScoreGrade = typeof ScoreGrade[keyof typeof ScoreGrade];

// Student Types
export interface Student {
  id: string;
  studentNo: string;
  name: string;
  gender: Gender;
  birthDate: string;
  grade: string;
  class: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateStudentInput {
  studentNo: string;
  name: string;
  gender: Gender;
  birthDate: string;
  grade: string;
  class: string;
}

export interface UpdateStudentInput extends Partial<CreateStudentInput> {}

// Assessment Types
export interface Assessment {
  id: string;
  studentId: string;
  semester: string;
  testDate: string;
  height: number;
  weight: number;
  vitalCapacity?: number;
  standingJump?: number;
  pullUps?: number;
  sitUps?: number;
  run50m?: number;
  run800m?: number;
  run1000m?: number;
  sitAndReach?: number;
  bmi: number;
  bmiCategory: BMICategory;
  totalScore: number;
  grade: ScoreGrade;
  createdAt: string;
  updatedAt: string;
  student?: Student;
}

export interface CreateAssessmentInput {
  studentId: string;
  semester: string;
  testDate: string;
  height: number;
  weight: number;
  vitalCapacity?: number;
  standingJump?: number;
  pullUps?: number;
  sitUps?: number;
  run50m?: number;
  run800m?: number;
  run1000m?: number;
  sitAndReach?: number;
}

export interface UpdateAssessmentInput extends Partial<CreateAssessmentInput> {}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
}

// Query Parameters
export interface StudentQueryParams {
  page?: number;
  pageSize?: number;
  grade?: string;
  class?: string;
  search?: string;
}

export interface AssessmentQueryParams {
  page?: number;
  pageSize?: number;
  studentId?: string;
  semester?: string;
}

// Settings Types
export interface Settings {
  id: string;
  schoolName: string;
  academicYear: string;
  semester: string;
  scoringStandardVersion: string;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateSettingsInput {
  schoolName: string;
  academicYear: string;
  semester: string;
  scoringStandardVersion: string;
}

// Backup Types
export interface BackupData {
  version: string;
  timestamp: string;
  data: {
    students: (Student & { assessments: Assessment[] })[];
    settings: Settings | null;
  };
}
