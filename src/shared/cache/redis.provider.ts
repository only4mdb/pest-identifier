import { type FactoryProvider, Logger } from '@nestjs/common';
import Redis from 'ioredis';

import { APP_CONFIG, type AppConfig } from '../config/app-config';

export const REDIS_CLIENT = Symbol('REDIS_CLIENT');

export const redisProvider: FactoryProvider<Redis> = {
  provide: REDIS_CLIENT,
  inject: [APP_CONFIG],
  useFactory: (config: AppConfig): Redis => {
    const logger = new Logger('Redis');

    const client = new Redis(config.cache.url, {
      // Fail a command rather than queue it forever when Redis is down — the
      // cache is an optimisation and must never hold a request hostage.
      maxRetriesPerRequest: 2,
      enableOfflineQueue: false,
      connectTimeout: 5_000,
      lazyConnect: false,
      retryStrategy: (times) => Math.min(times * 200, 5_000),
    });

    client.on('error', (error: Error) => {
      // Logged at warn, not error: a cache outage degrades performance and
      // costs upstream calls, but the API keeps serving correct results.
      logger.warn(`Redis connection issue: ${error.message}`);
    });
    client.on('connect', () => logger.log('Redis connected'));

    return client;
  },
};
