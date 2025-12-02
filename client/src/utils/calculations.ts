import { BMICategory, ScoreGrade, Gender } from '../types';

/**
 * Calculate BMI (Body Mass Index)
 * @param weight - Weight in kilograms
 * @param height - Height in centimeters
 * @returns BMI value rounded to 2 decimal places
 */
export const calculateBMI = (weight: number, height: number): number => {
  if (height <= 0 || weight <= 0) {
    throw new Error('Height and weight must be positive numbers');
  }
  const heightInMeters = height / 100;
  const bmi = weight / (heightInMeters * heightInMeters);
  return Math.round(bmi * 100) / 100;
};

/**
 * Get BMI category based on BMI value
 * @param bmi - BMI value
 * @returns BMI category
 */
export const getBMICategory = (bmi: number): BMICategory => {
  if (bmi < 18.5) return BMICategory.UNDERWEIGHT;
  if (bmi < 24) return BMICategory.NORMAL;
  if (bmi < 28) return BMICategory.OVERWEIGHT;
  return BMICategory.OBESE;
};

/**
 * Get BMI category label in Chinese
 * @param category - BMI category
 * @returns Chinese label
 */
export const getBMICategoryLabel = (category: BMICategory): string => {
  const labels: Record<BMICategory, string> = {
    [BMICategory.UNDERWEIGHT]: '偏瘦',
    [BMICategory.NORMAL]: '正常',
    [BMICategory.OVERWEIGHT]: '超重',
    [BMICategory.OBESE]: '肥胖',
  };
  return labels[category];
};

/**
 * Calculate total score based on individual test scores
 * This is a simplified calculation - actual implementation should follow national standards
 * @param scores - Object containing individual test scores
 * @returns Total score (0-100)
 */
export const calculateTotalScore = (scores: {
  bmiScore?: number;
  vitalCapacityScore?: number;
  run50mScore?: number;
  standingJumpScore?: number;
  sitAndReachScore?: number;
  enduranceScore?: number; // 800m/1000m run
  strengthScore?: number; // pull-ups/sit-ups
}): number => {
  // Weight distribution based on national standards
  const weights = {
    bmi: 0.15,
    vitalCapacity: 0.15,
    run50m: 0.20,
    standingJump: 0.10,
    sitAndReach: 0.10,
    endurance: 0.20,
    strength: 0.10,
  };

  let totalScore = 0;
  let totalWeight = 0;

  if (scores.bmiScore !== undefined) {
    totalScore += scores.bmiScore * weights.bmi;
    totalWeight += weights.bmi;
  }
  if (scores.vitalCapacityScore !== undefined) {
    totalScore += scores.vitalCapacityScore * weights.vitalCapacity;
    totalWeight += weights.vitalCapacity;
  }
  if (scores.run50mScore !== undefined) {
    totalScore += scores.run50mScore * weights.run50m;
    totalWeight += weights.run50m;
  }
  if (scores.standingJumpScore !== undefined) {
    totalScore += scores.standingJumpScore * weights.standingJump;
    totalWeight += weights.standingJump;
  }
  if (scores.sitAndReachScore !== undefined) {
    totalScore += scores.sitAndReachScore * weights.sitAndReach;
    totalWeight += weights.sitAndReach;
  }
  if (scores.enduranceScore !== undefined) {
    totalScore += scores.enduranceScore * weights.endurance;
    totalWeight += weights.endurance;
  }
  if (scores.strengthScore !== undefined) {
    totalScore += scores.strengthScore * weights.strength;
    totalWeight += weights.strength;
  }

  // Normalize to 100 if not all tests are completed
  if (totalWeight > 0) {
    totalScore = (totalScore / totalWeight) * 100;
  }

  return Math.round(totalScore * 100) / 100;
};

/**
 * Get score grade based on total score
 * @param score - Total score (0-100)
 * @returns Score grade
 */
export const getScoreGrade = (score: number): ScoreGrade => {
  if (score >= 90) return ScoreGrade.EXCELLENT;
  if (score >= 80) return ScoreGrade.GOOD;
  if (score >= 60) return ScoreGrade.PASS;
  return ScoreGrade.FAIL;
};

/**
 * Get score grade label in Chinese
 * @param grade - Score grade
 * @returns Chinese label
 */
export const getScoreGradeLabel = (grade: ScoreGrade): string => {
  const labels: Record<ScoreGrade, string> = {
    [ScoreGrade.EXCELLENT]: '优秀',
    [ScoreGrade.GOOD]: '良好',
    [ScoreGrade.PASS]: '及格',
    [ScoreGrade.FAIL]: '不及格',
  };
  return labels[grade];
};

/**
 * Get gender label in Chinese
 * @param gender - Gender
 * @returns Chinese label
 */
export const getGenderLabel = (gender: Gender): string => {
  return gender === Gender.MALE ? '男' : '女';
};
