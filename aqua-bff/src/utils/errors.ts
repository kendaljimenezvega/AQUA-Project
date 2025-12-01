/**
 * Custom Error Classes
 * Shared error types for the application
 */

/**
 * Error for when write operations are not supported
 */
export class WriteNotSupportedError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'WriteNotSupportedError';
  }
}

/**
 * Error for not found scenarios
 */
export class NotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'NotFoundError';
  }
}

