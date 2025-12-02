import api from './api';
import { handleApiError, withRetry } from '../utils/errorHandler';
import type {
  Assessment,
  CreateAssessmentInput,
  UpdateAssessmentInput,
  ApiResponse,
  PaginatedResponse,
  AssessmentQueryParams,
} from '../types';

export const assessmentService = {
  // Get all assessments with pagination and filters
  getAssessments: async (params?: AssessmentQueryParams): Promise<PaginatedResponse<Assessment>> => {
    try {
      const response = await withRetry(
        () => api.get<ApiResponse<PaginatedResponse<Assessment>>>('/assessments', { params }),
        { maxRetries: 2 }
      );
      return response.data.data!;
    } catch (error) {
      handleApiError(error, '获取体测记录失败');
      throw error;
    }
  },

  // Get assessment by ID
  getAssessmentById: async (id: string): Promise<Assessment> => {
    try {
      const response = await withRetry(
        () => api.get<ApiResponse<Assessment>>(`/assessments/${id}`),
        { maxRetries: 2 }
      );
      return response.data.data!;
    } catch (error) {
      handleApiError(error, '获取体测记录详情失败');
      throw error;
    }
  },

  // Get assessments by student ID
  getAssessmentsByStudentId: async (studentId: string): Promise<Assessment[]> => {
    try {
      const response = await withRetry(
        () => api.get<ApiResponse<Assessment[]>>(`/students/${studentId}/assessments`),
        { maxRetries: 2 }
      );
      return response.data.data!;
    } catch (error) {
      handleApiError(error, '获取学生体测记录失败');
      throw error;
    }
  },

  // Create new assessment
  createAssessment: async (data: CreateAssessmentInput): Promise<Assessment> => {
    try {
      const response = await api.post<ApiResponse<Assessment>>('/assessments', data);
      return response.data.data!;
    } catch (error) {
      handleApiError(error, '创建体测记录失败');
      throw error;
    }
  },

  // Batch create assessments
  batchCreateAssessments: async (data: CreateAssessmentInput[]): Promise<Assessment[]> => {
    try {
      const response = await api.post<ApiResponse<Assessment[]>>('/assessments/batch', data);
      return response.data.data!;
    } catch (error) {
      handleApiError(error, '批量导入失败');
      throw error;
    }
  },

  // Update assessment
  updateAssessment: async (id: string, data: UpdateAssessmentInput): Promise<Assessment> => {
    try {
      const response = await api.put<ApiResponse<Assessment>>(`/assessments/${id}`, data);
      return response.data.data!;
    } catch (error) {
      handleApiError(error, '更新体测记录失败');
      throw error;
    }
  },

  // Delete assessment
  deleteAssessment: async (id: string): Promise<void> => {
    try {
      await api.delete<ApiResponse<void>>(`/assessments/${id}`);
    } catch (error) {
      handleApiError(error, '删除体测记录失败');
      throw error;
    }
  },
};
