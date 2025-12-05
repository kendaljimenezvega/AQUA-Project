/**
 * Browser compatibility utilities
 * Detects browser features and provides graceful degradation
 */

export interface BrowserCompatibility {
  localStorage: boolean;
  sessionStorage: boolean;
  fetch: boolean;
  es2020: boolean;
  required: boolean; // All required features are available
}

/**
 * Check if localStorage is available and functional
 */
export function checkLocalStorage(): boolean {
  try {
    const test = '__localStorage_test__';
    localStorage.setItem(test, test);
    localStorage.removeItem(test);
    return true;
  } catch {
    return false;
  }
}

/**
 * Check if sessionStorage is available and functional
 */
export function checkSessionStorage(): boolean {
  try {
    const test = '__sessionStorage_test__';
    sessionStorage.setItem(test, test);
    sessionStorage.removeItem(test);
    return true;
  } catch {
    return false;
  }
}

/**
 * Check if fetch API is available
 */
export function checkFetch(): boolean {
  return typeof fetch !== 'undefined' && typeof Response !== 'undefined';
}

/**
 * Check if ES2020 features are available
 * Tests for: Optional chaining, nullish coalescing, BigInt
 */
export function checkES2020(): boolean {
  try {
    // Test optional chaining
    const obj = { prop: { nested: 'value' } };
    const test1 = obj?.prop?.nested === 'value';

    // Test nullish coalescing
    // Use a variable to avoid TypeScript's constant analysis
    const nullValue: string | null = null;
    const test2 = (nullValue ?? 'default') === 'default';

    // Test BigInt (ES2020 feature)
    const test3 = typeof BigInt !== 'undefined';

    return test1 && test2 && test3;
  } catch {
    return false;
  }
}

/**
 * Get comprehensive browser compatibility status
 */
export function getBrowserCompatibility(): BrowserCompatibility {
  const localStorage = checkLocalStorage();
  const sessionStorage = checkSessionStorage();
  const fetch = checkFetch();
  const es2020 = checkES2020();

  // All features are required for full functionality
  const required = localStorage && sessionStorage && fetch && es2020;

  return {
    localStorage,
    sessionStorage,
    fetch,
    es2020,
    required,
  };
}

/**
 * Check if browser meets minimum requirements
 */
export function isBrowserSupported(): boolean {
  return getBrowserCompatibility().required;
}

/**
 * Get user-friendly error message for unsupported browsers
 */
export function getCompatibilityErrorMessage(): string {
  const compat = getBrowserCompatibility();
  const missing: string[] = [];

  if (!compat.localStorage) missing.push('localStorage');
  if (!compat.sessionStorage) missing.push('sessionStorage');
  if (!compat.fetch) missing.push('fetch API');
  if (!compat.es2020) missing.push('ES2020 features');

  if (missing.length === 0) {
    return '';
  }

  return `Your browser is missing required features: ${missing.join(', ')}. Please update to a modern browser (Chrome 80+, Firefox 74+, Safari 13.1+, or Edge 80+).`;
}

/**
 * Safe localStorage wrapper with error handling
 */
export function safeLocalStorageSet(key: string, value: string): boolean {
  try {
    if (checkLocalStorage()) {
      localStorage.setItem(key, value);
      return true;
    }
  } catch (error) {
    console.warn('localStorage.setItem failed:', error);
  }
  return false;
}

/**
 * Safe localStorage getter with error handling
 */
export function safeLocalStorageGet(key: string): string | null {
  try {
    if (checkLocalStorage()) {
      return localStorage.getItem(key);
    }
  } catch (error) {
    console.warn('localStorage.getItem failed:', error);
  }
  return null;
}

/**
 * Safe localStorage remove with error handling
 */
export function safeLocalStorageRemove(key: string): boolean {
  try {
    if (checkLocalStorage()) {
      localStorage.removeItem(key);
      return true;
    }
  } catch (error) {
    console.warn('localStorage.removeItem failed:', error);
  }
  return false;
}

/**
 * Safe sessionStorage wrapper with error handling
 */
export function safeSessionStorageSet(key: string, value: string): boolean {
  try {
    if (checkSessionStorage()) {
      sessionStorage.setItem(key, value);
      return true;
    }
  } catch (error) {
    console.warn('sessionStorage.setItem failed:', error);
  }
  return false;
}

/**
 * Safe sessionStorage getter with error handling
 */
export function safeSessionStorageGet(key: string): string | null {
  try {
    if (checkSessionStorage()) {
      return sessionStorage.getItem(key);
    }
  } catch (error) {
    console.warn('sessionStorage.getItem failed:', error);
  }
  return null;
}

/**
 * Safe sessionStorage remove with error handling
 */
export function safeSessionStorageRemove(key: string): boolean {
  try {
    if (checkSessionStorage()) {
      sessionStorage.removeItem(key);
      return true;
    }
  } catch (error) {
    console.warn('sessionStorage.removeItem failed:', error);
  }
  return false;
}


