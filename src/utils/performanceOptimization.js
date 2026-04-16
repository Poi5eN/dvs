// Performance optimization utilities for exam module
import { lazy, memo, useMemo, useCallback, useState, useEffect, useRef } from 'react';

// Lazy loading for exam components
export const lazyLoadExamComponents = {
  // Admin Components
  ExamManagement: lazy(() => import('../ADMINDASHBOARD/Exams/Modern/ExamManagement')),
  ExamCreationWizard: lazy(() => import('../ADMINDASHBOARD/Exams/Modern/ExamCreationWizard')),
  MarksEntrySystem: lazy(() => import('../ADMINDASHBOARD/Exams/Modern/MarksEntrySystem')),
  ReportGenerationSystem: lazy(() => import('../ADMINDASHBOARD/Exams/Modern/ReportGenerationSystem')),
  AdmitCardSystem: lazy(() => import('../ADMINDASHBOARD/Exams/Modern/AdmitCardSystem')),
  ExamAnalytics: lazy(() => import('../ADMINDASHBOARD/Exams/Modern/ExamAnalytics')),
  
  // Teacher Components
  TeacherExamDashboard: lazy(() => import('../TEACHERDASHBOARD/Modern/TeacherExamDashboard')),
  
  // Student Components
  StudentExamDashboard: lazy(() => import('../STUDENTDASHBOARD/Modern/StudentExamDashboard')),
  
  // Parent Components
  ParentExamView: lazy(() => import('../PARENTDASHBOARD/Modern/ParentExamView')),
  
  // Mobile Components
  MobileExamInterface: lazy(() => import('../components/Modern/MobileExamInterface')),
};

// Memoized components for better performance
export const MemoizedExamCard = memo(({ exam, onAction, ...props }) => {
  const handleAction = useCallback((action, data) => {
    onAction?.(action, data);
  }, [onAction]);

  const examData = useMemo(() => ({
    ...exam,
    formattedDate: new Date(exam.startDate).toLocaleDateString(),
    statusColor: getStatusColor(exam.status),
  }), [exam]);

  return (
    <div className="exam-card" {...props}>
      {/* Exam card content */}
    </div>
  );
});

// Performance monitoring hooks
export const usePerformanceMonitor = () => {
  const measurePerformance = useCallback((name, fn) => {
    return async (...args) => {
      const start = performance.now();
      const result = await fn(...args);
      const end = performance.now();
      
      console.log(`${name} took ${end - start} milliseconds`);
      
      // Send to analytics if needed
      if (window.gtag) {
        window.gtag('event', 'timing_complete', {
          name: name,
          value: Math.round(end - start)
        });
      }
      
      return result;
    };
  }, []);

  return { measurePerformance };
};

// Debounced search hook for better performance
export const useDebouncedSearch = (callback, delay = 300) => {
  const debouncedCallback = useCallback(
    debounce(callback, delay),
    [callback, delay]
  );

  return debouncedCallback;
};

// Debounce utility
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

// Virtual scrolling for large lists
export const useVirtualScrolling = (items, itemHeight = 100, containerHeight = 400) => {
  const [scrollTop, setScrollTop] = useState(0);
  
  const visibleItems = useMemo(() => {
    const startIndex = Math.floor(scrollTop / itemHeight);
    const endIndex = Math.min(
      startIndex + Math.ceil(containerHeight / itemHeight) + 1,
      items.length
    );
    
    return items.slice(startIndex, endIndex).map((item, index) => ({
      ...item,
      index: startIndex + index,
      top: (startIndex + index) * itemHeight,
    }));
  }, [items, scrollTop, itemHeight, containerHeight]);

  const totalHeight = items.length * itemHeight;

  return {
    visibleItems,
    totalHeight,
    setScrollTop,
  };
};

// Image optimization utilities
export const optimizeImage = (src, options = {}) => {
  const {
    width = 300,
    height = 200,
    quality = 80,
    format = 'webp'
  } = options;

  // If it's a URL, add optimization parameters
  if (src.startsWith('http')) {
    const url = new URL(src);
    url.searchParams.set('w', width);
    url.searchParams.set('h', height);
    url.searchParams.set('q', quality);
    url.searchParams.set('f', format);
    return url.toString();
  }

  return src;
};

