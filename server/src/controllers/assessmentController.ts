// 体测记录管理控制器
import { Request, Response, NextFunction } from 'express';
import { prisma } from '../utils/prisma.js';
import { sendSuccess } from '../utils/response.js';
import { AppError } from '../middleware/errorHandler.js';
import {
  createAssessmentSchema,
  updateAssessmentSchema,
  batchCreateAssessmentSchema,
  CreateAssessmentInput,
  UpdateAssessmentInput,
  BatchCreateAssessmentInput,
} from '../types/assessment.js';
import {
  calculateBMI,
  getBMICategory,
  calculateTotalScore,
  getScoreGrade,
} from '../utils/calculations.js';

/**
 * 创建体测记录
 * POST /api/assessments
 */
export const createAssessment = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const validatedData = createAssessmentSchema.parse(req.body) as CreateAssessmentInput;

    // 检查学生是否存在
    const student = await prisma.student.findUnique({
      where: { id: validatedData.studentId },
    });

    if (!student) {
      throw new AppError(404, 'STUDENT_NOT_FOUND', '学生不存在');
    }

    // 计算 BMI 和评分
    const bmi = calculateBMI(validatedData.weight, validatedData.height);
    const bmiCategory = getBMICategory(bmi);
    const totalScore = calculateTotalScore({
      gender: student.gender,
      ...validatedData,
    });
    const grade = getScoreGrade(totalScore);

    // 创建体测记录
    const assessment = await prisma.assessment.create({
      data: {
        ...validatedData,
        bmi,
        bmiCategory,
        totalScore,
        grade,
      },
      include: {
        student: {
          select: {
            id: true,
            studentNo: true,
            name: true,
            gender: true,
            grade: true,
            class: true,
          },
        },
      },
    });

    sendSuccess(res, assessment, '体测记录创建成功', 201);
  } catch (error) {
    next(error);
  }
};

/**
 * 批量创建体测记录
 * POST /api/assessments/batch
 */
export const batchCreateAssessments = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const validatedData = batchCreateAssessmentSchema.parse(req.body) as BatchCreateAssessmentInput;

    const results = {
      success: [] as any[],
      failed: [] as any[],
    };

    // 逐条处理体测记录
    for (let i = 0; i < validatedData.assessments.length; i++) {
      const assessmentData = validatedData.assessments[i];
      
      try {
        // 检查学生是否存在
        const student = await prisma.student.findUnique({
          where: { id: assessmentData.studentId },
        });

        if (!student) {
          results.failed.push({
            index: i,
            data: assessmentData,
            error: '学生不存在',
          });
          continue;
        }

        // 计算 BMI 和评分
        const bmi = calculateBMI(assessmentData.weight, assessmentData.height);
        const bmiCategory = getBMICategory(bmi);
        const totalScore = calculateTotalScore({
          gender: student.gender,
          ...assessmentData,
        });
        const grade = getScoreGrade(totalScore);

        // 创建体测记录
        const assessment = await prisma.assessment.create({
          data: {
            ...assessmentData,
            bmi,
            bmiCategory,
            totalScore,
            grade,
          },
        });

        results.success.push(assessment);
      } catch (error: any) {
        results.failed.push({
          index: i,
          data: assessmentData,
          error: error.message || '创建失败',
        });
      }
    }

    sendSuccess(
      res,
      results,
      `批量创建完成：成功 ${results.success.length} 条，失败 ${results.failed.length} 条`,
      201
    );
  } catch (error) {
    next(error);
  }
};

/**
 * 获取体测记录详情
 * GET /api/assessments/:id
 */
export const getAssessmentById = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    const assessment = await prisma.assessment.findUnique({
      where: { id },
      include: {
        student: {
          select: {
            id: true,
            studentNo: true,
            name: true,
            gender: true,
            birthDate: true,
            grade: true,
            class: true,
          },
        },
      },
    });

    if (!assessment) {
      throw new AppError(404, 'ASSESSMENT_NOT_FOUND', '体测记录不存在');
    }

    sendSuccess(res, assessment);
  } catch (error) {
    next(error);
  }
};

/**
 * 更新体测记录
 * PUT /api/assessments/:id
 */
export const updateAssessment = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const validatedData = updateAssessmentSchema.parse(req.body) as UpdateAssessmentInput;

    // 检查体测记录是否存在
    const existingAssessment = await prisma.assessment.findUnique({
      where: { id },
      include: { student: true },
    });

    if (!existingAssessment) {
      throw new AppError(404, 'ASSESSMENT_NOT_FOUND', '体测记录不存在');
    }

    // 如果更新了身高或体重，重新计算 BMI
    let updateData: any = { ...validatedData };
    
    const height = validatedData.height ?? existingAssessment.height;
    const weight = validatedData.weight ?? existingAssessment.weight;

    if (validatedData.height || validatedData.weight) {
      updateData.bmi = calculateBMI(weight, height);
      updateData.bmiCategory = getBMICategory(updateData.bmi);
    }

    // 重新计算总分
    const totalScore = calculateTotalScore({
      gender: existingAssessment.student.gender,
      height,
      weight,
      vitalCapacity: validatedData.vitalCapacity ?? existingAssessment.vitalCapacity ?? undefined,
      standingJump: validatedData.standingJump ?? existingAssessment.standingJump ?? undefined,
      pullUps: validatedData.pullUps ?? existingAssessment.pullUps ?? undefined,
      sitUps: validatedData.sitUps ?? existingAssessment.sitUps ?? undefined,
      run50m: validatedData.run50m ?? existingAssessment.run50m ?? undefined,
      run800m: validatedData.run800m ?? existingAssessment.run800m ?? undefined,
      run1000m: validatedData.run1000m ?? existingAssessment.run1000m ?? undefined,
      sitAndReach: validatedData.sitAndReach ?? existingAssessment.sitAndReach ?? undefined,
    });

    updateData.totalScore = totalScore;
    updateData.grade = getScoreGrade(totalScore);

    const assessment = await prisma.assessment.update({
      where: { id },
      data: updateData,
      include: {
        student: {
          select: {
            id: true,
            studentNo: true,
            name: true,
            gender: true,
            grade: true,
            class: true,
          },
        },
      },
    });

    sendSuccess(res, assessment, '体测记录更新成功');
  } catch (error) {
    next(error);
  }
};

/**
 * 删除体测记录
 * DELETE /api/assessments/:id
 */
export const deleteAssessment = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    // 检查体测记录是否存在
    const existingAssessment = await prisma.assessment.findUnique({
      where: { id },
    });

    if (!existingAssessment) {
      throw new AppError(404, 'ASSESSMENT_NOT_FOUND', '体测记录不存在');
    }

    await prisma.assessment.delete({
      where: { id },
    });

    sendSuccess(res, null, '体测记录删除成功');
  } catch (error) {
    next(error);
  }
};

/**
 * 获取学生的所有体测记录
 * GET /api/students/:id/assessments
 */
export const getStudentAssessments = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    // 检查学生是否存在
    const student = await prisma.student.findUnique({
      where: { id },
    });

    if (!student) {
      throw new AppError(404, 'STUDENT_NOT_FOUND', '学生不存在');
    }

    const assessments = await prisma.assessment.findMany({
      where: { studentId: id },
      orderBy: { testDate: 'desc' },
    });

    sendSuccess(res, assessments);
  } catch (error) {
    next(error);
  }
};
