import { Inject, Injectable, type OnApplicationShutdown } from '@nestjs/common';
import type Redis from 'ioredis';
import { PinoLogger } from 'nestjs-pino';

import { APP_CONFIG, type AppConfig } from '../config/app-config';
import { type CachePort } from './cache.port';
import { REDIS_CLIENT } from './redis.provider';

@Injectable()
export class RedisCacheService implements CachePort, OnApplicationShutdown {
  constructor(
    @Inject(REDIS_CLIENT) private readonly redis: Redis,
    @Inject(APP_CONFIG) private readonly config: AppConfig,
    private readonly logger: PinoLogger,
  ) {
    this.logger.setContext(RedisCacheService.name);
  }

  /**
   * Every read and write is best-effort. If Redis is unreachable we log and
   * behave as a cache miss — a degraded cache must never turn into a failed
   * request, because the answer is still obtainable from the source.
   */
  async get<T>(key: string): Promise<T | null> {
    try {
      const raw = await this.redis.get(this.namespaced(key));
      if (raw === null) return null;
      return JSON.parse(raw) as T;
    } catch (error) {
      this.logger.warn(
        { err: error, key },
        'Cache read failed; treating as a miss',
      );
      return null;
    }
  }

  async set<T>(key: string, value: T, ttlSeconds?: number): Promise<void> {
    const ttl = ttlSeconds ?? this.config.cache.ttlSeconds;
    try {
      await this.redis.set(
        this.namespaced(key),
        JSON.stringify(value),
        'EX',
        ttl,
      );
    } catch (error) {
      this.logger.warn({ err: error, key }, 'Cache write failed; ignoring');
    }
  }

  async delete(key: string): Promise<void> {
    try {
      await this.redis.del(this.namespaced(key));
    } catch (error) {
      this.logger.warn({ err: error, key }, 'Cache delete failed; ignoring');
    }
  }

  async isHealthy(): Promise<boolean> {
    try {
      return (await this.redis.ping()) === 'PONG';
    } catch {
      return false;
    }
  }

  async onApplicationShutdown(): Promise<void> {
    try {
      await this.redis.quit();
    } catch {
      this.redis.disconnect();
    }
  }

  private namespaced(key: string): string {
    return `${this.config.cache.namespace}:${key}`;
  }
}
