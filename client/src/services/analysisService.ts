import api from './api';
import { handleApiError, withRetry } from '../utils/errorHandler';

export interface AnalysisFilterOptions {
  grade?: string;
  class?: string;
  gender?: 'MALE' | 'FEMALE';
  startDate?: string;
  endDate?: string;
  semester?: string;
}

export interface IndicatorAverages {
  height: number;
  weight: number;
  vitalCapacity: number;
  standingJump: number;
  run50m: number;
  sitAndReach: number;
  enduranceRun: number;
}

export interface GenderDistribution {
  male: number;
  female: number;
}

export interface BMIClassification {
  male: {
    underweight: number;
    normal: number;
    overweight: number;
    obese: number;
  };
  female: {
    underweight: number;
    normal: number;
    overweight: number;
    obese: number;
  };
}

export interface GradeDistribution {
  male: {
    excellent: number;
    good: number;
    pass: number;
    fail: number;
  };
  female: {
    excellent: number;
    good: number;
    pass: number;
    fail: number;
  };
}

export interface AnalysisStatistics {
  indicatorAverages: IndicatorAverages;
  genderDistribution: GenderDistribution;
  bmiClassification: BMIClassification;
  gradeDistribution: GradeDistribution;
  totalRecords: number;
}

export interface AIAnalysisResult {
  summary: string;
  keyFindings: string[];
  suggestions: string[];
}

export const analysisService = {
  /**
   * 获取数据分析统计数据
   */
  getStatistics: async (filters: AnalysisFilterOptions): Promise<AnalysisStatistics> => {
    try {
      const params = new URLSearchParams();
      
      if (filters.grade) params.append('grade', filters.grade);
      if (filters.class) params.append('class', filters.class);
      if (filters.gender) params.append('gender', filters.gender);
      if (filters.startDate) params.append('startDate', filters.startDate);
      if (filters.endDate) params.append('endDate', filters.endDate);
      if (filters.semester) params.append('semester', filters.semester);

      const response = await withRetry(
        () => api.get(`/analysis/statistics?${params.toString()}`),
        { maxRetries: 2 }
      );
      return response.data.data;
    } catch (error) {
      handleApiError(error, '获取分析数据失败');
      throw error;
    }
  },

  /**
   * AI 智能分析
   */
  generateAIAnalysis: async (statistics: AnalysisStatistics): Promise<AIAnalysisResult> => {
    try {
      const response = await api.post('/analysis/ai', { statistics });
      return response.data.data;
    } catch (error) {
      handleApiError(error, 'AI分析失败');
      throw error;
    }
  },
};
