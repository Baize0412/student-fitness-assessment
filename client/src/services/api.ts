import axios, { AxiosError, type AxiosInstance, type AxiosResponse } from 'axios';
import type { ApiResponse } from '../types';
import { errorLogger, ErrorType } from '../utils/errorHandler';

// Create axios instance
const api: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // Add auth token if available
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    errorLogger.log(ErrorType.UNKNOWN, 'Request interceptor error', error);
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response: AxiosResponse<ApiResponse<any>>) => {
    return response;
  },
  (error: AxiosError<ApiResponse<any>>) => {
    // Enhanced error logging
    if (error.response) {
      // Server responded with error
      const { status, data } = error.response;
      const errorMessage = data.error?.message || '请求失败';
      
      switch (status) {
        case 400:
          errorLogger.log(
            ErrorType.VALIDATION,
            data.error?.message || '请求参数错误',
            data.error?.details
          );
          break;
        case 401:
          errorLogger.log(ErrorType.SERVER, '未授权，请登录', { status });
          break;
        case 403:
          errorLogger.log(ErrorType.SERVER, '没有权限访问', { status });
          break;
        case 404:
          errorLogger.log(ErrorType.SERVER, '请求的资源不存在', { status });
          break;
        case 500:
          errorLogger.log(
            ErrorType.SERVER,
            '服务器错误，请稍后重试',
            data.error?.details
          );
          break;
        default:
          errorLogger.log(ErrorType.SERVER, errorMessage, { status, data });
      }
    } else if (error.request) {
      // Request made but no response
      errorLogger.log(
        ErrorType.NETWORK,
        '网络错误，请检查网络连接',
        { request: error.request }
      );
    } else {
      // Something else happened
      errorLogger.log(ErrorType.UNKNOWN, error.message, error);
    }
    
    return Promise.reject(error);
  }
);

export default api;
