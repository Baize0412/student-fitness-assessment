// 全局错误处理中间件
import { Request, Response, NextFunction } from 'express';
import { sendError } from '../utils/response.js';

// 错误日志接口
interface ErrorLog {
  timestamp: string;
  method: string;
  url: string;
  statusCode: number;
  errorCode: string;
  message: string;
  stack?: string;
  details?: any;
  userId?: string;
  ip?: string;
}

// 错误日志记录器
class ErrorLogger {
  private logs: ErrorLog[] = [];
  private maxLogs = 1000;

  log(errorLog: ErrorLog): void {
    this.logs.push(errorLog);
    
    // 保持日志数量在限制内
    if (this.logs.length > this.maxLogs) {
      this.logs.shift();
    }

    // 根据错误级别输出不同的日志
    const logMessage = `[${errorLog.timestamp}] ${errorLog.method} ${errorLog.url} - ${errorLog.statusCode} ${errorLog.errorCode}: ${errorLog.message}`;
    
    if (errorLog.statusCode >= 500) {
      console.error('❌ SERVER ERROR:', logMessage);
      if (errorLog.stack && process.env.NODE_ENV !== 'production') {
        console.error('Stack:', errorLog.stack);
      }
    } else if (errorLog.statusCode >= 400) {
      console.warn('⚠️  CLIENT ERROR:', logMessage);
    }

    if (errorLog.details) {
      console.error('Details:', JSON.stringify(errorLog.details, null, 2));
    }
  }

  getLogs(): ErrorLog[] {
    return [...this.logs];
  }

  clearLogs(): void {
    this.logs = [];
  }
}

export const errorLogger = new ErrorLogger();

// 自定义应用错误类
export class AppError extends Error {
  constructor(
    public statusCode: number,
    public code: string,
    message: string,
    public details?: any
  ) {
    super(message);
    this.name = 'AppError';
    Error.captureStackTrace(this, this.constructor);
  }
}

// Prisma 错误映射
const prismaErrorMap: Record<string, { code: string; message: string; status: number }> = {
  P2000: { code: 'INVALID_INPUT', message: '输入的数据值过长', status: 400 },
  P2001: { code: 'NOT_FOUND', message: '记录不存在', status: 404 },
  P2002: { code: 'DUPLICATE_ERROR', message: '该记录已存在，违反唯一性约束', status: 400 },
  P2003: { code: 'FOREIGN_KEY_ERROR', message: '外键约束失败', status: 400 },
  P2004: { code: 'CONSTRAINT_ERROR', message: '数据库约束失败', status: 400 },
  P2005: { code: 'INVALID_VALUE', message: '字段值无效', status: 400 },
  P2006: { code: 'INVALID_VALUE', message: '提供的值对字段类型无效', status: 400 },
  P2007: { code: 'VALIDATION_ERROR', message: '数据验证错误', status: 400 },
  P2008: { code: 'QUERY_ERROR', message: '查询解析失败', status: 400 },
  P2009: { code: 'QUERY_ERROR', message: '查询验证失败', status: 400 },
  P2010: { code: 'QUERY_ERROR', message: '原始查询失败', status: 500 },
  P2011: { code: 'NULL_CONSTRAINT', message: '必填字段不能为空', status: 400 },
  P2012: { code: 'MISSING_VALUE', message: '缺少必需的值', status: 400 },
  P2013: { code: 'MISSING_ARGUMENT', message: '缺少必需的参数', status: 400 },
  P2014: { code: 'RELATION_ERROR', message: '关系违规', status: 400 },
  P2015: { code: 'NOT_FOUND', message: '未找到相关记录', status: 404 },
  P2016: { code: 'QUERY_ERROR', message: '查询解释错误', status: 400 },
  P2017: { code: 'RELATION_ERROR', message: '关系未连接', status: 400 },
  P2018: { code: 'NOT_FOUND', message: '未找到所需的连接记录', status: 404 },
  P2019: { code: 'INVALID_INPUT', message: '输入错误', status: 400 },
  P2020: { code: 'OUT_OF_RANGE', message: '值超出范围', status: 400 },
  P2021: { code: 'TABLE_NOT_FOUND', message: '表不存在', status: 500 },
  P2022: { code: 'COLUMN_NOT_FOUND', message: '列不存在', status: 500 },
  P2023: { code: 'INCONSISTENT_DATA', message: '数据不一致', status: 500 },
  P2024: { code: 'TIMEOUT', message: '连接池超时', status: 503 },
  P2025: { code: 'NOT_FOUND', message: '未找到要操作的记录', status: 404 },
  P2026: { code: 'UNSUPPORTED', message: '不支持的数据库功能', status: 400 },
  P2027: { code: 'DATABASE_ERROR', message: '数据库执行期间发生多个错误', status: 500 },
};

