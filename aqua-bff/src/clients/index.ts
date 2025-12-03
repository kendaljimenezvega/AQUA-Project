/**
 * Client exports
 * Centralized export point for all HTTP clients
 */

export { createBaseClient, createDefaultClient, type ClientConfig, type ApiError } from './base.client';
export { MockApiClient, mockApiClient } from './mock-api.client';
export { JsonServerClient, jsonServerClient } from './json-server.client';





