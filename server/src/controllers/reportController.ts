// 报告生成控制器
import { Request, Response, NextFunction } from 'express';
import { prisma } from '../utils/prisma.js';
import { sendSuccess, sendError } from '../utils/response.js';
import { BMICategory, ScoreGrade } from '@prisma/client';

/**
 * 获取个人报告数据
 * GET /api/reports/student/:studentId?semester=2024-1
 */
export const getStudentReport = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { studentId } = req.params;
    const { semester } = req.query;

    // 获取学生基本信息
    const student = await prisma.student.findUnique({
      where: { id: studentId },
    });

    if (!student) {
      sendError(res, 'STUDENT_NOT_FOUND', '学生不存在', 404);
      return;
    }

    // 构建查询条件
    const where: any = { studentId };
    if (semester) {
      where.semester = semester as string;
    }

    // 获取学生的体测记录
    const assessments = await prisma.assessment.findMany({
      where,
      orderBy: {
        testDate: 'desc',
      },
    });

    if (assessments.length === 0) {
      sendError(res, 'NO_ASSESSMENT_DATA', '该学生暂无体测数据', 404);
      return;
    }

    // 获取最新的体测记录
    const latestAssessment = assessments[0];

    // 计算历史数据趋势
    const historicalData = assessments.map(a => ({
      semester: a.semester,
      testDate: a.testDate,
      totalScore: a.totalScore,
      grade: a.grade,
      bmi: a.bmi,
      bmiCategory: a.bmiCategory,
    }));

    // 生成改进建议
    const suggestions = generateStudentSuggestions(latestAssessment);

    // 构建报告数据
    const reportData = {
      // 学生信息
      studentInfo: {
        id: student.id,
        studentNo: student.studentNo,
        name: student.name,
        gender: student.gender,
        birthDate: student.birthDate,
        grade: student.grade,
        class: student.class,
      },
      // 总体概况
      overview: {
        semester: latestAssessment.semester,
        testDate: latestAssessment.testDate,
        totalScore: latestAssessment.totalScore,
        grade: latestAssessment.grade,
        bmi: latestAssessment.bmi,
        bmiCategory: latestAssessment.bmiCategory,
      },
      // 详细数据
      detailedData: {
        height: latestAssessment.height,
        weight: latestAssessment.weight,
        vitalCapacity: latestAssessment.vitalCapacity,
        standingJump: latestAssessment.standingJump,
        pullUps: latestAssessment.pullUps,
        sitUps: latestAssessment.sitUps,
        run50m: latestAssessment.run50m,
        run800m: latestAssessment.run800m,
        run1000m: latestAssessment.run1000m,
        sitAndReach: latestAssessment.sitAndReach,
      },
      // 图表数据（雷达图用）
      chartData: {
        labels: ['身高体重', '肺活量', '立定跳远', '50米跑', '耐力跑', '坐位体前屈', '力量'],
        values: [
          calculateIndicatorScore(latestAssessment.bmi, 'bmi'),
          calculateIndicatorScore(latestAssessment.vitalCapacity, 'vitalCapacity'),
          calculateIndicatorScore(latestAssessment.standingJump, 'standingJump'),
          calculateIndicatorScore(latestAssessment.run50m, 'run50m'),
          calculateIndicatorScore(
            latestAssessment.run800m || latestAssessment.run1000m,
            'enduranceRun'
          ),
          calculateIndicatorScore(latestAssessment.sitAndReach, 'sitAndReach'),
          calculateIndicatorScore(
            latestAssessment.pullUps || latestAssessment.sitUps,
            'strength'
          ),
        ],
      },
      // 历史数据
      historicalData,
      // 改进建议
      suggestions,
    };

    sendSuccess(res, reportData);
  } catch (error) {
    next(error);
  }
};

/**
 * 获取班级报告数据
 * GET /api/reports/class/:grade/:class?semester=2024-1
 */
