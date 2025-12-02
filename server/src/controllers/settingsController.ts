// 系统设置控制器
import { Request, Response } from 'express';
import { prisma } from '../utils/prisma.js';
import { sendSuccess, sendError } from '../utils/response.js';
import { z } from 'zod';
import * as XLSX from 'xlsx';

// 设置验证 schema
const settingsSchema = z.object({
  schoolName: z.string().min(1, '学校名称不能为空'),
  academicYear: z.string().min(1, '学年不能为空'),
  semester: z.string().min(1, '学期不能为空'),
  scoringStandardVersion: z.string().min(1, '评分标准版本不能为空'),
});

/**
 * 获取系统设置
 */
export const getSettings = async (_req: Request, res: Response) => {
  try {
    // 获取第一条设置记录，如果不存在则创建默认设置
    let settings = await prisma.settings.findFirst();
    
    if (!settings) {
      settings = await prisma.settings.create({
        data: {
          schoolName: '学校名称',
          academicYear: '2024-2025',
          semester: '秋季',
          scoringStandardVersion: '2014版',
        },
      });
    }
    
    sendSuccess(res, settings, '获取系统设置成功');
  } catch (error) {
    console.error('获取系统设置失败:', error);
    sendError(res, 'GET_SETTINGS_ERROR', '获取系统设置失败', 500);
  }
};

/**
 * 更新系统设置
 */
export const updateSettings = async (req: Request, res: Response) => {
  try {
    // 验证请求数据
    const validatedData = settingsSchema.parse(req.body);
    
    // 获取现有设置
    let settings = await prisma.settings.findFirst();
    
    if (!settings) {
      // 如果不存在，创建新设置
      settings = await prisma.settings.create({
        data: validatedData,
      });
    } else {
      // 更新现有设置
      settings = await prisma.settings.update({
        where: { id: settings.id },
        data: validatedData,
      });
    }
    
    sendSuccess(res, settings, '更新系统设置成功');
  } catch (error) {
    if (error instanceof z.ZodError) {
      const zodError = error as z.ZodError;
      sendError(res, 'VALIDATION_ERROR', zodError.issues[0].message, 400);
      return;
    }
    console.error('更新系统设置失败:', error);
    sendError(res, 'UPDATE_SETTINGS_ERROR', '更新系统设置失败', 500);
  }
};

/**
 * 导出学生数据
 */
export const exportStudents = async (req: Request, res: Response) => {
  try {
    const { grade, class: className, format } = req.query;
    
    // 构建查询条件
    const where: any = {};
    if (grade) where.grade = grade as string;
    if (className) where.class = className as string;
    
    // 获取学生数据
    const students = await prisma.student.findMany({
      where,
      include: {
        assessments: {
          orderBy: { testDate: 'desc' },
          take: 1, // 只获取最新的体测记录
        },
      },
      orderBy: [
        { grade: 'asc' },
        { class: 'asc' },
        { studentNo: 'asc' },
      ],
    });
    
    // 格式化数据用于导出
    const exportData = students.map(student => ({
      学号: student.studentNo,
      姓名: student.name,
      性别: student.gender === 'MALE' ? '男' : '女',
      出生日期: new Date(student.birthDate).toLocaleDateString('zh-CN'),
      年级: student.grade,
      班级: student.class,
      最新测试日期: student.assessments[0] 
        ? new Date(student.assessments[0].testDate).toLocaleDateString('zh-CN')
        : '',
      总分: student.assessments[0]?.totalScore || '',
      等级: getGradeLabel(student.assessments[0]?.grade || ''),
    }));
    
    // 如果请求格式为 excel，生成 Excel 文件
    if (format === 'excel') {
      const ws = XLSX.utils.json_to_sheet(exportData);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, '学生数据');
      
      const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
      
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', `attachment; filename=students_${new Date().toISOString().split('T')[0]}.xlsx`);
      res.send(buffer);
    } else {
      // 返回 JSON 数据
      sendSuccess(res, exportData, '导出学生数据成功');
    }
  } catch (error) {
    console.error('导出学生数据失败:', error);
    sendError(res, 'EXPORT_STUDENTS_ERROR', '导出学生数据失败', 500);
  }
};

/**
 * 导出体测数据
 */
