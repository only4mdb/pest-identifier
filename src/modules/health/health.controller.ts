import { Controller, Get, Inject, VERSION_NEUTRAL } from '@nestjs/common';
import { SkipThrottle } from '@nestjs/throttler';
import {
  HealthCheck,
  HealthCheckService,
  type HealthIndicatorResult,
  HealthIndicatorService,
} from '@nestjs/terminus';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { sql } from 'drizzle-orm';

import { CACHE_PORT, type CachePort } from '../../shared/cache/cache.port';
import {
  type Database,
  DRIZZLE,
} from '../../shared/database/database.module';

@ApiTags('health')
// Version-neutral and excluded from the global prefix, so the path stays a
// plain `/health` for orchestrators. Throttling is skipped because liveness
// probes poll constantly and must never be rate-limited into a false negative.
@SkipThrottle()
@Controller({ path: 'health', version: VERSION_NEUTRAL })
export class HealthController {
  constructor(
    private readonly health: HealthCheckService,
    private readonly indicator: HealthIndicatorService,
    @Inject(DRIZZLE) private readonly db: Database,
    @Inject(CACHE_PORT) private readonly cache: CachePort,
  ) {}

  @Get()
  @HealthCheck()
  @ApiOperation({
    summary: 'Liveness and dependency check (Postgres and Redis)',
  })
  check() {
    return this.health.check([
      () => this.checkPostgres(),
      () => this.checkRedis(),
    ]);
  }

  private async checkPostgres(): Promise<HealthIndicatorResult> {
    const check = this.indicator.check('postgres');
    try {
      await this.db.execute(sql`select 1`);
      return check.up();
    } catch (error) {
      return check.down({ message: (error as Error).message });
    }
  }

  /**
   * Redis is reported honestly even though a cache outage does not fail
   * requests — the service degrades to calling the model every time, which
   * costs money and latency, so an operator needs to see it.
   */
  private async checkRedis(): Promise<HealthIndicatorResult> {
    const check = this.indicator.check('redis');
    return (await this.cache.isHealthy())
      ? check.up()
      : check.down({ message: 'Redis is not reachable' });
  }
}
