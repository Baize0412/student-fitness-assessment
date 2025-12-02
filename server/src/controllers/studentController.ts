// 学生管理控制器
import { Request, Response, NextFunction } from 'express';
import { prisma } from '../utils/prisma.js';
import { sendSuccess } from '../utils/response.js';
import { AppError } from '../middleware/errorHandler.js';
import { logger } from '../utils/logger.js';
import {
  createStudentSchema,
  updateStudentSchema,
  getStudentsQuerySchema,
  CreateStudentInput,
  UpdateStudentInput,
  GetStudentsQuery,
} from '../types/student.js';

/**
 * 创建学生
 * POST /api/students
 */
export const createStudent = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    logger.debug('Creating student', 'StudentController', { body: req.body });
    
    const validatedData = createStudentSchema.parse(req.body) as CreateStudentInput;

    // 检查学号是否已存在
    const existingStudent = await prisma.student.findUnique({
      where: { studentNo: validatedData.studentNo },
    });

    if (existingStudent) {
      logger.warn('Duplicate student number', 'StudentController', { 
        studentNo: validatedData.studentNo 
      });
      throw new AppError(400, 'DUPLICATE_STUDENT_NO', '学号已存在');
    }

    const student = await prisma.student.create({
      data: validatedData,
    });

    logger.info('Student created successfully', 'StudentController', { 
      studentId: student.id,
      studentNo: student.studentNo 
    });

    sendSuccess(res, student, '学生创建成功', 201);
  } catch (error) {
    logger.error('Failed to create student', 'StudentController', error);
    next(error);
  }
};

/**
 * 获取学生列表
 * GET /api/students
 */
export const getStudents = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const query = getStudentsQuerySchema.parse(req.query) as GetStudentsQuery;
    const { page = 1, limit = 10, grade, class: className, gender, search } = query;

    const skip = (page - 1) * limit;

    // 构建查询条件
    const where: any = {};
    if (grade) where.grade = grade;
    if (className) where.class = className;
    if (gender) where.gender = gender;
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { studentNo: { contains: search } },
      ];
    }

    // 查询学生列表和总数 - 优化查询性能
    const [students, total] = await Promise.all([
      prisma.student.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          studentNo: true,
          name: true,
          gender: true,
          birthDate: true,
          grade: true,
          class: true,
          createdAt: true,
          updatedAt: true,
          assessments: {
            select: {
              id: true,
              semester: true,
              testDate: true,
              totalScore: true,
              grade: true,
            },
            orderBy: { testDate: 'desc' },
            take: 1, // 只获取最新的一条体测记录
          },
        },
      }),
      prisma.student.count({ where }),
    ]);

    // 返回符合前端 PaginatedResponse 格式的数据
    sendSuccess(res, {
      data: students,
      total,
      page,
      pageSize: limit,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 获取学生详情
 * GET /api/students/:id
 */
export const getStudentById = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    const student = await prisma.student.findUnique({
      where: { id },
      include: {
        assessments: {
          orderBy: { testDate: 'desc' },
        },
      },
    });

    if (!student) {
      throw new AppError(404, 'STUDENT_NOT_FOUND', '学生不存在');
    }

    sendSuccess(res, student);
  } catch (error) {
    next(error);
  }
};

/**
 * 更新学生信息
 * PUT /api/students/:id
 */
export const updateStudent = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const validatedData = updateStudentSchema.parse(req.body) as UpdateStudentInput;

    // 检查学生是否存在
    const existingStudent = await prisma.student.findUnique({
      where: { id },
    });

    if (!existingStudent) {
      throw new AppError(404, 'STUDENT_NOT_FOUND', '学生不存在');
    }

    // 如果更新学号，检查新学号是否已被使用
    if (validatedData.studentNo && validatedData.studentNo !== existingStudent.studentNo) {
      const duplicateStudent = await prisma.student.findUnique({
        where: { studentNo: validatedData.studentNo },
      });

      if (duplicateStudent) {
        throw new AppError(400, 'DUPLICATE_STUDENT_NO', '学号已存在');
      }
    }

    const student = await prisma.student.update({
      where: { id },
      data: validatedData,
    });

    sendSuccess(res, student, '学生信息更新成功');
  } catch (error) {
    next(error);
  }
};

/**
 * 删除学生
 * DELETE /api/students/:id
 */
export const deleteStudent = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    logger.debug('Deleting student', 'StudentController', { studentId: id });

    // 检查学生是否存在
    const existingStudent = await prisma.student.findUnique({
      where: { id },
    });

    if (!existingStudent) {
      logger.warn('Student not found for deletion', 'StudentController', { studentId: id });
      throw new AppError(404, 'STUDENT_NOT_FOUND', '学生不存在');
    }

    // 删除学生（级联删除体测记录）
    await prisma.student.delete({
      where: { id },
    });

    logger.info('Student deleted successfully', 'StudentController', { 
      studentId: id,
      studentNo: existingStudent.studentNo 
    });

    sendSuccess(res, null, '学生删除成功');
  } catch (error) {
    logger.error('Failed to delete student', 'StudentController', error);
    next(error);
  }
};
