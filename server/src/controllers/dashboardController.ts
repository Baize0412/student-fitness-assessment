// 仪表盘统计控制器
import { Request, Response, NextFunction } from 'express';
import { prisma } from '../utils/prisma.js';
import { sendSuccess } from '../utils/response.js';
import { BMICategory, ScoreGrade } from '@prisma/client';

/**
 * 获取仪表盘统计数据
 * GET /api/dashboard/statistics?semester=2024-1
 */
export const getDashboardStatistics = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { semester } = req.query;

    // 构建查询条件
    const where: any = {};
    if (semester) {
      where.semester = semester as string;
    }

    // 获取所有体测记录 - 优化查询，只选择需要的字段
    const assessments = await prisma.assessment.findMany({
      where,
      select: {
        id: true,
        studentId: true,
        grade: true,
        bmiCategory: true,
        height: true,
        weight: true,
        vitalCapacity: true,
        standingJump: true,
        run50m: true,
        run800m: true,
        run1000m: true,
        sitAndReach: true,
        semester: true,
      },
    });

    // 获取唯一学生数（通过 studentId 去重）
    const uniqueStudentIds = new Set(assessments.map(a => a.studentId));
    const totalStudents = uniqueStudentIds.size;

    // 计算优秀率（评分等级为 EXCELLENT 的学生占比）
    const excellentCount = assessments.filter(a => a.grade === ScoreGrade.EXCELLENT).length;
    const excellentRate = totalStudents > 0 ? (excellentCount / totalStudents) * 100 : 0;

    // 计算需改善人数（评分等级为 FAIL 的学生）
    const needImprovementCount = assessments.filter(a => a.grade === ScoreGrade.FAIL).length;

    // 计算肥胖率（BMI 分类为 OBESE 的学生占比）
    const obeseCount = assessments.filter(a => a.bmiCategory === BMICategory.OBESE).length;
    const obesityRate = totalStudents > 0 ? (obeseCount / totalStudents) * 100 : 0;

    // 计算评分分布数据
    const scoreDistribution = {
      excellent: assessments.filter(a => a.grade === ScoreGrade.EXCELLENT).length,
      good: assessments.filter(a => a.grade === ScoreGrade.GOOD).length,
      pass: assessments.filter(a => a.grade === ScoreGrade.PASS).length,
      fail: assessments.filter(a => a.grade === ScoreGrade.FAIL).length,
    };

    // 计算各体测项目平均完成度（7个指标）
    const calculateAverage = (values: (number | null)[]) => {
      const validValues = values.filter((v): v is number => v !== null);
      return validValues.length > 0
        ? validValues.reduce((sum, v) => sum + v, 0) / validValues.length
        : 0;
    };

    const indicatorAverages = {
      height: calculateAverage(assessments.map(a => a.height)),
      weight: calculateAverage(assessments.map(a => a.weight)),
      vitalCapacity: calculateAverage(assessments.map(a => a.vitalCapacity)),
      standingJump: calculateAverage(assessments.map(a => a.standingJump)),
      run50m: calculateAverage(assessments.map(a => a.run50m)),
      sitAndReach: calculateAverage(assessments.map(a => a.sitAndReach)),
      enduranceRun: calculateAverage([
        ...assessments.map(a => a.run800m),
        ...assessments.map(a => a.run1000m),
      ]),
    };

    // 计算 BMI 分布数据
    const bmiDistribution = {
      underweight: assessments.filter(a => a.bmiCategory === BMICategory.UNDERWEIGHT).length,
      normal: assessments.filter(a => a.bmiCategory === BMICategory.NORMAL).length,
      overweight: assessments.filter(a => a.bmiCategory === BMICategory.OVERWEIGHT).length,
      obese: assessments.filter(a => a.bmiCategory === BMICategory.OBESE).length,
    };

    // 计算多学期趋势数据
    // 获取所有学期的数据
    const allSemesters = await prisma.assessment.findMany({
      select: {
        semester: true,
        grade: true,
        studentId: true,
      },
      orderBy: {
        semester: 'asc',
      },
    });

    // 按学期分组
    const semesterMap = new Map<string, typeof allSemesters>();
    allSemesters.forEach(assessment => {
      if (!semesterMap.has(assessment.semester)) {
        semesterMap.set(assessment.semester, []);
      }
      semesterMap.get(assessment.semester)!.push(assessment);
    });

    // 计算每个学期的优秀率和及格率
    const trendData = Array.from(semesterMap.entries()).map(([sem, data]) => {
      const uniqueStudents = new Set(data.map(d => d.studentId)).size;
      const excellentCnt = data.filter(d => d.grade === ScoreGrade.EXCELLENT).length;
      const passCnt = data.filter(d => 
        d.grade === ScoreGrade.EXCELLENT || 
        d.grade === ScoreGrade.GOOD || 
        d.grade === ScoreGrade.PASS
      ).length;

      return {
        semester: sem,
        excellentRate: uniqueStudents > 0 ? (excellentCnt / uniqueStudents) * 100 : 0,
        passRate: uniqueStudents > 0 ? (passCnt / uniqueStudents) * 100 : 0,
      };
    });

    // 返回统计数据
    sendSuccess(res, {
      overview: {
        totalStudents,
        excellentRate: Number(excellentRate.toFixed(2)),
        needImprovementCount,
        obesityRate: Number(obesityRate.toFixed(2)),
      },
      scoreDistribution,
      indicatorAverages: {
        height: Number(indicatorAverages.height.toFixed(2)),
        weight: Number(indicatorAverages.weight.toFixed(2)),
        vitalCapacity: Number(indicatorAverages.vitalCapacity.toFixed(2)),
        standingJump: Number(indicatorAverages.standingJump.toFixed(2)),
        run50m: Number(indicatorAverages.run50m.toFixed(2)),
        sitAndReach: Number(indicatorAverages.sitAndReach.toFixed(2)),
        enduranceRun: Number(indicatorAverages.enduranceRun.toFixed(2)),
      },
      bmiDistribution,
      trendData,
    });
  } catch (error) {
    next(error);
  }
};
