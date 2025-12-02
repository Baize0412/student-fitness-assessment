// BMI 和评分计算工具函数
import { BMICategory, ScoreGrade, Gender } from '@prisma/client';

/**
 * 计算 BMI
 * @param weight 体重 (kg)
 * @param height 身高 (cm)
 * @returns BMI 值
 */
export const calculateBMI = (weight: number, height: number): number => {
  const heightInMeters = height / 100;
  const bmi = weight / (heightInMeters * heightInMeters);
  return Math.round(bmi * 10) / 10; // 保留一位小数
};

/**
 * 获取 BMI 分类
 * @param bmi BMI 值
 * @returns BMI 分类
 */
export const getBMICategory = (bmi: number): BMICategory => {
  if (bmi < 18.5) return BMICategory.UNDERWEIGHT;
  if (bmi < 24) return BMICategory.NORMAL;
  if (bmi < 28) return BMICategory.OVERWEIGHT;
  return BMICategory.OBESE;
};

/**
 * 计算体测总分（简化版评分逻辑）
 * 实际应用中需要根据国家标准的详细评分表计算
 * 这里使用简化的评分逻辑作为示例
 */
export const calculateTotalScore = (data: {
  gender: Gender;
  height: number;
  weight: number;
  vitalCapacity?: number;
  standingJump?: number;
  pullUps?: number;
  sitUps?: number;
  run50m?: number;
  run800m?: number;
  run1000m?: number;
  sitAndReach?: number;
}): number => {
  let totalScore = 0;
  let itemCount = 0;

  // BMI 评分 (15分)
  const bmi = calculateBMI(data.weight, data.height);
  const bmiCategory = getBMICategory(bmi);
  if (bmiCategory === BMICategory.NORMAL) {
    totalScore += 15;
  } else if (bmiCategory === BMICategory.UNDERWEIGHT || bmiCategory === BMICategory.OVERWEIGHT) {
    totalScore += 10;
  } else {
    totalScore += 5;
  }
  itemCount++;

  // 肺活量评分 (15分)
  if (data.vitalCapacity) {
    const vitalCapacityScore = data.gender === Gender.MALE
      ? data.vitalCapacity >= 3500 ? 15 : data.vitalCapacity >= 2800 ? 12 : 8
      : data.vitalCapacity >= 2500 ? 15 : data.vitalCapacity >= 2000 ? 12 : 8;
    totalScore += vitalCapacityScore;
    itemCount++;
  }

  // 立定跳远评分 (10分)
  if (data.standingJump) {
    const jumpScore = data.gender === Gender.MALE
      ? data.standingJump >= 250 ? 10 : data.standingJump >= 200 ? 8 : 5
      : data.standingJump >= 200 ? 10 : data.standingJump >= 150 ? 8 : 5;
    totalScore += jumpScore;
    itemCount++;
  }

  // 引体向上/仰卧起坐评分 (10分)
  if (data.gender === Gender.MALE && data.pullUps !== undefined) {
    const pullUpsScore = data.pullUps >= 15 ? 10 : data.pullUps >= 10 ? 8 : 5;
    totalScore += pullUpsScore;
    itemCount++;
  } else if (data.gender === Gender.FEMALE && data.sitUps !== undefined) {
    const sitUpsScore = data.sitUps >= 50 ? 10 : data.sitUps >= 40 ? 8 : 5;
    totalScore += sitUpsScore;
    itemCount++;
  }

  // 50米跑评分 (20分)
  if (data.run50m) {
    const run50mScore = data.gender === Gender.MALE
      ? data.run50m <= 7.5 ? 20 : data.run50m <= 8.5 ? 15 : 10
      : data.run50m <= 8.5 ? 20 : data.run50m <= 9.5 ? 15 : 10;
    totalScore += run50mScore;
    itemCount++;
  }

  // 800米/1000米跑评分 (20分)
  if (data.gender === Gender.MALE && data.run1000m) {
    const run1000mScore = data.run1000m <= 210 ? 20 : data.run1000m <= 240 ? 15 : 10;
    totalScore += run1000mScore;
    itemCount++;
  } else if (data.gender === Gender.FEMALE && data.run800m) {
    const run800mScore = data.run800m <= 210 ? 20 : data.run800m <= 240 ? 15 : 10;
    totalScore += run800mScore;
    itemCount++;
  }

  // 坐位体前屈评分 (10分)
  if (data.sitAndReach) {
    const sitAndReachScore = data.sitAndReach >= 15 ? 10 : data.sitAndReach >= 10 ? 8 : 5;
    totalScore += sitAndReachScore;
    itemCount++;
  }

  // 计算平均分并转换为百分制
  const averageScore = itemCount > 0 ? totalScore / itemCount : 0;
  const finalScore = (averageScore / 15) * 100; // 假设每项满分15分的平均值

  return Math.round(finalScore * 10) / 10; // 保留一位小数
};

/**
 * 获取评分等级
 * @param score 总分
 * @returns 评分等级
 */
export const getScoreGrade = (score: number): ScoreGrade => {
  if (score >= 90) return ScoreGrade.EXCELLENT;
  if (score >= 80) return ScoreGrade.GOOD;
  if (score >= 60) return ScoreGrade.PASS;
  return ScoreGrade.FAIL;
};
