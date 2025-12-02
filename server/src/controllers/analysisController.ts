// 数据分析控制器
import { Request, Response, NextFunction } from 'express';
import { prisma } from '../utils/prisma.js';
import { sendSuccess, sendError } from '../utils/response.js';
import { BMICategory, ScoreGrade, Gender } from '@prisma/client';

/**
 * 获取数据分析统计数据
 * GET /api/analysis/statistics
 * 支持多维度筛选：年级、班级、性别、日期范围、学期
 */
export const getAnalysisStatistics = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { grade, class: className, gender, startDate, endDate, semester } = req.query;

    // 构建查询条件
    const where: any = {};
    
    if (semester) {
      where.semester = semester as string;
    }
    
    if (startDate || endDate) {
      where.testDate = {};
      if (startDate) {
        where.testDate.gte = new Date(startDate as string);
      }
      if (endDate) {
        where.testDate.lte = new Date(endDate as string);
      }
    }

    // 学生相关筛选条件
    const studentWhere: any = {};
    if (grade) {
      studentWhere.grade = grade as string;
    }
    if (className) {
      studentWhere.class = className as string;
    }
    if (gender) {
      studentWhere.gender = gender as Gender;
    }

    // 如果有学生筛选条件，需要关联查询
    if (Object.keys(studentWhere).length > 0) {
      where.student = {
        is: studentWhere,
      };
    }

    // 获取符合条件的体测记录
    const assessments = await prisma.assessment.findMany({
      where,
      include: {
        student: {
          select: {
            id: true,
            name: true,
            gender: true,
            grade: true,
            class: true,
          },
        },
      },
    });

    // 计算各项指标平均分数据（7个指标）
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

    // 计算性别分布数据（男生、女生人数）
    const maleCount = assessments.filter(a => a.student.gender === Gender.MALE).length;
    const femaleCount = assessments.filter(a => a.student.gender === Gender.FEMALE).length;
    
    const genderDistribution = {
      male: maleCount,
      female: femaleCount,
    };

    // 计算 BMI 分类数据（分男女，4个分类）
    const maleAssessments = assessments.filter(a => a.student.gender === Gender.MALE);
    const femaleAssessments = assessments.filter(a => a.student.gender === Gender.FEMALE);

    const bmiClassification = {
      male: {
        underweight: maleAssessments.filter(a => a.bmiCategory === BMICategory.UNDERWEIGHT).length,
        normal: maleAssessments.filter(a => a.bmiCategory === BMICategory.NORMAL).length,
        overweight: maleAssessments.filter(a => a.bmiCategory === BMICategory.OVERWEIGHT).length,
        obese: maleAssessments.filter(a => a.bmiCategory === BMICategory.OBESE).length,
      },
      female: {
        underweight: femaleAssessments.filter(a => a.bmiCategory === BMICategory.UNDERWEIGHT).length,
        normal: femaleAssessments.filter(a => a.bmiCategory === BMICategory.NORMAL).length,
        overweight: femaleAssessments.filter(a => a.bmiCategory === BMICategory.OVERWEIGHT).length,
        obese: femaleAssessments.filter(a => a.bmiCategory === BMICategory.OBESE).length,
      },
    };

    // 计算评分等级分布数据（分男女，4个等级）
    const gradeDistribution = {
      male: {
        excellent: maleAssessments.filter(a => a.grade === ScoreGrade.EXCELLENT).length,
        good: maleAssessments.filter(a => a.grade === ScoreGrade.GOOD).length,
        pass: maleAssessments.filter(a => a.grade === ScoreGrade.PASS).length,
        fail: maleAssessments.filter(a => a.grade === ScoreGrade.FAIL).length,
      },
      female: {
        excellent: femaleAssessments.filter(a => a.grade === ScoreGrade.EXCELLENT).length,
        good: femaleAssessments.filter(a => a.grade === ScoreGrade.GOOD).length,
        pass: femaleAssessments.filter(a => a.grade === ScoreGrade.PASS).length,
        fail: femaleAssessments.filter(a => a.grade === ScoreGrade.FAIL).length,
      },
    };

    // 返回统计数据
    sendSuccess(res, {
      indicatorAverages: {
        height: Number(indicatorAverages.height.toFixed(2)),
        weight: Number(indicatorAverages.weight.toFixed(2)),
        vitalCapacity: Number(indicatorAverages.vitalCapacity.toFixed(2)),
        standingJump: Number(indicatorAverages.standingJump.toFixed(2)),
        run50m: Number(indicatorAverages.run50m.toFixed(2)),
        sitAndReach: Number(indicatorAverages.sitAndReach.toFixed(2)),
        enduranceRun: Number(indicatorAverages.enduranceRun.toFixed(2)),
      },
      genderDistribution,
      bmiClassification,
      gradeDistribution,
      totalRecords: assessments.length,
    });
  } catch (error) {
    next(error);
  }
};


