export const CACHE_PORT = Symbol('CachePort');

export interface CachePort {
  get<T>(key: string): Promise<T | null>;
  set<T>(key: string, value: T, ttlSeconds?: number): Promise<void>;
  delete(key: string): Promise<void>;
  /** True when the backing store is currently reachable. */
  isHealthy(): Promise<boolean>;
}
