import { Global, Module } from '@nestjs/common';

import { CACHE_PORT } from './cache.port';
import { RedisCacheService } from './redis-cache.service';
import { REDIS_CLIENT, redisProvider } from './redis.provider';

@Global()
@Module({
  providers: [
    redisProvider,
    RedisCacheService,
    { provide: CACHE_PORT, useExisting: RedisCacheService },
  ],
  exports: [CACHE_PORT, REDIS_CLIENT, RedisCacheService],
})
export class CacheModule {}
