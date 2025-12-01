/**
 * Reference Data Service
 * Handles caching and transformation for reference data endpoints
 */

import { jsonServerClient } from '../clients/json-server.client';
import type {
  Company,
  Team,
  Project,
  Agent,
  Role,
} from '../types/api.types';

interface CacheEntry<T> {
  data: T;
  timestamp: number;
}

interface ReferenceResponse<T> {
  data: T;
  meta: {
    count: number;
    cached: boolean;
  };
}

/**
 * Simple in-memory cache with TTL
 */
class ReferenceCache {
  private cache: Map<string, CacheEntry<unknown>> = new Map();
  private readonly ttl: number = 5 * 60 * 1000; // 5 minutes in milliseconds

  get<T>(key: string): T | null {
    const entry = this.cache.get(key) as CacheEntry<T> | undefined;
    if (!entry) {
      return null;
    }

    const now = Date.now();
    if (now - entry.timestamp > this.ttl) {
      this.cache.delete(key);
      return null;
    }

    return entry.data;
  }

  set<T>(key: string, data: T): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
    });
  }

  clear(): void {
    this.cache.clear();
  }
}

const cache = new ReferenceCache();

/**
 * Clear cache for a specific key or all cache
 */
export function clearCache(key?: string): void {
  if (key) {
    // Note: ReferenceCache doesn't have delete by key, so we'll need to add it
    // For now, we'll clear all cache when a key is specified
    cache.clear();
  } else {
    cache.clear();
  }
}

/**
 * Transform array response to standardized format
 */
function transformResponse<T>(
  data: T[],
  cached: boolean
): ReferenceResponse<T[]> {
  return {
    data,
    meta: {
      count: data.length,
      cached,
    },
  };
}

/**
 * Get companies with caching
 */
export async function getCompanies(): Promise<ReferenceResponse<Company[]>> {
  const cacheKey = 'companies';
  const cached = cache.get<Company[]>(cacheKey);

  if (cached) {
    return transformResponse(cached, true);
  }

  const data = await jsonServerClient.getCompanies();
  cache.set(cacheKey, data);
  return transformResponse(data, false);
}

/**
 * Get teams with caching
 */
export async function getTeams(): Promise<ReferenceResponse<Team[]>> {
  const cacheKey = 'teams';
  const cached = cache.get<Team[]>(cacheKey);

  if (cached) {
    return transformResponse(cached, true);
  }

  const data = await jsonServerClient.getTeams();
  cache.set(cacheKey, data);
  return transformResponse(data, false);
}

/**
 * Get projects with caching
 */
export async function getProjects(): Promise<ReferenceResponse<Project[]>> {
  const cacheKey = 'projects';
  const cached = cache.get<Project[]>(cacheKey);

  if (cached) {
    return transformResponse(cached, true);
  }

  const data = await jsonServerClient.getProjects();
  cache.set(cacheKey, data);
  return transformResponse(data, false);
}

/**
 * Get agents with caching
 */
export async function getAgents(): Promise<ReferenceResponse<Agent[]>> {
  const cacheKey = 'agents';
  const cached = cache.get<Agent[]>(cacheKey);

  if (cached) {
    return transformResponse(cached, true);
  }

  const data = await jsonServerClient.getAgents();
  cache.set(cacheKey, data);
  return transformResponse(data, false);
}

/**
 * Get roles with caching
 */
export async function getRoles(): Promise<ReferenceResponse<Role[]>> {
  const cacheKey = 'roles';
  const cached = cache.get<Role[]>(cacheKey);

  if (cached) {
    return transformResponse(cached, true);
  }

  const data = await jsonServerClient.getRoles();
  cache.set(cacheKey, data);
  return transformResponse(data, false);
}