// 处理 Prisma 错误
function handlePrismaError(err: any): { code: string; message: string; status: number; details?: any } {
  const errorInfo = prismaErrorMap[err.code];
  
  if (errorInfo) {
    return {
      ...errorInfo,
      details: {
        prismaCode: err.code,
        meta: err.meta,
      },
    };
  }

  // 未知的 Prisma 错误
  return {
    code: 'DATABASE_ERROR',
    message: '数据库操作失败',
    status: 500,
    details: {
      prismaCode: err.code,
      meta: err.meta,
    },
  };
}

// 处理 Zod 验证错误
function handleZodError(err: any): { code: string; message: string; status: number; details: any } {
  const errors = err.errors.map((e: any) => ({
    field: e.path.join('.'),
    message: e.message,
    code: e.code,
  }));

  // 生成友好的错误消息
  const firstError = errors[0];
  const message = firstError 
    ? `${firstError.field}: ${firstError.message}`
    : '数据验证失败';

  return {
    code: 'VALIDATION_ERROR',
    message,
    status: 400,
    details: errors,
  };
}

// 全局错误处理中间件
export const errorHandler = (
  err: Error | AppError,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  let statusCode = 500;
  let errorCode = 'INTERNAL_ERROR';
  let message = '服务器内部错误';
  let details: any = undefined;

  // 处理自定义应用错误
  if (err instanceof AppError) {
    statusCode = err.statusCode;
    errorCode = err.code;
    message = err.message;
    details = err.details;
  }
  // 处理 Prisma 错误
  else if (err.name === 'PrismaClientKnownRequestError') {
    const prismaError = handlePrismaError(err);
    statusCode = prismaError.status;
    errorCode = prismaError.code;
    message = prismaError.message;
    details = prismaError.details;
  }
  // 处理 Prisma 验证错误
  else if (err.name === 'PrismaClientValidationError') {
    statusCode = 400;
    errorCode = 'VALIDATION_ERROR';
    message = '数据验证失败，请检查输入参数';
    details = { originalError: err.message };
  }
  // 处理 Prisma 初始化错误
  else if (err.name === 'PrismaClientInitializationError') {
    statusCode = 503;
    errorCode = 'DATABASE_CONNECTION_ERROR';
    message = '数据库连接失败';
  }
  // 处理 Zod 验证错误
  else if (err.name === 'ZodError') {
    const zodError = handleZodError(err);
    statusCode = zodError.status;
    errorCode = zodError.code;
    message = zodError.message;
    details = zodError.details;
  }
  // 处理其他错误
  else {
    message = process.env.NODE_ENV === 'production' 
      ? '服务器内部错误' 
      : err.message;
  }

  // 记录错误日志
  errorLogger.log({
    timestamp: new Date().toISOString(),
    method: req.method,
    url: req.originalUrl,
    statusCode,
    errorCode,
    message,
    stack: process.env.NODE_ENV !== 'production' ? err.stack : undefined,
    details,
    userId: (req as any).userId, // 如果有用户认证
    ip: req.ip || req.socket.remoteAddress,
  });

  // 发送错误响应
  sendError(res, errorCode, message, statusCode, details);
};

// 404 处理
export const notFoundHandler = (req: Request, res: Response): void => {
  errorLogger.log({
    timestamp: new Date().toISOString(),
    method: req.method,
    url: req.originalUrl,
    statusCode: 404,
    errorCode: 'NOT_FOUND',
    message: `路由 ${req.originalUrl} 不存在`,
    ip: req.ip || req.socket.remoteAddress,
  });

  sendError(res, 'NOT_FOUND', `路由 ${req.originalUrl} 不存在`, 404);
};

// 异步错误包装器
export const asyncHandler = (fn: Function) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};
