import * as XLSX from 'xlsx';
import type { StudentReportData, ClassReportData, GradeReportData } from '../services';

/**
 * 导出个人报告为 Excel
 */
export const exportStudentReportToExcel = (data: StudentReportData, filename: string): void => {
  const { studentInfo, overview, detailedData, historicalData, suggestions } = data;

  // 创建工作簿
  const wb = XLSX.utils.book_new();

  // 学生信息表
  const studentInfoData = [
    ['学生信息'],
    ['姓名', studentInfo.name],
    ['学号', studentInfo.studentNo],
    ['性别', studentInfo.gender === 'MALE' ? '男' : '女'],
    ['年级', studentInfo.grade],
    ['班级', studentInfo.class],
    ['出生日期', new Date(studentInfo.birthDate).toLocaleDateString('zh-CN')],
    [],
    ['测试概况'],
    ['测试学期', overview.semester],
    ['测试日期', new Date(overview.testDate).toLocaleDateString('zh-CN')],
    ['总分', overview.totalScore],
    ['等级', getGradeLabel(overview.grade)],
    ['BMI', overview.bmi],
    ['BMI分类', getBMICategoryLabel(overview.bmiCategory)],
  ];
  const ws1 = XLSX.utils.aoa_to_sheet(studentInfoData);
  XLSX.utils.book_append_sheet(wb, ws1, '学生信息');

  // 详细数据表
  const detailedDataArray = [
    ['项目', '测试值', '单位'],
    ['身高', detailedData.height, 'cm'],
    ['体重', detailedData.weight, 'kg'],
    ['BMI', overview.bmi.toFixed(2), '-'],
  ];
  if (detailedData.vitalCapacity) {
    detailedDataArray.push(['肺活量', detailedData.vitalCapacity, 'ml']);
  }
  if (detailedData.standingJump) {
    detailedDataArray.push(['立定跳远', detailedData.standingJump, 'cm']);
  }
  if (detailedData.run50m) {
    detailedDataArray.push(['50米跑', detailedData.run50m, '秒']);
  }
  if (detailedData.sitAndReach) {
    detailedDataArray.push(['坐位体前屈', detailedData.sitAndReach, 'cm']);
  }
  if (detailedData.pullUps) {
    detailedDataArray.push(['引体向上', detailedData.pullUps, '次']);
  }
  if (detailedData.sitUps) {
    detailedDataArray.push(['仰卧起坐', detailedData.sitUps, '次']);
  }
  if (detailedData.run800m) {
    detailedDataArray.push(['800米跑', detailedData.run800m, '秒']);
  }
  if (detailedData.run1000m) {
    detailedDataArray.push(['1000米跑', detailedData.run1000m, '秒']);
  }
  const ws2 = XLSX.utils.aoa_to_sheet(detailedDataArray);
  XLSX.utils.book_append_sheet(wb, ws2, '详细数据');

  // 历史数据表
  if (historicalData.length > 0) {
    const historicalDataArray = [
      ['学期', '测试日期', '总分', '等级', 'BMI', 'BMI分类'],
      ...historicalData.map(h => [
        h.semester,
        new Date(h.testDate).toLocaleDateString('zh-CN'),
        h.totalScore,
        getGradeLabel(h.grade),
        h.bmi,
        getBMICategoryLabel(h.bmiCategory),
      ]),
    ];
    const ws3 = XLSX.utils.aoa_to_sheet(historicalDataArray);
    XLSX.utils.book_append_sheet(wb, ws3, '历史数据');
  }

  // 改进建议表
  if (suggestions.length > 0) {
    const suggestionsArray = [
      ['改进建议'],
      ...suggestions.map((s, i) => [`${i + 1}. ${s}`]),
    ];
    const ws4 = XLSX.utils.aoa_to_sheet(suggestionsArray);
    XLSX.utils.book_append_sheet(wb, ws4, '改进建议');
  }

  // 导出文件
  XLSX.writeFile(wb, filename);
};

/**
 * 导出班级报告为 Excel
 */
