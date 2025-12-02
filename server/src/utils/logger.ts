// 日志工具
import fs from 'fs';
import path from 'path';

// 日志级别
export enum LogLevel {
  DEBUG = 'DEBUG',
  INFO = 'INFO',
  WARN = 'WARN',
  ERROR = 'ERROR',
}

// 日志接口
interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  context?: string;
  data?: any;
  stack?: string;
}

// 日志颜色
const colors = {
  DEBUG: '\x1b[36m', // Cyan
  INFO: '\x1b[32m',  // Green
  WARN: '\x1b[33m',  // Yellow
  ERROR: '\x1b[31m', // Red
  RESET: '\x1b[0m',
};

// 日志图标
const icons = {
  DEBUG: '🔍',
  INFO: 'ℹ️ ',
  WARN: '⚠️ ',
  ERROR: '❌',
};

class Logger {
  private logDir: string;
  private enableFileLogging: boolean;

  constructor() {
    this.logDir = path.join(process.cwd(), 'logs');
    this.enableFileLogging = process.env.ENABLE_FILE_LOGGING === 'true';

    // 创建日志目录
    if (this.enableFileLogging && !fs.existsSync(this.logDir)) {
      fs.mkdirSync(this.logDir, { recursive: true });
    }
  }

  private formatMessage(entry: LogEntry): string {
    const { timestamp, level, message, context, data } = entry;
    let formatted = `[${timestamp}] ${level}`;
    
    if (context) {
      formatted += ` [${context}]`;
    }
    
    formatted += `: ${message}`;
    
    if (data) {
      formatted += `\n${JSON.stringify(data, null, 2)}`;
    }
    
    return formatted;
  }

  private writeToFile(entry: LogEntry): void {
    if (!this.enableFileLogging) return;

    const date = new Date().toISOString().split('T')[0];
    const filename = `${date}.log`;
    const filepath = path.join(this.logDir, filename);
    const message = this.formatMessage(entry) + '\n';

    try {
      fs.appendFileSync(filepath, message, 'utf8');
    } catch (error) {
      console.error('Failed to write to log file:', error);
    }
  }

  private log(level: LogLevel, message: string, context?: string, data?: any, stack?: string): void {
    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      message,
      context,
      data,
      stack,
    };

    // 控制台输出（带颜色）
    const color = colors[level];
    const icon = icons[level];
    const contextStr = context ? ` [${context}]` : '';
    
    console.log(
      `${color}${icon} [${entry.timestamp}] ${level}${contextStr}: ${message}${colors.RESET}`
    );

    if (data) {
      console.log(color + JSON.stringify(data, null, 2) + colors.RESET);
    }

    if (stack && level === LogLevel.ERROR) {
      console.log(color + stack + colors.RESET);
    }

    // 写入文件
    this.writeToFile(entry);
  }

  debug(message: string, context?: string, data?: any): void {
    if (process.env.NODE_ENV !== 'production') {
      this.log(LogLevel.DEBUG, message, context, data);
    }
  }

  info(message: string, context?: string, data?: any): void {
    this.log(LogLevel.INFO, message, context, data);
  }

  warn(message: string, context?: string, data?: any): void {
    this.log(LogLevel.WARN, message, context, data);
  }

  error(message: string, context?: string, error?: Error | any): void {
    const data = error instanceof Error ? undefined : error;
    const stack = error instanceof Error ? error.stack : undefined;
    this.log(LogLevel.ERROR, message, context, data, stack);
  }

  // 数据库操作日志
  database(operation: string, table: string, duration?: number, data?: any): void {
    const message = duration 
      ? `${operation} on ${table} (${duration}ms)`
      : `${operation} on ${table}`;
    this.debug(message, 'DATABASE', data);
  }

  // API 请求日志
  api(method: string, url: string, statusCode: number, duration: number): void {
    const message = `${method} ${url} - ${statusCode} (${duration}ms)`;
    if (statusCode >= 500) {
      this.error(message, 'API');
    } else if (statusCode >= 400) {
      this.warn(message, 'API');
    } else {
      this.info(message, 'API');
    }
  }

  // 业务逻辑日志
  business(action: string, details?: any): void {
    this.info(action, 'BUSINESS', details);
  }

  // 安全日志
  security(event: string, details?: any): void {
    this.warn(event, 'SECURITY', details);
  }
}

// 导出单例
export const logger = new Logger();