export const getClassReport = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { grade, class: className } = req.params;
    const { semester } = req.query;

    // 获取班级所有学生
    const students = await prisma.student.findMany({
      where: {
        grade,
        class: className,
      },
    });

    if (students.length === 0) {
      sendError(res, 'NO_STUDENTS_FOUND', '该班级暂无学生', 404);
      return;
    }

    // 构建查询条件
    const where: any = {
      student: {
        is: {
          grade,
          class: className,
        },
      },
    };
    if (semester) {
      where.semester = semester as string;
    }

    // 获取班级所有体测记录
    const assessments = await prisma.assessment.findMany({
      where,
      include: {
        student: {
          select: {
            id: true,
            studentNo: true,
            name: true,
            gender: true,
          },
        },
      },
    });

    if (assessments.length === 0) {
      sendError(res, 'NO_ASSESSMENT_DATA', '该班级暂无体测数据', 404);
      return;
    }

    // 计算班级统计数据
    const totalStudents = new Set(assessments.map(a => a.studentId)).size;
    const averageScore =
      assessments.reduce((sum, a) => sum + a.totalScore, 0) / assessments.length;

    // 评分等级分布
    const gradeDistribution = {
      excellent: assessments.filter(a => a.grade === ScoreGrade.EXCELLENT).length,
      good: assessments.filter(a => a.grade === ScoreGrade.GOOD).length,
      pass: assessments.filter(a => a.grade === ScoreGrade.PASS).length,
      fail: assessments.filter(a => a.grade === ScoreGrade.FAIL).length,
    };

    // BMI 分布
    const bmiDistribution = {
      underweight: assessments.filter(a => a.bmiCategory === BMICategory.UNDERWEIGHT).length,
      normal: assessments.filter(a => a.bmiCategory === BMICategory.NORMAL).length,
      overweight: assessments.filter(a => a.bmiCategory === BMICategory.OVERWEIGHT).length,
      obese: assessments.filter(a => a.bmiCategory === BMICategory.OBESE).length,
    };

    // 各项指标平均值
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
    };

    // 学生列表（每个学生的最新成绩）
    const studentMap = new Map<string, any>();
    assessments.forEach(assessment => {
      const existing = studentMap.get(assessment.studentId);
      if (!existing || new Date(assessment.testDate) > new Date(existing.testDate)) {
        studentMap.set(assessment.studentId, {
          studentId: assessment.student.id,
          studentNo: assessment.student.studentNo,
          name: assessment.student.name,
          gender: assessment.student.gender,
          totalScore: assessment.totalScore,
          grade: assessment.grade,
          bmi: assessment.bmi,
          bmiCategory: assessment.bmiCategory,
          testDate: assessment.testDate,
        });
      }
    });
    const studentList = Array.from(studentMap.values());

    // 生成班级改进建议
    const suggestions = generateClassSuggestions(gradeDistribution, bmiDistribution, totalStudents);

    // 构建报告数据
    const reportData = {
      // 班级信息
      classInfo: {
        grade,
        class: className,
        totalStudents,
        semester: semester || '全部学期',
      },
      // 总体概况
      overview: {
        totalStudents,
        averageScore: Number(averageScore.toFixed(2)),
        excellentRate: Number(((gradeDistribution.excellent / totalStudents) * 100).toFixed(2)),
        passRate: Number(
          (((gradeDistribution.excellent + gradeDistribution.good + gradeDistribution.pass) /
            totalStudents) *
            100).toFixed(2)
        ),
        obesityRate: Number(((bmiDistribution.obese / totalStudents) * 100).toFixed(2)),
      },
      // 详细数据
      detailedData: {
        gradeDistribution,
        bmiDistribution,
        indicatorAverages: {
          height: Number(indicatorAverages.height.toFixed(2)),
          weight: Number(indicatorAverages.weight.toFixed(2)),
          vitalCapacity: Number(indicatorAverages.vitalCapacity.toFixed(2)),
          standingJump: Number(indicatorAverages.standingJump.toFixed(2)),
          run50m: Number(indicatorAverages.run50m.toFixed(2)),
          sitAndReach: Number(indicatorAverages.sitAndReach.toFixed(2)),
        },
      },
      // 图表数据
      chartData: {
        gradeDistribution,
        bmiDistribution,
      },
      // 学生列表
      studentList,
      // 改进建议
      suggestions,
    };

    sendSuccess(res, reportData);
  } catch (error) {
    next(error);
  }
};

