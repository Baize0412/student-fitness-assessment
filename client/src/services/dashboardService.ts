import api from './api';
import { handleApiError, withRetry } from '../utils/errorHandler';
import type { ApiResponse } from '../types';

export interface DashboardStatistics {
  overview: {
    totalStudents: number;
    excellentRate: number;
    needImprovementCount: number;
    obesityRate: number;
  };
  scoreDistribution: {
    excellent: number;
    good: number;
    pass: number;
    fail: number;
  };
  indicatorAverages: {
    height: number;
    weight: number;
    vitalCapacity: number;
    standingJump: number;
    run50m: number;
    sitAndReach: number;
    enduranceRun: number;
  };
  bmiDistribution: {
    underweight: number;
    normal: number;
    overweight: number;
    obese: number;
  };
  trendData: Array<{
    semester: string;
    excellentRate: number;
    passRate: number;
  }>;
}

/**
 * 获取仪表盘统计数据
 */
export const getDashboardStatistics = async (semester?: string): Promise<DashboardStatistics> => {
  try {
    const params = semester ? { semester } : {};
    const response = await withRetry(
      () => api.get<ApiResponse<DashboardStatistics>>('/dashboard/statistics', { params }),
      { maxRetries: 2 }
    );
    if (!response.data.data) {
      throw new Error('Failed to fetch dashboard statistics');
    }
    return response.data.data;
  } catch (error) {
    handleApiError(error, '获取仪表盘数据失败');
    throw error;
  }
};
