import api from './api';
import { handleApiError, withRetry } from '../utils/errorHandler';

export interface StudentReportData {
  studentInfo: {
    id: string;
    studentNo: string;
    name: string;
    gender: string;
    birthDate: string;
    grade: string;
    class: string;
  };
  overview: {
    semester: string;
    testDate: string;
    totalScore: number;
    grade: string;
    bmi: number;
    bmiCategory: string;
  };
  detailedData: {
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
  };
  chartData: {
    labels: string[];
    values: number[];
  };
  historicalData: Array<{
    semester: string;
    testDate: string;
    totalScore: number;
    grade: string;
    bmi: number;
    bmiCategory: string;
  }>;
  suggestions: string[];
}

export interface ClassReportData {
  classInfo: {
    grade: string;
    class: string;
    totalStudents: number;
    semester: string;
  };
  overview: {
    totalStudents: number;
    averageScore: number;
    excellentRate: number;
    passRate: number;
    obesityRate: number;
  };
  detailedData: {
    gradeDistribution: {
      excellent: number;
      good: number;
      pass: number;
      fail: number;
    };
    bmiDistribution: {
      underweight: number;
      normal: number;
      overweight: number;
      obese: number;
    };
    indicatorAverages: {
      height: number;
      weight: number;
      vitalCapacity: number;
      standingJump: number;
      run50m: number;
      sitAndReach: number;
    };
  };
  chartData: {
    gradeDistribution: {
      excellent: number;
      good: number;
      pass: number;
      fail: number;
    };
    bmiDistribution: {
      underweight: number;
      normal: number;
      overweight: number;
      obese: number;
    };
  };
  studentList: Array<{
    studentId: string;
    studentNo: string;
    name: string;
    gender: string;
    totalScore: number;
    grade: string;
    bmi: number;
    bmiCategory: string;
    testDate: string;
  }>;
  suggestions: string[];
}

export interface GradeReportData {
  gradeInfo: {
    grade: string;
    totalStudents: number;
    totalClasses: number;
    semester: string;
  };
  overview: {
    totalStudents: number;
    averageScore: number;
    excellentRate: number;
    passRate: number;
    obesityRate: number;
  };
  detailedData: {
    gradeDistribution: {
      excellent: number;
      good: number;
      pass: number;
      fail: number;
    };
    bmiDistribution: {
      underweight: number;
      normal: number;
      overweight: number;
      obese: number;
    };
    indicatorAverages: {
      height: number;
      weight: number;
      vitalCapacity: number;
      standingJump: number;
      run50m: number;
      sitAndReach: number;
    };
  };
  chartData: {
    gradeDistribution: {
      excellent: number;
      good: number;
      pass: number;
      fail: number;
    };
    bmiDistribution: {
      underweight: number;
      normal: number;
      overweight: number;
      obese: number;
    };
  };
  classComparison: Array<{
    class: string;
    totalStudents: number;
    averageScore: number;
    excellentRate: number;
    passRate: number;
  }>;
  suggestions: string[];
}

/**
 * 获取个人报告数据
 */
export const getStudentReport = async (
  studentId: string,
  semester?: string
): Promise<StudentReportData> => {
  try {
    const params = semester ? { semester } : {};
    const response = await withRetry(
      () => api.get(`/reports/student/${studentId}`, { params }),
      { maxRetries: 2 }
    );
    return response.data.data;
  } catch (error) {
    handleApiError(error, '获取个人报告失败');
    throw error;
  }
};

/**
 * 获取班级报告数据
 */
export const getClassReport = async (
  grade: string,
  className: string,
  semester?: string
): Promise<ClassReportData> => {
  try {
    const params = semester ? { semester } : {};
    const response = await withRetry(
      () => api.get(`/reports/class/${grade}/${className}`, { params }),
      { maxRetries: 2 }
    );
    return response.data.data;
  } catch (error) {
    handleApiError(error, '获取班级报告失败');
    throw error;
  }
};

/**
 * 获取年级报告数据
 */
export const getGradeReport = async (
  grade: string,
  semester?: string
): Promise<GradeReportData> => {
  try {
    const params = semester ? { semester } : {};
    const response = await withRetry(
      () => api.get(`/reports/grade/${grade}`, { params }),
      { maxRetries: 2 }
    );
    return response.data.data;
  } catch (error) {
    handleApiError(error, '获取年级报告失败');
    throw error;
  }
};

export const reportService = {
  getStudentReport,
  getClassReport,
  getGradeReport,
};
