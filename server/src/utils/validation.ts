// 验证工具函数
import { z, ZodSchema } from 'zod';
import { Request, Response, NextFunction } from 'express';
import { AppError } from '../middleware/errorHandler.js';

/**
 * 验证请求体
 */
export const validateBody = (schema: ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (error) {
      next(error);
    }
  };
};

/**
 * 验证查询参数
 */
export const validateQuery = (schema: ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      req.query = schema.parse(req.query) as any;
      next();
    } catch (error) {
      next(error);
    }
  };
};

/**
 * 验证路径参数
 */
export const validateParams = (schema: ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      req.params = schema.parse(req.params) as any;
      next();
    } catch (error) {
      next(error);
    }
  };
};

/**
 * 验证数据范围
 */
export const validateRange = (
  value: number,
  min: number,
  max: number,
  fieldName: string
): void => {
  if (value < min || value > max) {
    throw new AppError(
      400,
      'VALIDATION_ERROR',
      `${fieldName}应在${min}-${max}之间`,
      { value, min, max, field: fieldName }
    );
  }
};

/**
 * 验证必填字段
 */
export const validateRequired = (value: any, fieldName: string): void => {
  if (value === undefined || value === null || value === '') {
    throw new AppError(
      400,
      'VALIDATION_ERROR',
      `${fieldName}不能为空`,
      { field: fieldName }
    );
  }
};

/**
 * 验证日期格式
 */
export const validateDate = (dateString: string, fieldName: string): Date => {
  const date = new Date(dateString);
  if (isNaN(date.getTime())) {
    throw new AppError(
      400,
      'VALIDATION_ERROR',
      `${fieldName}格式无效`,
      { value: dateString, field: fieldName }
    );
  }
  return date;
};

/**
 * 验证枚举值
 */
export const validateEnum = <T extends string>(
  value: string,
  enumValues: T[],
  fieldName: string
): T => {
  if (!enumValues.includes(value as T)) {
    throw new AppError(
      400,
      'VALIDATION_ERROR',
      `${fieldName}必须是以下值之一: ${enumValues.join(', ')}`,
      { value, allowedValues: enumValues, field: fieldName }
    );
  }
  return value as T;
};

/**
 * 验证数组长度
 */
export const validateArrayLength = (
  array: any[],
  min: number,
  max: number,
  fieldName: string
): void => {
  if (array.length < min || array.length > max) {
    throw new AppError(
      400,
      'VALIDATION_ERROR',
      `${fieldName}长度应在${min}-${max}之间`,
      { length: array.length, min, max, field: fieldName }
    );
  }
};

/**
 * 验证字符串长度
 */
export const validateStringLength = (
  value: string,
  min: number,
  max: number,
  fieldName: string
): void => {
  if (value.length < min || value.length > max) {
    throw new AppError(
      400,
      'VALIDATION_ERROR',
      `${fieldName}长度应在${min}-${max}个字符之间`,
      { length: value.length, min, max, field: fieldName }
    );
  }
};

/**
 * 验证正数
 */
export const validatePositive = (value: number, fieldName: string): void => {
  if (value <= 0) {
    throw new AppError(
      400,
      'VALIDATION_ERROR',
      `${fieldName}必须是正数`,
      { value, field: fieldName }
    );
  }
};

/**
 * 验证整数
 */
export const validateInteger = (value: number, fieldName: string): void => {
  if (!Number.isInteger(value)) {
    throw new AppError(
      400,
      'VALIDATION_ERROR',
      `${fieldName}必须是整数`,
      { value, field: fieldName }
    );
  }
};
