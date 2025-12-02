import { PrismaClient, Gender, BMICategory, ScoreGrade } from '@prisma/client';

const prisma = new PrismaClient();

// 示例数据生成函数
function generateRandomStudent(index: number) {
  const grades = ['一年级', '二年级', '三年级', '四年级', '五年级', '六年级'];
  const classes = ['1班', '2班', '3班', '4班'];
  const maleNames = ['张三', '李四', '王五', '赵六', '钱七', '孙八', '周九', '吴十'];
  const femaleNames = ['小红', '小芳', '小丽', '小美', '小花', '小玉', '小珍', '小英'];
  
  const gender = Math.random() > 0.5 ? Gender.MALE : Gender.FEMALE;
  const names = gender === Gender.MALE ? maleNames : femaleNames;
  const name = names[Math.floor(Math.random() * names.length)] + index;
  
  const birthYear = 2010 + Math.floor(Math.random() * 6);
  const birthMonth = Math.floor(Math.random() * 12) + 1;
  const birthDay = Math.floor(Math.random() * 28) + 1;
  
  return {
    studentNo: `S${String(index).padStart(6, '0')}`,
    name,
    gender,
    birthDate: new Date(birthYear, birthMonth - 1, birthDay),
    grade: grades[Math.floor(Math.random() * grades.length)],
    class: classes[Math.floor(Math.random() * classes.length)],
  };
}

function generateRandomAssessment(studentId: string, gender: Gender, semester: string) {
  // 生成合理的体测数据
  const height = 140 + Math.random() * 40; // 140-180cm
  const weight = 35 + Math.random() * 30; // 35-65kg
  const bmi = weight / Math.pow(height / 100, 2);
  
  let bmiCategory: BMICategory;
  if (bmi < 18.5) bmiCategory = BMICategory.UNDERWEIGHT;
  else if (bmi < 24) bmiCategory = BMICategory.NORMAL;
  else if (bmi < 28) bmiCategory = BMICategory.OVERWEIGHT;
  else bmiCategory = BMICategory.OBESE;
  
  const vitalCapacity = 2000 + Math.random() * 1500; // 2000-3500ml
  const standingJump = 150 + Math.random() * 80; // 150-230cm
  const run50m = 7 + Math.random() * 3; // 7-10秒
  const sitAndReach = 5 + Math.random() * 15; // 5-20cm
  
  // 性别特定项目
  const pullUps = gender === Gender.MALE ? Math.floor(Math.random() * 15) : null;
  const sitUps = gender === Gender.FEMALE ? Math.floor(20 + Math.random() * 30) : null;
  const run800m = gender === Gender.FEMALE ? 180 + Math.random() * 60 : null; // 3-4分钟
  const run1000m = gender === Gender.MALE ? 210 + Math.random() * 60 : null; // 3.5-4.5分钟
  
  // 计算总分（简化版）
  const totalScore = 60 + Math.random() * 40; // 60-100分
  
  let grade: ScoreGrade;
  if (totalScore >= 90) grade = ScoreGrade.EXCELLENT;
  else if (totalScore >= 80) grade = ScoreGrade.GOOD;
  else if (totalScore >= 60) grade = ScoreGrade.PASS;
  else grade = ScoreGrade.FAIL;
  
  return {
    studentId,
    semester,
    testDate: new Date(2024, Math.floor(Math.random() * 6), Math.floor(Math.random() * 28) + 1),
    height: Number(height.toFixed(1)),
    weight: Number(weight.toFixed(1)),
    vitalCapacity: Number(vitalCapacity.toFixed(0)),
    standingJump: Number(standingJump.toFixed(1)),
    pullUps,
    sitUps,
    run50m: Number(run50m.toFixed(2)),
    run800m: run800m ? Number(run800m.toFixed(2)) : null,
    run1000m: run1000m ? Number(run1000m.toFixed(2)) : null,
    sitAndReach: Number(sitAndReach.toFixed(1)),
    bmi: Number(bmi.toFixed(2)),
    bmiCategory,
    totalScore: Number(totalScore.toFixed(2)),
    grade,
  };
}

async function main() {
  console.log('开始导入示例数据...');

  // 清空现有数据
  console.log('清空现有数据...');
  await prisma.assessment.deleteMany();
  await prisma.student.deleteMany();
  await prisma.settings.deleteMany();

  // 创建系统设置
  console.log('创建系统设置...');
  await prisma.settings.create({
    data: {
      schoolName: '示例学校',
      academicYear: '2024-2025',
      semester: '秋季',
      scoringStandardVersion: '2014版',
    },
  });

  // 创建学生
  console.log('创建学生数据...');
  const students = [];
  for (let i = 1; i <= 50; i++) {
    const student = await prisma.student.create({
      data: generateRandomStudent(i),
    });
    students.push(student);
    
    if (i % 10 === 0) {
      console.log(`已创建 ${i} 个学生...`);
    }
  }

  // 为每个学生创建体测记录
  console.log('创建体测记录...');
  const semesters = ['2023-1', '2023-2', '2024-1'];
  
  for (const student of students) {
    // 为每个学生创建 1-3 个学期的体测记录
    const numSemesters = Math.floor(Math.random() * 3) + 1;
    const selectedSemesters = semesters.slice(-numSemesters);
    
    for (const semester of selectedSemesters) {
      await prisma.assessment.create({
        data: generateRandomAssessment(student.id, student.gender, semester),
      });
    }
  }

  console.log('示例数据导入完成！');
  console.log(`- 创建了 ${students.length} 个学生`);
  console.log(`- 创建了体测记录`);
  console.log('- 创建了系统设置');
}

main()
  .catch((e) => {
    console.error('导入数据时出错:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