/**
 * AI 智能分析
 * POST /api/analysis/ai
 * 接收统计数据，调用大模型 API 生成分析文本
 */
export const generateAIAnalysis = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { statistics } = req.body;

    if (!statistics) {
      sendError(res, 'MISSING_STATISTICS', '缺少统计数据', 400);
      return;
    }

    // 检查是否配置了 OpenAI API Key
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      // 如果没有配置 API Key，返回模拟的分析结果
      const mockAnalysis = generateMockAnalysis(statistics);
      sendSuccess(res, mockAnalysis);
      return;
    }

    // 构建 Prompt
    const prompt = buildAnalysisPrompt(statistics);

    // 调用 OpenAI API
    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-3.5-turbo',
          messages: [
            {
              role: 'system',
              content: '你是一位体育教育专家，擅长分析学生体质健康数据并提供专业建议。',
            },
            {
              role: 'user',
              content: prompt,
            },
          ],
          temperature: 0.7,
          max_tokens: 1000,
        }),
      });

      if (!response.ok) {
        throw new Error(`OpenAI API error: ${response.statusText}`);
      }

      const data: any = await response.json();
      const analysisText = data.choices?.[0]?.message?.content || '';

      // 解析 AI 返回的文本，提取关键发现和改善建议
      const analysis = parseAIResponse(analysisText);
      sendSuccess(res, analysis);
    } catch (apiError) {
      console.error('OpenAI API error:', apiError);
      // API 调用失败时返回模拟结果
      const mockAnalysis = generateMockAnalysis(statistics);
      sendSuccess(res, mockAnalysis);
    }
  } catch (error) {
    next(error);
  }
};

/**
 * 构建分析 Prompt
 */
function buildAnalysisPrompt(statistics: any): string {
  const { indicatorAverages, genderDistribution, bmiClassification, gradeDistribution, totalRecords } = statistics;

  return `请分析以下学生体质健康数据：

数据概况：
- 总记录数：${totalRecords}
- 男生人数：${genderDistribution.male}
- 女生人数：${genderDistribution.female}

各项指标平均值：
- 身高：${indicatorAverages.height} cm
- 体重：${indicatorAverages.weight} kg
- 肺活量：${indicatorAverages.vitalCapacity} ml
- 立定跳远：${indicatorAverages.standingJump} cm
- 50米跑：${indicatorAverages.run50m} 秒
- 坐位体前屈：${indicatorAverages.sitAndReach} cm
- 耐力跑：${indicatorAverages.enduranceRun} 秒

BMI 分类（男生）：
- 偏瘦：${bmiClassification.male.underweight} 人
- 正常：${bmiClassification.male.normal} 人
- 超重：${bmiClassification.male.overweight} 人
- 肥胖：${bmiClassification.male.obese} 人

BMI 分类（女生）：
- 偏瘦：${bmiClassification.female.underweight} 人
- 正常：${bmiClassification.female.normal} 人
- 超重：${bmiClassification.female.overweight} 人
- 肥胖：${bmiClassification.female.obese} 人

评分等级（男生）：
- 优秀：${gradeDistribution.male.excellent} 人
- 良好：${gradeDistribution.male.good} 人
- 及格：${gradeDistribution.male.pass} 人
- 不及格：${gradeDistribution.male.fail} 人

评分等级（女生）：
- 优秀：${gradeDistribution.female.excellent} 人
- 良好：${gradeDistribution.female.good} 人
- 及格：${gradeDistribution.female.pass} 人
- 不及格：${gradeDistribution.female.fail} 人

请提供：
1. 数据分析总结（100字以内）
2. 关键发现（3-5条，每条30字以内）
3. 改善建议（3-5条具体措施，每条50字以内）

请按以下格式返回：
【数据分析总结】
[总结内容]

【关键发现】
1. [发现1]
2. [发现2]
3. [发现3]

【改善建议】
1. [建议1]
2. [建议2]
3. [建议3]`;
}

/**
 * 解析 AI 返回的文本
 */
