/**
 * Format date to YYYY-MM-DD
 * @param date - Date object or ISO string
 * @returns Formatted date string
 */
export const formatDate = (date: Date | string): string => {
  const d = typeof date === 'string' ? new Date(date) : date;
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Format date to Chinese format (YYYY年MM月DD日)
 * @param date - Date object or ISO string
 * @returns Formatted date string in Chinese
 */
export const formatDateChinese = (date: Date | string): string => {
  const d = typeof date === 'string' ? new Date(date) : date;
  const year = d.getFullYear();
  const month = d.getMonth() + 1;
  const day = d.getDate();
  return `${year}年${month}月${day}日`;
};

/**
 * Format datetime to YYYY-MM-DD HH:mm:ss
 * @param date - Date object or ISO string
 * @returns Formatted datetime string
 */
export const formatDateTime = (date: Date | string): string => {
  const d = typeof date === 'string' ? new Date(date) : date;
  const datePart = formatDate(d);
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  const seconds = String(d.getSeconds()).padStart(2, '0');
  return `${datePart} ${hours}:${minutes}:${seconds}`;
};

/**
 * Calculate age from birth date
 * @param birthDate - Birth date
 * @returns Age in years
 */
export const calculateAge = (birthDate: Date | string): number => {
  const birth = typeof birthDate === 'string' ? new Date(birthDate) : birthDate;
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  
  return age;
};

/**
 * Get semester string from date (e.g., "2024-1" for spring, "2024-2" for fall)
 * @param date - Date object or ISO string
 * @returns Semester string
 */
export const getSemester = (date: Date | string = new Date()): string => {
  const d = typeof date === 'string' ? new Date(date) : date;
  const year = d.getFullYear();
  const month = d.getMonth() + 1;
  
  // Spring semester: 2-7, Fall semester: 8-1
  const semester = month >= 2 && month <= 7 ? 1 : 2;
  
  return `${year}-${semester}`;
};

/**
 * Parse semester string to readable format
 * @param semester - Semester string (e.g., "2024-1")
 * @returns Readable semester string (e.g., "2024年春季学期")
 */
export const parseSemester = (semester: string): string => {
  const [year, sem] = semester.split('-');
  const semesterName = sem === '1' ? '春季学期' : '秋季学期';
  return `${year}年${semesterName}`;
};