export const exportClassReportToExcel = (data: ClassReportData, filename: string): void => {
  const { classInfo, overview, detailedData, studentList, suggestions } = data;

  // 创建工作簿
  const wb = XLSX.utils.book_new();

  // 班级信息表
  const classInfoData = [
    ['班级信息'],
    ['年级', classInfo.grade],
    ['班级', classInfo.class],
    ['学生总数', classInfo.totalStudents],
    ['测试学期', classInfo.semester],
    [],
    ['总体概况'],
    ['平均分', overview.averageScore],
    ['优秀率', `${overview.excellentRate}%`],
    ['及格率', `${overview.passRate}%`],
    ['肥胖率', `${overview.obesityRate}%`],
  ];
  const ws1 = XLSX.utils.aoa_to_sheet(classInfoData);
  XLSX.utils.book_append_sheet(wb, ws1, '班级信息');

  // 评分等级分布表
  const gradeDistData = [
    ['评分等级分布'],
    ['等级', '人数'],
    ['优秀', detailedData.gradeDistribution.excellent],
    ['良好', detailedData.gradeDistribution.good],
    ['及格', detailedData.gradeDistribution.pass],
    ['不及格', detailedData.gradeDistribution.fail],
  ];
  const ws2 = XLSX.utils.aoa_to_sheet(gradeDistData);
  XLSX.utils.book_append_sheet(wb, ws2, '评分分布');

  // BMI 分布表
  const bmiDistData = [
    ['BMI 分布'],
    ['分类', '人数'],
    ['偏瘦', detailedData.bmiDistribution.underweight],
    ['正常', detailedData.bmiDistribution.normal],
    ['超重', detailedData.bmiDistribution.overweight],
    ['肥胖', detailedData.bmiDistribution.obese],
  ];
  const ws3 = XLSX.utils.aoa_to_sheet(bmiDistData);
  XLSX.utils.book_append_sheet(wb, ws3, 'BMI分布');

  // 学生列表表
  if (studentList.length > 0) {
    const studentListArray = [
      ['学号', '姓名', '性别', '总分', '等级', 'BMI', 'BMI分类', '测试日期'],
      ...studentList.map(s => [
        s.studentNo,
        s.name,
        s.gender === 'MALE' ? '男' : '女',
        s.totalScore,
        getGradeLabel(s.grade),
        s.bmi,
        getBMICategoryLabel(s.bmiCategory),
        new Date(s.testDate).toLocaleDateString('zh-CN'),
      ]),
    ];
    const ws4 = XLSX.utils.aoa_to_sheet(studentListArray);
    XLSX.utils.book_append_sheet(wb, ws4, '学生列表');
  }

  // 改进建议表
  if (suggestions.length > 0) {
    const suggestionsArray = [
      ['改进建议'],
      ...suggestions.map((s, i) => [`${i + 1}. ${s}`]),
    ];
    const ws5 = XLSX.utils.aoa_to_sheet(suggestionsArray);
    XLSX.utils.book_append_sheet(wb, ws5, '改进建议');
  }

  // 导出文件
  XLSX.writeFile(wb, filename);
};

/**
 * 导出年级报告为 Excel
 */
export const exportGradeReportToExcel = (data: GradeReportData, filename: string): void => {
  const { gradeInfo, overview, detailedData, classComparison, suggestions } = data;

  // 创建工作簿
  const wb = XLSX.utils.book_new();

  // 年级信息表
  const gradeInfoData = [
    ['年级信息'],
    ['年级', gradeInfo.grade],
    ['学生总数', gradeInfo.totalStudents],
    ['班级数', gradeInfo.totalClasses],
    ['测试学期', gradeInfo.semester],
    [],
    ['总体概况'],
    ['平均分', overview.averageScore],
    ['优秀率', `${overview.excellentRate}%`],
    ['及格率', `${overview.passRate}%`],
    ['肥胖率', `${overview.obesityRate}%`],
  ];
  const ws1 = XLSX.utils.aoa_to_sheet(gradeInfoData);
  XLSX.utils.book_append_sheet(wb, ws1, '年级信息');

  // 评分等级分布表
  const gradeDistData = [
    ['评分等级分布'],
    ['等级', '人数'],
    ['优秀', detailedData.gradeDistribution.excellent],
    ['良好', detailedData.gradeDistribution.good],
    ['及格', detailedData.gradeDistribution.pass],
    ['不及格', detailedData.gradeDistribution.fail],
  ];
  const ws2 = XLSX.utils.aoa_to_sheet(gradeDistData);
  XLSX.utils.book_append_sheet(wb, ws2, '评分分布');

  // BMI 分布表
  const bmiDistData = [
    ['BMI 分布'],
    ['分类', '人数'],
    ['偏瘦', detailedData.bmiDistribution.underweight],
    ['正常', detailedData.bmiDistribution.normal],
    ['超重', detailedData.bmiDistribution.overweight],
    ['肥胖', detailedData.bmiDistribution.obese],
  ];
  const ws3 = XLSX.utils.aoa_to_sheet(bmiDistData);
  XLSX.utils.book_append_sheet(wb, ws3, 'BMI分布');

  // 班级对比表
  if (classComparison.length > 0) {
    const classComparisonArray = [
      ['班级', '学生数', '平均分', '优秀率', '及格率'],
      ...classComparison.map(c => [
        c.class,
        c.totalStudents,
        c.averageScore,
        `${c.excellentRate}%`,
        `${c.passRate}%`,
      ]),
    ];
    const ws4 = XLSX.utils.aoa_to_sheet(classComparisonArray);
    XLSX.utils.book_append_sheet(wb, ws4, '班级对比');
  }

  // 改进建议表
  if (suggestions.length > 0) {
    const suggestionsArray = [
      ['改进建议'],
      ...suggestions.map((s, i) => [`${i + 1}. ${s}`]),
    ];
    const ws5 = XLSX.utils.aoa_to_sheet(suggestionsArray);
    XLSX.utils.book_append_sheet(wb, ws5, '改进建议');
  }

  // 导出文件
  XLSX.writeFile(wb, filename);
};

/**
 * 获取评分等级标签
 */
function getGradeLabel(grade: string): string {
  const labels: Record<string, string> = {
    EXCELLENT: '优秀',
    GOOD: '良好',
    PASS: '及格',
    FAIL: '不及格',
  };
  return labels[grade] || grade;
}

/**
 * 获取 BMI 分类标签
 */
function getBMICategoryLabel(category: string): string {
  const labels: Record<string, string> = {
    UNDERWEIGHT: '偏瘦',
    NORMAL: '正常',
    OVERWEIGHT: '超重',
    OBESE: '肥胖',
  };
  return labels[category] || category;
}
