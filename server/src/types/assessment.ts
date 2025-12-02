// 体测记录相关类型定义
import { z } from 'zod';

// 创建体测记录验证 schema
export const createAssessmentSchema = z.object({
  studentId: z.string().min(1, '学生ID不能为空'),
  semester: z.string().min(1, '学期不能为空'),
  testDate: z.string().or(z.date()).transform((val) => new Date(val)),
  height: z.number().min(50, '身高应在50-250cm之间').max(250, '身高应在50-250cm之间'),
  weight: z.number().min(10, '体重应在10-200kg之间').max(200, '体重应在10-200kg之间'),
  vitalCapacity: z.number().positive('肺活量必须为正数').optional(),
  standingJump: z.number().positive('立定跳远必须为正数').optional(),
  pullUps: z.number().int('引体向上必须为整数').nonnegative('引体向上不能为负数').optional(),
  sitUps: z.number().int('仰卧起坐必须为整数').nonnegative('仰卧起坐不能为负数').optional(),
  run50m: z.number().positive('50米跑必须为正数').optional(),
  run800m: z.number().positive('800米跑必须为正数').optional(),
  run1000m: z.number().positive('1000米跑必须为正数').optional(),
  sitAndReach: z.number().optional(),
});

// 更新体测记录验证 schema
export const updateAssessmentSchema = createAssessmentSchema.partial().omit({ studentId: true });

// 批量创建体测记录验证 schema
export const batchCreateAssessmentSchema = z.object({
  assessments: z.array(createAssessmentSchema).min(1, '至少需要一条体测记录'),
});

export type CreateAssessmentInput = z.infer<typeof createAssessmentSchema>;
export type UpdateAssessmentInput = z.infer<typeof updateAssessmentSchema>;
export type BatchCreateAssessmentInput = z.infer<typeof batchCreateAssessmentSchema>;
