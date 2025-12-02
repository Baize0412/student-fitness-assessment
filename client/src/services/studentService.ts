import api from './api';
import { handleApiError, withRetry } from '../utils/errorHandler';
import type {
  Student,
  CreateStudentInput,
  UpdateStudentInput,
  ApiResponse,
  PaginatedResponse,
  StudentQueryParams,
} from '../types';

export const studentService = {
  // Get all students with pagination and filters
  getStudents: async (params?: StudentQueryParams): Promise<PaginatedResponse<Student>> => {
    try {
      const response = await withRetry(
        () => api.get<ApiResponse<PaginatedResponse<Student>>>('/students', { params }),
        { maxRetries: 2 }
      );
      return response.data.data!;
    } catch (error) {
      handleApiError(error, '获取学生列表失败');
      throw error;
    }
  },

  // Get student by ID
  getStudentById: async (id: string): Promise<Student> => {
    try {
      const response = await withRetry(
        () => api.get<ApiResponse<Student>>(`/students/${id}`),
        { maxRetries: 2 }
      );
      return response.data.data!;
    } catch (error) {
      handleApiError(error, '获取学生信息失败');
      throw error;
    }
  },

  // Create new student
  createStudent: async (data: CreateStudentInput): Promise<Student> => {
    try {
      const response = await api.post<ApiResponse<Student>>('/students', data);
      return response.data.data!;
    } catch (error) {
      handleApiError(error, '创建学生失败');
      throw error;
    }
  },

  // Update student
  updateStudent: async (id: string, data: UpdateStudentInput): Promise<Student> => {
    try {
      const response = await api.put<ApiResponse<Student>>(`/students/${id}`, data);
      return response.data.data!;
    } catch (error) {
      handleApiError(error, '更新学生信息失败');
      throw error;
    }
  },

  // Delete student
  deleteStudent: async (id: string): Promise<void> => {
    try {
      await api.delete<ApiResponse<void>>(`/students/${id}`);
    } catch (error) {
      handleApiError(error, '删除学生失败');
      throw error;
    }
  },
};