export const exportAssessments = async (req: Request, res: Response) => {
  try {
    const { semester, grade, class: className, startDate, endDate, format } = req.query;
    
    // 构建查询条件
    const where: any = {};
    if (semester) where.semester = semester as string;
    
    // 日期范围筛选
    if (startDate || endDate) {
      where.testDate = {};
      if (startDate) where.testDate.gte = new Date(startDate as string);
      if (endDate) where.testDate.lte = new Date(endDate as string);
    }
    
    // 获取体测数据
    const assessments = await prisma.assessment.findMany({
      where,
      include: {
        student: true,
      },
      orderBy: [
        { testDate: 'desc' },
      ],
    });
    
    // 根据学生筛选条件过滤
    let filteredAssessments = assessments;
    if (grade || className) {
      filteredAssessments = assessments.filter(assessment => {
        if (grade && assessment.student.grade !== grade) return false;
        if (className && assessment.student.class !== className) return false;
        return true;
      });
    }
    
    // 格式化数据用于导出
    const exportData = filteredAssessments.map(assessment => ({
      学号: assessment.student.studentNo,
      姓名: assessment.student.name,
      性别: assessment.student.gender === 'MALE' ? '男' : '女',
      年级: assessment.student.grade,
      班级: assessment.student.class,
      学期: assessment.semester,
      测试日期: new Date(assessment.testDate).toLocaleDateString('zh-CN'),
      身高: assessment.height,
      体重: assessment.weight,
      BMI: assessment.bmi.toFixed(2),
      BMI分类: getBMICategoryLabel(assessment.bmiCategory),
      肺活量: assessment.vitalCapacity || '',
      立定跳远: assessment.standingJump || '',
      '50米跑': assessment.run50m || '',
      坐位体前屈: assessment.sitAndReach || '',
      引体向上: assessment.pullUps || '',
      仰卧起坐: assessment.sitUps || '',
      '800米跑': assessment.run800m || '',
      '1000米跑': assessment.run1000m || '',
      总分: assessment.totalScore.toFixed(1),
      等级: getGradeLabel(assessment.grade),
    }));
    
    // 如果请求格式为 excel，生成 Excel 文件
    if (format === 'excel') {
      const ws = XLSX.utils.json_to_sheet(exportData);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, '体测数据');
      
      const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
      
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', `attachment; filename=assessments_${new Date().toISOString().split('T')[0]}.xlsx`);
      res.send(buffer);
    } else {
      // 返回 JSON 数据
      sendSuccess(res, exportData, '导出体测数据成功');
    }
  } catch (error) {
    console.error('导出体测数据失败:', error);
    sendError(res, 'EXPORT_ASSESSMENTS_ERROR', '导出体测数据失败', 500);
  }
};

/**
 * 创建数据备份
 */
export const createBackup = async (_req: Request, res: Response) => {
  try {
    // 获取所有数据
    const students = await prisma.student.findMany({
      include: {
        assessments: true,
      },
    });
    
    const settings = await prisma.settings.findFirst();
    
    // 创建备份数据对象
    const backupData = {
      version: '1.0',
      timestamp: new Date().toISOString(),
      data: {
        students,
        settings,
      },
    };
    
    sendSuccess(res, backupData, '创建数据备份成功');
  } catch (error) {
    console.error('创建数据备份失败:', error);
    sendError(res, 'CREATE_BACKUP_ERROR', '创建数据备份失败', 500);
  }
};

/**
 * 恢复数据备份
 */
export const restoreBackup = async (req: Request, res: Response) => {
  try {
    const { data } = req.body;
    
    if (!data || !data.students) {
      sendError(res, 'INVALID_BACKUP_DATA', '无效的备份数据', 400);
      return;
    }
    
    // 使用事务恢复数据
    await prisma.$transaction(async (tx) => {
      // 清空现有数据
      await tx.assessment.deleteMany({});
      await tx.student.deleteMany({});
      
      // 恢复学生数据
      for (const student of data.students) {
        const { assessments, ...studentData } = student;
        
        // 创建学生
        await tx.student.create({
          data: {
            ...studentData,
            birthDate: new Date(studentData.birthDate),
            createdAt: new Date(studentData.createdAt),
            updatedAt: new Date(studentData.updatedAt),
          },
        });
        
        // 创建体测记录
        for (const assessment of assessments) {
          await tx.assessment.create({
            data: {
              ...assessment,
              testDate: new Date(assessment.testDate),
              createdAt: new Date(assessment.createdAt),
              updatedAt: new Date(assessment.updatedAt),
            },
          });
        }
      }
      
      // 恢复设置
      if (data.settings) {
        const existingSettings = await tx.settings.findFirst();
        if (existingSettings) {
          await tx.settings.update({
            where: { id: existingSettings.id },
            data: {
              schoolName: data.settings.schoolName,
              academicYear: data.settings.academicYear,
              semester: data.settings.semester,
              scoringStandardVersion: data.settings.scoringStandardVersion,
            },
          });
        } else {
          await tx.settings.create({
            data: {
              schoolName: data.settings.schoolName,
              academicYear: data.settings.academicYear,
              semester: data.settings.semester,
              scoringStandardVersion: data.settings.scoringStandardVersion,
            },
          });
        }
      }
    });
    
    sendSuccess(res, null, '恢复数据备份成功');
  } catch (error) {
    console.error('恢复数据备份失败:', error);
    sendError(res, 'RESTORE_BACKUP_ERROR', '恢复数据备份失败', 500);
  }
};

// 辅助函数：获取 BMI 分类标签
function getBMICategoryLabel(category: string): string {
  const labels: Record<string, string> = {
    UNDERWEIGHT: '偏瘦',
    NORMAL: '正常',
    OVERWEIGHT: '超重',
    OBESE: '肥胖',
  };
  return labels[category] || category;
}

// 辅助函数：获取等级标签
function getGradeLabel(grade: string): string {
  const labels: Record<string, string> = {
    EXCELLENT: '优秀',
    GOOD: '良好',
    PASS: '及格',
    FAIL: '不及格',
  };
  return labels[grade] || grade;
}