/**
 * 获取年级报告数据
 * GET /api/reports/grade/:grade?semester=2024-1
 */
export const getGradeReport = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { grade } = req.params;
    const { semester } = req.query;

    // 获取年级所有学生
    const students = await prisma.student.findMany({
      where: { grade },
    });

    if (students.length === 0) {
      sendError(res, 'NO_STUDENTS_FOUND', '该年级暂无学生', 404);
      return;
    }

    // 构建查询条件
    const where: any = {
      student: {
        is: { grade },
      },
    };
    if (semester) {
      where.semester = semester as string;
    }

    // 获取年级所有体测记录
    const assessments = await prisma.assessment.findMany({
      where,
      include: {
        student: {
          select: {
            id: true,
            studentNo: true,
            name: true,
            gender: true,
            class: true,
          },
        },
      },
    });

    if (assessments.length === 0) {
      sendError(res, 'NO_ASSESSMENT_DATA', '该年级暂无体测数据', 404);
      return;
    }

    // 计算年级统计数据
    const totalStudents = new Set(assessments.map(a => a.studentId)).size;
    const averageScore =
      assessments.reduce((sum, a) => sum + a.totalScore, 0) / assessments.length;

    // 评分等级分布
    const gradeDistribution = {
      excellent: assessments.filter(a => a.grade === ScoreGrade.EXCELLENT).length,
      good: assessments.filter(a => a.grade === ScoreGrade.GOOD).length,
      pass: assessments.filter(a => a.grade === ScoreGrade.PASS).length,
      fail: assessments.filter(a => a.grade === ScoreGrade.FAIL).length,
    };

    // BMI 分布
    const bmiDistribution = {
      underweight: assessments.filter(a => a.bmiCategory === BMICategory.UNDERWEIGHT).length,
      normal: assessments.filter(a => a.bmiCategory === BMICategory.NORMAL).length,
      overweight: assessments.filter(a => a.bmiCategory === BMICategory.OVERWEIGHT).length,
      obese: assessments.filter(a => a.bmiCategory === BMICategory.OBESE).length,
    };

    // 各项指标平均值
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
    };

    // 按班级统计
    const classMap = new Map<string, any>();
    assessments.forEach(assessment => {
      const className = assessment.student.class;
      if (!classMap.has(className)) {
        classMap.set(className, {
          class: className,
          students: new Set<string>(),
          totalScore: 0,
          count: 0,
          excellent: 0,
          good: 0,
          pass: 0,
          fail: 0,
        });
      }
      const classData = classMap.get(className)!;
      classData.students.add(assessment.studentId);
      classData.totalScore += assessment.totalScore;
      classData.count += 1;
      if (assessment.grade === ScoreGrade.EXCELLENT) classData.excellent += 1;
      if (assessment.grade === ScoreGrade.GOOD) classData.good += 1;
      if (assessment.grade === ScoreGrade.PASS) classData.pass += 1;
      if (assessment.grade === ScoreGrade.FAIL) classData.fail += 1;
    });

    const classComparison = Array.from(classMap.values()).map(classData => ({
      class: classData.class,
      totalStudents: classData.students.size,
      averageScore: Number((classData.totalScore / classData.count).toFixed(2)),
      excellentRate: Number(((classData.excellent / classData.students.size) * 100).toFixed(2)),
      passRate: Number(
        (((classData.excellent + classData.good + classData.pass) / classData.students.size) *
          100).toFixed(2)
      ),
    }));

    // 生成年级改进建议
    const suggestions = generateGradeSuggestions(
      gradeDistribution,
      bmiDistribution,
      totalStudents,
      classComparison
    );

    // 构建报告数据
    const reportData = {
      // 年级信息
      gradeInfo: {
        grade,
        totalStudents,
        totalClasses: classMap.size,
        semester: semester || '全部学期',
      },
      // 总体概况
      overview: {
        totalStudents,
        averageScore: Number(averageScore.toFixed(2)),
        excellentRate: Number(((gradeDistribution.excellent / totalStudents) * 100).toFixed(2)),
        passRate: Number(
          (((gradeDistribution.excellent + gradeDistribution.good + gradeDistribution.pass) /
            totalStudents) *
            100).toFixed(2)
        ),
        obesityRate: Number(((bmiDistribution.obese / totalStudents) * 100).toFixed(2)),
      },
      // 详细数据
      detailedData: {
        gradeDistribution,
        bmiDistribution,
        indicatorAverages: {
          height: Number(indicatorAverages.height.toFixed(2)),
          weight: Number(indicatorAverages.weight.toFixed(2)),
          vitalCapacity: Number(indicatorAverages.vitalCapacity.toFixed(2)),
          standingJump: Number(indicatorAverages.standingJump.toFixed(2)),
          run50m: Number(indicatorAverages.run50m.toFixed(2)),
          sitAndReach: Number(indicatorAverages.sitAndReach.toFixed(2)),
        },
      },
      // 图表数据
      chartData: {
        gradeDistribution,
        bmiDistribution,
      },
      // 班级对比
      classComparison,
      // 改进建议
      suggestions,
    };

    sendSuccess(res, reportData);
  } catch (error) {
    next(error);
  }
};

