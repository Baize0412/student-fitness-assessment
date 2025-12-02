/**
 * Query optimization utilities for Prisma
 */

/**
 * Default pagination configuration
 */
export const DEFAULT_PAGE_SIZE = 10;
export const MAX_PAGE_SIZE = 100;

/**
 * Calculate pagination parameters
 */
export const getPaginationParams = (page?: number, limit?: number) => {
  const validPage = Math.max(1, page || 1);
  const validLimit = Math.min(MAX_PAGE_SIZE, Math.max(1, limit || DEFAULT_PAGE_SIZE));
  const skip = (validPage - 1) * validLimit;

  return {
    page: validPage,
    limit: validLimit,
    skip,
    take: validLimit,
  };
};

/**
 * Calculate pagination metadata
 */
export const getPaginationMeta = (total: number, page: number, limit: number) => {
  return {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
    hasNextPage: page * limit < total,
    hasPreviousPage: page > 1,
  };
};

/**
 * Common student select fields for optimized queries
 */
export const studentSelectFields = {
  id: true,
  studentNo: true,
  name: true,
  gender: true,
  birthDate: true,
  grade: true,
  class: true,
  createdAt: true,
  updatedAt: true,
};

/**
 * Common assessment select fields for optimized queries
 */
export const assessmentSelectFields = {
  id: true,
  studentId: true,
  semester: true,
  testDate: true,
  height: true,
  weight: true,
  vitalCapacity: true,
  standingJump: true,
  pullUps: true,
  sitUps: true,
  run50m: true,
  run800m: true,
  run1000m: true,
  sitAndReach: true,
  bmi: true,
  bmiCategory: true,
  totalScore: true,
  grade: true,
  createdAt: true,
  updatedAt: true,
};

/**
 * Batch processing utility for large datasets
 */
export const processBatch = async <T, R>(
  items: T[],
  batchSize: number,
  processor: (batch: T[]) => Promise<R[]>
): Promise<R[]> => {
  const results: R[] = [];
  
  for (let i = 0; i < items.length; i += batchSize) {
    const batch = items.slice(i, i + batchSize);
    const batchResults = await processor(batch);
    results.push(...batchResults);
  }
  
  return results;
};
