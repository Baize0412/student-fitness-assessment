// 学生相关类型定义
import { z } from 'zod';
import { Gender } from '@prisma/client';

// 创建学生验证 schema
export const createStudentSchema = z.object({
  studentNo: z.string().min(1, '学号不能为空'),
  name: z.string().min(1, '姓名不能为空'),
  gender: z.nativeEnum(Gender, { message: '性别必须是 MALE 或 FEMALE' }),
  birthDate: z.string().or(z.date()).transform((val) => new Date(val)),
  grade: z.string().min(1, '年级不能为空'),
  class: z.string().min(1, '班级不能为空'),
});

// 更新学生验证 schema
export const updateStudentSchema = createStudentSchema.partial();

// 查询学生列表参数 schema
export const getStudentsQuerySchema = z.object({
  page: z.string().optional().transform((val) => (val ? parseInt(val, 10) : 1)),
  limit: z.string().optional().transform((val) => (val ? parseInt(val, 10) : 10)),
  grade: z.string().optional(),
  class: z.string().optional(),
  gender: z.nativeEnum(Gender).optional(),
  search: z.string().optional(), // 搜索姓名或学号
});

export type CreateStudentInput = z.infer<typeof createStudentSchema>;
export type UpdateStudentInput = z.infer<typeof updateStudentSchema>;
export type GetStudentsQuery = z.infer<typeof getStudentsQuerySchema>;