/**
 * 计算指标得分（用于雷达图）
 * 简化版本，返回 0-100 的分数
 */
function calculateIndicatorScore(value: number | null | undefined, indicator: string): number {
  if (value === null || value === undefined) return 0;

  // 这里使用简化的评分逻辑，实际应该根据国家标准
  switch (indicator) {
    case 'bmi':
      // BMI 在 18.5-24 之间为满分
      if (value >= 18.5 && value <= 24) return 100;
      if (value < 18.5) return Math.max(0, 100 - (18.5 - value) * 10);
      return Math.max(0, 100 - (value - 24) * 10);
    case 'vitalCapacity':
      // 肺活量，假设 3000ml 为满分
      return Math.min(100, (value / 3000) * 100);
    case 'standingJump':
      // 立定跳远，假设 200cm 为满分
      return Math.min(100, (value / 200) * 100);
    case 'run50m':
      // 50米跑，时间越短越好，假设 7秒为满分
      return Math.min(100, Math.max(0, (10 - value) / 3 * 100));
    case 'enduranceRun':
      // 耐力跑，假设 200秒为满分
      return Math.min(100, Math.max(0, (300 - value) / 100 * 100));
    case 'sitAndReach':
      // 坐位体前屈，假设 20cm 为满分
      return Math.min(100, (value / 20) * 100);
    case 'strength':
      // 力量项目，假设 15次为满分
      return Math.min(100, (value / 15) * 100);
    default:
      return 0;
  }
}

/**
 * 生成学生个人改进建议
 */