function parseAIResponse(text: string): any {
  const lines = text.split('\n').filter(line => line.trim());
  
  let summary = '';
  const keyFindings: string[] = [];
  const suggestions: string[] = [];
  
  let currentSection = '';
  
  for (const line of lines) {
    if (line.includes('数据分析总结') || line.includes('总结')) {
      currentSection = 'summary';
      continue;
    } else if (line.includes('关键发现') || line.includes('发现')) {
      currentSection = 'findings';
      continue;
    } else if (line.includes('改善建议') || line.includes('建议')) {
      currentSection = 'suggestions';
      continue;
    }
    
    const trimmedLine = line.trim();
    if (!trimmedLine || trimmedLine.startsWith('【') || trimmedLine.startsWith('[')) {
      continue;
    }
    
    if (currentSection === 'summary') {
      summary += trimmedLine + ' ';
    } else if (currentSection === 'findings') {
      const cleaned = trimmedLine.replace(/^\d+[\.\、]\s*/, '');
      if (cleaned) keyFindings.push(cleaned);
    } else if (currentSection === 'suggestions') {
      const cleaned = trimmedLine.replace(/^\d+[\.\、]\s*/, '');
      if (cleaned) suggestions.push(cleaned);
    }
  }
  
  return {
    summary: summary.trim() || '数据分析完成，请查看关键发现和改善建议。',
    keyFindings: keyFindings.length > 0 ? keyFindings : ['数据已收集完成'],
    suggestions: suggestions.length > 0 ? suggestions : ['继续保持良好的体育锻炼习惯'],
  };
}

/**
 * 生成模拟分析结果（当 API 不可用时）
 */
function generateMockAnalysis(statistics: any): any {
  const { indicatorAverages, genderDistribution, bmiClassification, gradeDistribution, totalRecords } = statistics;
  
  const totalStudents = genderDistribution.male + genderDistribution.female;
  const excellentRate = totalStudents > 0 
    ? ((gradeDistribution.male.excellent + gradeDistribution.female.excellent) / totalStudents * 100).toFixed(1)
    : 0;
  
  const obeseCount = bmiClassification.male.obese + bmiClassification.female.obese;
  const obesityRate = totalStudents > 0 ? ((obeseCount / totalStudents) * 100).toFixed(1) : 0;
  
  const keyFindings: string[] = [];
  const suggestions: string[] = [];
  
  // 生成关键发现
  keyFindings.push(`本次分析共包含 ${totalRecords} 条体测记录，涵盖 ${totalStudents} 名学生`);
  keyFindings.push(`整体优秀率为 ${excellentRate}%，${Number(excellentRate) >= 20 ? '表现良好' : '有待提升'}`);
  
  if (Number(obesityRate) > 10) {
    keyFindings.push(`肥胖率达到 ${obesityRate}%，需要重点关注学生体重管理`);
  } else {
    keyFindings.push(`BMI 分布较为合理，肥胖率为 ${obesityRate}%`);
  }
  
  if (indicatorAverages.vitalCapacity < 2000) {
    keyFindings.push(`肺活量平均值偏低（${indicatorAverages.vitalCapacity.toFixed(0)} ml），需加强心肺功能训练`);
  }
  
  if (indicatorAverages.sitAndReach < 10) {
    keyFindings.push(`柔韧性指标偏低，建议增加拉伸训练`);
  }
  
  // 生成改善建议
  suggestions.push('加强日常体育锻炼，建议每周至少进行3次有氧运动，每次30分钟以上');
  
  if (Number(obesityRate) > 10) {
    suggestions.push('针对超重和肥胖学生，制定个性化的饮食和运动计划，控制体重增长');
  }
  
  if (indicatorAverages.vitalCapacity < 2000) {
    suggestions.push('增加游泳、跑步等有氧运动项目，提升心肺功能和肺活量水平');
  }
  
  if (indicatorAverages.sitAndReach < 10) {
    suggestions.push('每天进行10-15分钟的拉伸训练，提高身体柔韧性和关节灵活度');
  }
  
  suggestions.push('建立体质健康档案，定期跟踪学生体测数据变化，及时调整训练方案');
  
  return {
    summary: `本次分析共包含 ${totalRecords} 条体测记录。整体优秀率为 ${excellentRate}%，肥胖率为 ${obesityRate}%。${Number(excellentRate) >= 20 ? '学生体质健康状况总体良好' : '学生体质健康水平有待提升'}，建议加强针对性训练。`,
    keyFindings: keyFindings.slice(0, 5),
    suggestions: suggestions.slice(0, 5),
  };
}
