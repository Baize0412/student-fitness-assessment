/**
 * Validate student number format
 * @param studentNo - Student number
 * @returns True if valid
 */
export const isValidStudentNo = (studentNo: string): boolean => {
  // Student number should be alphanumeric and 6-20 characters
  return /^[A-Za-z0-9]{6,20}$/.test(studentNo);
};

/**
 * Validate name (Chinese or English)
 * @param name - Name
 * @returns True if valid
 */
export const isValidName = (name: string): boolean => {
  // Name should be 2-50 characters, Chinese or English
  return name.length >= 2 && name.length <= 50;
};

/**
 * Validate height (cm)
 * @param height - Height in centimeters
 * @returns True if valid
 */
export const isValidHeight = (height: number): boolean => {
  return height >= 50 && height <= 250;
};

/**
 * Validate weight (kg)
 * @param weight - Weight in kilograms
 * @returns True if valid
 */
export const isValidWeight = (weight: number): boolean => {
  return weight >= 10 && weight <= 200;
};

/**
 * Validate vital capacity (ml)
 * @param vitalCapacity - Vital capacity in milliliters
 * @returns True if valid
 */
export const isValidVitalCapacity = (vitalCapacity: number): boolean => {
  return vitalCapacity >= 500 && vitalCapacity <= 8000;
};

/**
 * Validate standing jump (cm)
 * @param standingJump - Standing jump distance in centimeters
 * @returns True if valid
 */
export const isValidStandingJump = (standingJump: number): boolean => {
  return standingJump >= 50 && standingJump <= 350;
};

/**
 * Validate 50m run time (seconds)
 * @param run50m - 50m run time in seconds
 * @returns True if valid
 */
export const isValidRun50m = (run50m: number): boolean => {
  return run50m >= 5 && run50m <= 20;
};

/**
 * Validate 800m run time (seconds)
 * @param run800m - 800m run time in seconds
 * @returns True if valid
 */
export const isValidRun800m = (run800m: number): boolean => {
  return run800m >= 120 && run800m <= 600;
};

/**
 * Validate 1000m run time (seconds)
 * @param run1000m - 1000m run time in seconds
 * @returns True if valid
 */
export const isValidRun1000m = (run1000m: number): boolean => {
  return run1000m >= 150 && run1000m <= 700;
};

/**
 * Validate pull-ups count
 * @param pullUps - Number of pull-ups
 * @returns True if valid
 */
export const isValidPullUps = (pullUps: number): boolean => {
  return Number.isInteger(pullUps) && pullUps >= 0 && pullUps <= 50;
};

/**
 * Validate sit-ups count
 * @param sitUps - Number of sit-ups
 * @returns True if valid
 */
export const isValidSitUps = (sitUps: number): boolean => {
  return Number.isInteger(sitUps) && sitUps >= 0 && sitUps <= 100;
};

/**
 * Validate sit and reach (cm)
 * @param sitAndReach - Sit and reach distance in centimeters
 * @returns True if valid
 */
export const isValidSitAndReach = (sitAndReach: number): boolean => {
  return sitAndReach >= -20 && sitAndReach <= 50;
};

/**
 * Get validation error message
 * @param field - Field name
 * @param value - Field value
 * @returns Error message or null if valid
 */
export const getValidationError = (field: string, value: any): string | null => {
  switch (field) {
    case 'studentNo':
      return !isValidStudentNo(value) ? '学号格式不正确（6-20位字母或数字）' : null;
    case 'name':
      return !isValidName(value) ? '姓名长度应在2-50个字符之间' : null;
    case 'height':
      return !isValidHeight(value) ? '身高应在50-250cm之间' : null;
    case 'weight':
      return !isValidWeight(value) ? '体重应在10-200kg之间' : null;
    case 'vitalCapacity':
      return !isValidVitalCapacity(value) ? '肺活量应在500-8000ml之间' : null;
    case 'standingJump':
      return !isValidStandingJump(value) ? '立定跳远应在50-350cm之间' : null;
    case 'run50m':
      return !isValidRun50m(value) ? '50米跑应在5-20秒之间' : null;
    case 'run800m':
      return !isValidRun800m(value) ? '800米跑应在120-600秒之间' : null;
    case 'run1000m':
      return !isValidRun1000m(value) ? '1000米跑应在150-700秒之间' : null;
    case 'pullUps':
      return !isValidPullUps(value) ? '引体向上应在0-50次之间' : null;
    case 'sitUps':
      return !isValidSitUps(value) ? '仰卧起坐应在0-100次之间' : null;
    case 'sitAndReach':
      return !isValidSitAndReach(value) ? '坐位体前屈应在-20-50cm之间' : null;
    default:
      return null;
  }
};