function generateStudentSuggestions(assessment: any): string[] {
  const suggestions: string[] = [];

  // BMI 建议
  if (assessment.bmiCategory === BMICategory.UNDERWEIGHT) {
    suggestions.push('体重偏轻，建议增加营养摄入，适当进行力量训练以增加肌肉量');
  } else if (assessment.bmiCategory === BMICategory.OVERWEIGHT) {
    suggestions.push('体重超标，建议控制饮食，增加有氧运动，每周至少3次，每次30分钟以上');
  } else if (assessment.bmiCategory === BMICategory.OBESE) {
    suggestions.push('体重严重超标，建议制定科学的减重计划，控制热量摄入，加强体育锻炼');
  }

  // 肺活量建议
  if (assessment.vitalCapacity && assessment.vitalCapacity < 2000) {
    suggestions.push('肺活量偏低，建议多进行游泳、跑步等有氧运动，提升心肺功能');
  }

  // 柔韧性建议
  if (assessment.sitAndReach && assessment.sitAndReach < 5) {
    suggestions.push('柔韧性较差，建议每天进行10-15分钟的拉伸训练，提高身体灵活度');
  }

  // 力量建议
  if (assessment.pullUps !== null && assessment.pullUps < 5) {
    suggestions.push('上肢力量不足，建议进行引体向上、俯卧撑等力量训练');
  }
  if (assessment.sitUps !== null && assessment.sitUps < 30) {
    suggestions.push('核心力量不足，建议进行仰卧起坐、平板支撑等核心训练');
  }

  // 速度建议
  if (assessment.run50m && assessment.run50m > 9) {
    suggestions.push('速度较慢，建议进行短距离冲刺训练，提高爆发力和速度');
  }

  // 耐力建议
  const enduranceTime = assessment.run800m || assessment.run1000m;
  if (enduranceTime && enduranceTime > 300) {
    suggestions.push('耐力不足，建议进行长距离慢跑训练，逐步提高耐力水平');
  }

  // 如果没有特别需要改进的地方
  if (suggestions.length === 0) {
    suggestions.push('体质健康状况良好，继续保持良好的运动习惯');
    suggestions.push('建议保持每周3-5次的体育锻炼，每次30-60分钟');
  }

  return suggestions;
}

/**
 * 生成班级改进建议
 */
function generateClassSuggestions(
  gradeDistribution: any,
  bmiDistribution: any,
  totalStudents: number
): string[] {
  const suggestions: string[] = [];

  const excellentRate = (gradeDistribution.excellent / totalStudents) * 100;
  const failRate = (gradeDistribution.fail / totalStudents) * 100;
  const obesityRate = (bmiDistribution.obese / totalStudents) * 100;

  if (excellentRate < 20) {
    suggestions.push('班级优秀率偏低，建议加强体育课质量，增加课外体育活动');
  }

  if (failRate > 10) {
    suggestions.push('不及格学生较多，建议对体质较弱的学生进行针对性辅导和训练');
  }

  if (obesityRate > 10) {
    suggestions.push('肥胖率较高，建议开展健康饮食教育，控制学生体重增长');
  }

  suggestions.push('建议每周组织2-3次班级体育活动，提高学生参与积极性');
  suggestions.push('建立体质健康档案，定期跟踪学生体测数据变化');

  return suggestions;
}

/**
 * 生成年级改进建议
 */
function generateGradeSuggestions(
  gradeDistribution: any,
  bmiDistribution: any,
  totalStudents: number,
  classComparison: any[]
): string[] {
  const suggestions: string[] = [];

  const excellentRate = (gradeDistribution.excellent / totalStudents) * 100;
  const failRate = (gradeDistribution.fail / totalStudents) * 100;
  const obesityRate = (bmiDistribution.obese / totalStudents) * 100;

  if (excellentRate < 20) {
    suggestions.push('年级整体优秀率偏低，建议加强体育教学改革，提高教学质量');
  }

  if (failRate > 10) {
    suggestions.push('不及格学生较多，建议制定年级体质提升计划，重点关注薄弱环节');
  }

  if (obesityRate > 10) {
    suggestions.push('肥胖率较高，建议开展年级健康教育活动，培养学生良好的生活习惯');
  }

  // 班级差异分析
  if (classComparison.length > 1) {
    const avgScores = classComparison.map(c => c.averageScore);
    const maxScore = Math.max(...avgScores);
    const minScore = Math.min(...avgScores);
    if (maxScore - minScore > 10) {
      suggestions.push('班级间差异较大，建议加强班级间交流，推广优秀班级的经验做法');
    }
  }

  suggestions.push('建议组织年级体育竞赛活动，激发学生运动热情');
  suggestions.push('建立年级体质健康监测机制，定期分析数据并调整训练方案');

  return suggestions;
}
