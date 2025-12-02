// 请求日志中间件
import { Request, Response, NextFunction } from 'express';

// 请求日志接口
interface RequestLog {
  timestamp: string;
  method: string;
  url: string;
  statusCode: number;
  duration: number;
  ip?: string;
  userAgent?: string;
  userId?: string;
}

// 请求日志记录器
class RequestLogger {
  private logs: RequestLog[] = [];
  private maxLogs = 1000;

  log(requestLog: RequestLog): void {
    this.logs.push(requestLog);
    
    // 保持日志数量在限制内
    if (this.logs.length > this.maxLogs) {
      this.logs.shift();
    }

    // 根据状态码使用不同的日志级别
    const logMessage = `[${requestLog.timestamp}] ${requestLog.method} ${requestLog.url} - ${requestLog.statusCode} - ${requestLog.duration}ms`;
    
    if (requestLog.statusCode >= 500) {
      console.error('❌', logMessage);
    } else if (requestLog.statusCode >= 400) {
      console.warn('⚠️ ', logMessage);
    } else if (requestLog.statusCode >= 300) {
      console.info('↪️ ', logMessage);
    } else {
      console.log('✅', logMessage);
    }

    // 记录慢请求
    if (requestLog.duration > 1000) {
      console.warn(`🐌 SLOW REQUEST: ${requestLog.method} ${requestLog.url} took ${requestLog.duration}ms`);
    }
  }

  getLogs(): RequestLog[] {
    return [...this.logs];
  }

  clearLogs(): void {
    this.logs = [];
  }

  // 获取统计信息
  getStats(): {
    total: number;
    success: number;
    clientError: number;
    serverError: number;
    averageDuration: number;
  } {
    const total = this.logs.length;
    const success = this.logs.filter(log => log.statusCode >= 200 && log.statusCode < 300).length;
    const clientError = this.logs.filter(log => log.statusCode >= 400 && log.statusCode < 500).length;
    const serverError = this.logs.filter(log => log.statusCode >= 500).length;
    const averageDuration = total > 0 
      ? this.logs.reduce((sum, log) => sum + log.duration, 0) / total 
      : 0;

    return {
      total,
      success,
      clientError,
      serverError,
      averageDuration: Math.round(averageDuration),
    };
  }
}

export const requestLoggerInstance = new RequestLogger();

// 请求日志中间件
export const requestLogger = (req: Request, res: Response, next: NextFunction): void => {
  const start = Date.now();
  
  // 记录响应完成时间
  res.on('finish', () => {
    const duration = Date.now() - start;
    const timestamp = new Date().toISOString();
    
    requestLoggerInstance.log({
      timestamp,
      method: req.method,
      url: req.originalUrl,
      statusCode: res.statusCode,
      duration,
      ip: req.ip || req.socket.remoteAddress,
      userAgent: req.get('user-agent'),
      userId: (req as any).userId, // 如果有用户认证
    });
  });
  
  next();
};
