// 系统设置服务
import api from './api';
import { handleApiError, withRetry, showSuccess } from '../utils/errorHandler';
import type { Settings, BackupData } from '../types';

/**
 * 获取系统设置
 */
export const getSettings = async (): Promise<Settings> => {
  try {
    const response = await withRetry(
      () => api.get('/settings'),
      { maxRetries: 2 }
    );
    return response.data.data;
  } catch (error) {
    handleApiError(error, '获取系统设置失败');
    throw error;
  }
};

/**
 * 更新系统设置
 */
export const updateSettings = async (settings: Partial<Settings>): Promise<Settings> => {
  try {
    const response = await api.put('/settings', settings);
    showSuccess('设置保存成功');
    return response.data.data;
  } catch (error) {
    handleApiError(error, '保存设置失败');
    throw error;
  }
};

/**
 * 导出学生数据
 */
export const exportStudents = async (filters?: {
  grade?: string;
  class?: string;
}): Promise<any[]> => {
  try {
    const response = await api.post('/settings/export/students', null, {
      params: filters,
    });
    return response.data.data;
  } catch (error) {
    handleApiError(error, '导出学生数据失败');
    throw error;
  }
};

/**
 * 导出学生数据为 Excel 文件
 */
export const exportStudentsExcel = async (filters?: {
  grade?: string;
  class?: string;
}): Promise<void> => {
  try {
    const response = await api.post('/settings/export/students', null, {
      params: { ...filters, format: 'excel' },
      responseType: 'blob',
    });
    
    const blob = new Blob([response.data], { 
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
    });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `students_${new Date().toISOString().split('T')[0]}.xlsx`;
    link.click();
    window.URL.revokeObjectURL(url);
    showSuccess('学生数据导出成功');
  } catch (error) {
    handleApiError(error, '导出学生数据失败');
    throw error;
  }
};

/**
 * 导出体测数据
 */
export const exportAssessments = async (filters?: {
  semester?: string;
  grade?: string;
  class?: string;
  startDate?: string;
  endDate?: string;
}): Promise<any[]> => {
  try {
    const response = await api.post('/settings/export/assessments', null, {
      params: filters,
    });
    return response.data.data;
  } catch (error) {
    handleApiError(error, '导出体测数据失败');
    throw error;
  }
};

/**
 * 导出体测数据为 Excel 文件
 */
export const exportAssessmentsExcel = async (filters?: {
  semester?: string;
  grade?: string;
  class?: string;
  startDate?: string;
  endDate?: string;
}): Promise<void> => {
  try {
    const response = await api.post('/settings/export/assessments', null, {
      params: { ...filters, format: 'excel' },
      responseType: 'blob',
    });
    
    const blob = new Blob([response.data], { 
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
    });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `assessments_${new Date().toISOString().split('T')[0]}.xlsx`;
    link.click();
    window.URL.revokeObjectURL(url);
    showSuccess('体测数据导出成功');
  } catch (error) {
    handleApiError(error, '导出体测数据失败');
    throw error;
  }
};

/**
 * 创建数据备份
 */
export const createBackup = async (): Promise<BackupData> => {
  try {
    const response = await api.post('/settings/backup');
    showSuccess('数据备份成功');
    return response.data.data;
  } catch (error) {
    handleApiError(error, '创建数据备份失败');
    throw error;
  }
};

/**
 * 恢复数据备份
 */
export const restoreBackup = async (backupData: BackupData): Promise<void> => {
  try {
    await api.post('/settings/restore', backupData);
    showSuccess('数据恢复成功');
  } catch (error) {
    handleApiError(error, '恢复数据失败');
    throw error;
  }
};
