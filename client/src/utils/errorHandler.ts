import { message } from 'antd';
import { AxiosError } from 'axios';
import type { ApiResponse } from '../types';

// Error types
export const ErrorType = {
  NETWORK: 'NETWORK',
  VALIDATION: 'VALIDATION',
  SERVER: 'SERVER',
  UNKNOWN: 'UNKNOWN',
} as const;

export type ErrorType = typeof ErrorType[keyof typeof ErrorType];

// Error log interface
interface ErrorLog {
  type: ErrorType;
  message: string;
  timestamp: Date;
  details?: any;
  stack?: string;
}

// Error logger
class ErrorLogger {
  private logs: ErrorLog[] = [];
  private maxLogs = 100;

  log(type: ErrorType, errorMessage: string, details?: any, stack?: string) {
    const log: ErrorLog = {
      type,
      message: errorMessage,
      timestamp: new Date(),
      details,
      stack,
    };

    this.logs.push(log);

    // Keep only the last maxLogs entries
    if (this.logs.length > this.maxLogs) {
      this.logs.shift();
    }

    // Log to console
    console.error(`[${type}] ${errorMessage}`, {
      timestamp: log.timestamp.toISOString(),
      details,
      stack,
    });
  }

  getLogs(): ErrorLog[] {
    return [...this.logs];
  }

  clearLogs() {
    this.logs = [];
  }
}

export const errorLogger = new ErrorLogger();

// Retry configuration
interface RetryConfig {
  maxRetries?: number;
  retryDelay?: number;
  retryableStatuses?: number[];
}

const defaultRetryConfig: Required<RetryConfig> = {
  maxRetries: 3,
  retryDelay: 1000,
  retryableStatuses: [408, 429, 500, 502, 503, 504],
};

// Sleep utility for retry delay
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Retry wrapper for async functions
export async function withRetry<T>(
  fn: () => Promise<T>,
  config: RetryConfig = {}
): Promise<T> {
  const { maxRetries, retryDelay, retryableStatuses } = {
    ...defaultRetryConfig,
    ...config,
  };

  let lastError: any;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;

      // Check if error is retryable
      if (error instanceof AxiosError) {
        const status = error.response?.status;
        const isRetryable = status && retryableStatuses.includes(status);

        if (!isRetryable || attempt === maxRetries) {
          throw error;
        }

        // Show retry message
        if (attempt < maxRetries) {
          message.warning(`请求失败，正在重试 (${attempt + 1}/${maxRetries})...`);
          await sleep(retryDelay * (attempt + 1)); // Exponential backoff
        }
      } else {
        throw error;
      }
    }
  }

  throw lastError;
}

// Handle API errors
export function handleApiError(error: unknown, customMessage?: string): string {
  let errorMessage = customMessage || '操作失败';
  let errorType: ErrorType = ErrorType.UNKNOWN;
  let details: any = null;

  if (error instanceof AxiosError) {
    const response = error.response as AxiosResponse<ApiResponse<any>> | undefined;

    if (response) {
      // Server responded with error
      errorType = ErrorType.SERVER;
      errorMessage = response.data?.error?.message || errorMessage;
      details = response.data?.error?.details;

      switch (response.status) {
        case 400:
          errorType = ErrorType.VALIDATION;
          errorMessage = response.data?.error?.message || '请求参数错误';
          break;
        case 401:
          errorMessage = '未授权，请登录';
          break;
        case 403:
          errorMessage = '没有权限访问';
          break;
        case 404:
          errorMessage = '请求的资源不存在';
          break;
        case 500:
          errorMessage = '服务器错误，请稍后重试';
          break;
        case 503:
          errorMessage = '服务暂时不可用，请稍后重试';
          break;
      }
    } else if (error.request) {
      // Request made but no response
      errorType = ErrorType.NETWORK;
      errorMessage = '网络错误，请检查网络连接';
    } else {
      // Something else happened
      errorMessage = error.message || errorMessage;
    }
  } else if (error instanceof Error) {
    errorMessage = error.message;
    details = error.stack;
  }

  // Log error
  errorLogger.log(
    errorType,
    errorMessage,
    details,
    error instanceof Error ? error.stack : undefined
  );

  // Show error message
  message.error(errorMessage);

  return errorMessage;
}

// Handle validation errors
export function handleValidationError(
  errors: Record<string, string[]> | string
): void {
  if (typeof errors === 'string') {
    message.error(errors);
    errorLogger.log(ErrorType.VALIDATION, errors);
    return;
  }

  // Show first error
  const firstField = Object.keys(errors)[0];
  const firstError = errors[firstField]?.[0];

  if (firstError) {
    message.error(firstError);
    errorLogger.log(ErrorType.VALIDATION, firstError, errors);
  }
}

// Show success message
export function showSuccess(msg: string) {
  message.success(msg);
}

// Show warning message
export function showWarning(msg: string) {
  message.warning(msg);
}

// Show info message
export function showInfo(msg: string) {
  message.info(msg);
}

// Network error retry handler
export async function handleNetworkError<T>(
  fn: () => Promise<T>,
  errorMessage?: string
): Promise<T | null> {
  try {
    return await withRetry(fn, {
      maxRetries: 2,
      retryDelay: 1000,
    });
  } catch (error) {
    handleApiError(error, errorMessage);
    return null;
  }
}

// Type for AxiosResponse
interface AxiosResponse<T = any> {
  data: T;
  status: number;
  statusText: string;
  headers: any;
  config: any;
}