// Bundle size optimization
export const loadChunkOnDemand = async (chunkName) => {
  try {
    const chunk = await import(
      /* webpackChunkName: "[request]" */
      `../chunks/${chunkName}`
    );
    return chunk.default || chunk;
  } catch (error) {
    console.error(`Failed to load chunk: ${chunkName}`, error);
    return null;
  }
};

// Memory management utilities
export const useMemoryOptimization = () => {
  const cleanupRefs = useRef([]);

  const addCleanup = useCallback((cleanupFn) => {
    cleanupRefs.current.push(cleanupFn);
  }, []);

  useEffect(() => {
    return () => {
      cleanupRefs.current.forEach(cleanup => {
        try {
          cleanup();
        } catch (error) {
          console.error('Cleanup error:', error);
        }
      });
      cleanupRefs.current = [];
    };
  }, []);

  return { addCleanup };
};

// API request optimization
export const useOptimizedApiRequests = () => {
  const requestCache = useRef(new Map());
  const abortControllers = useRef(new Map());

  const makeOptimizedRequest = useCallback(async (url, options = {}) => {
    const cacheKey = `${url}-${JSON.stringify(options)}`;
    
    // Check cache first
    if (requestCache.current.has(cacheKey)) {
      const cached = requestCache.current.get(cacheKey);
      if (Date.now() - cached.timestamp < 5 * 60 * 1000) { // 5 minutes cache
        return cached.data;
      }
    }

    // Cancel previous request if exists
    if (abortControllers.current.has(cacheKey)) {
      abortControllers.current.get(cacheKey).abort();
    }

    // Create new abort controller
    const controller = new AbortController();
    abortControllers.current.set(cacheKey, controller);

    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      // Cache the result
      requestCache.current.set(cacheKey, {
        data,
        timestamp: Date.now(),
      });

      // Clean up abort controller
      abortControllers.current.delete(cacheKey);

      return data;
    } catch (error) {
      if (error.name === 'AbortError') {
        console.log('Request aborted:', cacheKey);
      } else {
        console.error('Request failed:', error);
      }
      throw error;
    }
  }, []);

  const clearCache = useCallback(() => {
    requestCache.current.clear();
  }, []);

  const abortAllRequests = useCallback(() => {
    abortControllers.current.forEach(controller => controller.abort());
    abortControllers.current.clear();
  }, []);

  useEffect(() => {
    return () => {
      abortAllRequests();
    };
  }, [abortAllRequests]);

  return {
    makeOptimizedRequest,
    clearCache,
    abortAllRequests,
  };
};

// Component preloading
export const preloadExamComponents = () => {
  // Preload critical exam components
  const criticalComponents = [
    'ExamManagement',
    'TeacherExamDashboard',
    'StudentExamDashboard',
    'ParentExamView'
  ];

  criticalComponents.forEach(componentName => {
    if (lazyLoadExamComponents[componentName]) {
      // Preload component
      lazyLoadExamComponents[componentName]();
    }
  });
};

// Performance metrics collection
export const collectPerformanceMetrics = () => {
  if ('performance' in window) {
    const navigation = performance.getEntriesByType('navigation')[0];
    const paint = performance.getEntriesByType('paint');
    
    const metrics = {
      // Navigation timing
      domContentLoaded: navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart,
      loadComplete: navigation.loadEventEnd - navigation.loadEventStart,
      
      // Paint timing
      firstPaint: paint.find(entry => entry.name === 'first-paint')?.startTime || 0,
      firstContentfulPaint: paint.find(entry => entry.name === 'first-contentful-paint')?.startTime || 0,
      
      // Memory usage (if available)
      memoryUsage: performance.memory ? {
        used: performance.memory.usedJSHeapSize,
        total: performance.memory.totalJSHeapSize,
        limit: performance.memory.jsHeapSizeLimit,
      } : null,
    };

    return metrics;
  }

  return null;
};

// Utility functions
const getStatusColor = (status) => {
  switch (status) {
    case 'upcoming': return 'text-blue-600 bg-blue-100';
    case 'active': return 'text-green-600 bg-green-100';
    case 'completed': return 'text-gray-600 bg-gray-100';
    default: return 'text-gray-600 bg-gray-100';
  }
};

// Export all utilities
export default {
  lazyLoadExamComponents,
  MemoizedExamCard,
  usePerformanceMonitor,
  useDebouncedSearch,
  useVirtualScrolling,
  optimizeImage,
  loadChunkOnDemand,
  useMemoryOptimization,
  useOptimizedApiRequests,
  preloadExamComponents,
  collectPerformanceMetrics,
};
