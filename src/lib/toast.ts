/**
 * Toast notification utilities
 * Wrapper around Sonner for consistent toast notifications
 */

import { toast } from 'sonner';

/**
 * Show a success toast notification
 */
export function showSuccessToast(message: string): void {
  toast.success(message);
}

/**
 * Show an error toast notification
 */
export function showErrorToast(message: string): void {
  toast.error(message);
}

/**
 * Show an info toast notification
 */
export function showInfoToast(message: string): void {
  toast.info(message);
}

/**
 * Show a warning toast notification
 */
export function showWarningToast(message: string): void {
  toast.warning(message);
}

/**
 * Show a loading toast and return a dismiss function
 */
export function showLoadingToast(message: string): () => void {
  const toastId = toast.loading(message);
  return () => toast.dismiss(toastId);
}









