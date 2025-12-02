// 统一的 API 响应格式工具函数
import { Response } from 'express';
import { ApiSuccessResponse, ApiErrorResponse } from '../types/api.js';

/**
 * 发送成功响应
 */
export const sendSuccess = <T>(
  res: Response,
  data: T,
  message?: string,
  statusCode: number = 200
): void => {
  const response: ApiSuccessResponse<T> = {
    success: true,
    data,
    ...(message && { message })
  };
  res.status(statusCode).json(response);
};

/**
 * 发送错误响应
 */
export const sendError = (
  res: Response,
  code: string,
  message: string,
  statusCode: number = 400,
  details?: any
): void => {
  const response: ApiErrorResponse = {
    success: false,
    error: {
      code,
      message,
      ...(details && { details })
    }
  };
  res.status(statusCode).json(response);
};
