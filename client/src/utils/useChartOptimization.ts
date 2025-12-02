import { useMemo } from 'react';

/**
 * Hook to create optimized chart options with memoization
 */
export const useChartOptions = (customOptions: any = {}) => {
  return useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      animation: {
        duration: 750, // Optimized animation duration
      },
      ...customOptions,
    }),
    [customOptions]
  );
};

/**
 * Debounce function for chart updates
 */
export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  wait: number
): ((...args: Parameters<T>) => void) => {
  let timeout: ReturnType<typeof setTimeout> | null = null;
  
  return (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
};
