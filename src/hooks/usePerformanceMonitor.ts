/**
 * Performance Monitoring Hook
 * Tracks key performance metrics for NFR1 compliance
 *
 * This hook provides performance monitoring capabilities for:
 * - Navigation to Calls Library load time
 * - Filter/pagination change render time
 * - Interaction response times
 */

import { useEffect, useRef } from 'react';

export interface PerformanceMetrics {
  callsLibraryLoadTime?: number;
  filterChangeTime?: number;
  paginationChangeTime?: number;
  interactionResponseTime?: number;
}

export interface UsePerformanceMonitorOptions {
  enabled?: boolean;
  logToConsole?: boolean;
}

/**
 * Hook for monitoring performance metrics
 *
 * @param options - Configuration options
 * @returns Object with performance metrics and helper functions
 */
export function usePerformanceMonitor(
  options: UsePerformanceMonitorOptions = {}
): {
  metrics: PerformanceMetrics;
  markNavigationStart: (label: string) => void;
  markNavigationEnd: (label: string) => void;
  measureNavigation: (label: string) => number | null;
  markFilterStart: () => void;
  markFilterEnd: () => void;
  measureFilterChange: () => number | null;
  markInteractionStart: (label: string) => void;
  markInteractionEnd: (label: string) => number | null;
} {
  const { enabled = true, logToConsole = true } = options;
  const metricsRef = useRef<PerformanceMetrics>({});
  const navigationMarksRef = useRef<Map<string, { start?: number; end?: number }>>(new Map());
  const filterStartRef = useRef<number | null>(null);
  const interactionMarksRef = useRef<Map<string, number>>(new Map());

  // Check if Performance API is available
  const isPerformanceAPIAvailable = typeof performance !== 'undefined' &&
                                    typeof performance.mark === 'function' &&
                                    typeof performance.measure === 'function';

  /**
   * Mark navigation start
   */
  const markNavigationStart = (label: string) => {
    if (!enabled) return;

    const mark = `nav-start-${label}`;
    const timestamp = Date.now();

    if (isPerformanceAPIAvailable) {
      try {
        performance.mark(mark);
      } catch (error) {
        // Performance API may not be available in all environments
        if (import.meta.env.DEV) {
          console.warn('Performance mark failed:', error);
        }
      }
    }

    const marks = navigationMarksRef.current.get(label) || {};
    marks.start = timestamp;
    navigationMarksRef.current.set(label, marks);
  };

  /**
   * Mark navigation end
   */
  const markNavigationEnd = (label: string) => {
    if (!enabled) return;

    const mark = `nav-end-${label}`;
    const timestamp = Date.now();

    if (isPerformanceAPIAvailable) {
      try {
        performance.mark(mark);
        const measureName = `nav-${label}`;
        performance.measure(measureName, `nav-start-${label}`, mark);
      } catch (error) {
        console.warn('Performance measure failed:', error);
      }
    }

    const marks = navigationMarksRef.current.get(label) || {};
    marks.end = timestamp;
    navigationMarksRef.current.set(label, marks);

    // Calculate duration
    if (marks.start) {
      const duration = timestamp - marks.start;

      if (label === 'calls-library') {
        metricsRef.current.callsLibraryLoadTime = duration;
      }

      if (logToConsole && import.meta.env.DEV) {
        console.log(`[Performance] ${label} navigation: ${duration}ms`);
      }
    }
  };

  /**
   * Measure navigation duration
   */
  const measureNavigation = (label: string): number | null => {
    const marks = navigationMarksRef.current.get(label);
    if (!marks || !marks.start || !marks.end) {
      return null;
    }
    return marks.end - marks.start;
  };

  /**
   * Mark filter change start
   */
  const markFilterStart = () => {
    if (!enabled) return;
    filterStartRef.current = Date.now();

    if (isPerformanceAPIAvailable) {
      try {
        performance.mark('filter-start');
      } catch (error) {
        if (import.meta.env.DEV) {
          console.warn('Performance mark failed:', error);
        }
      }
    }
  };

  /**
   * Mark filter change end
   */
  const markFilterEnd = () => {
    if (!enabled || !filterStartRef.current) return;

    const timestamp = Date.now();
    const duration = timestamp - filterStartRef.current;

    if (isPerformanceAPIAvailable) {
      try {
        performance.mark('filter-end');
        performance.measure('filter-change', 'filter-start', 'filter-end');
      } catch (error) {
        if (import.meta.env.DEV) {
          console.warn('Performance measure failed:', error);
        }
      }
    }

    metricsRef.current.filterChangeTime = duration;
    filterStartRef.current = null;

    if (logToConsole && import.meta.env.DEV) {
      console.log(`[Performance] Filter change: ${duration}ms`);
    }
  };

  /**
   * Measure filter change duration
   */
  const measureFilterChange = (): number | null => {
    return metricsRef.current.filterChangeTime || null;
  };

  /**
   * Mark interaction start
   */
  const markInteractionStart = (label: string) => {
    if (!enabled) return;
    const timestamp = Date.now();
    interactionMarksRef.current.set(label, timestamp);
  };

  /**
   * Mark interaction end and return duration
   */
  const markInteractionEnd = (label: string): number | null => {
    if (!enabled) return null;

    const startTime = interactionMarksRef.current.get(label);
    if (!startTime) return null;

    const timestamp = Date.now();
    const duration = timestamp - startTime;
    interactionMarksRef.current.delete(label);

    metricsRef.current.interactionResponseTime = duration;

    if (logToConsole && import.meta.env.DEV && duration > 100) {
      // Only log if exceeds target (100ms)
      console.warn(`[Performance] Interaction ${label} exceeded target: ${duration}ms (target: <100ms)`);
    }

    return duration;
  };

  // Log metrics summary on unmount (for debugging)
  useEffect(() => {
    // Capture the current metrics ref value in the effect scope
    const currentMetrics = metricsRef.current;
    return () => {
      if (logToConsole && enabled && import.meta.env.DEV) {
        if (Object.keys(currentMetrics).length > 0) {
          console.log('[Performance] Metrics summary:', currentMetrics);
        }
      }
    };
  }, [logToConsole, enabled]);

  return {
    metrics: metricsRef.current,
    markNavigationStart,
    markNavigationEnd,
    measureNavigation,
    markFilterStart,
    markFilterEnd,
    measureFilterChange,
    markInteractionStart,
    markInteractionEnd,
  };
}







