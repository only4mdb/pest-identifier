import { Module } from '@nestjs/common';
import { APP_FILTER, APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';

import { AllExceptionsFilter } from './shared/http/all-exceptions.filter';

import { HealthModule } from './modules/health/health.module';
import { IdentificationModule } from './modules/identification/identification.module';
import { CacheModule } from './shared/cache/cache.module';
import { APP_CONFIG, type AppConfig } from './shared/config/app-config';
import { AppConfigModule } from './shared/config/config.module';
import { ContextModule } from './shared/context/context.module';
import { DatabaseModule } from './shared/database/database.module';
import { AppLoggerModule } from './shared/logging/logger.module';

@Module({
  imports: [
    // Config first: every other module's factory reads APP_CONFIG.
    AppConfigModule,
    AppLoggerModule,
    ContextModule,
    CacheModule,
    DatabaseModule,

    ThrottlerModule.forRootAsync({
      inject: [APP_CONFIG],
      useFactory: (config: AppConfig) => ({
        throttlers: [
          { ttl: config.rateLimit.ttlMs, limit: config.rateLimit.max },
        ],
      }),
    }),

    IdentificationModule,
    HealthModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    // Registered through DI rather than app.useGlobalFilters so the filter can
    // inject PinoLogger and log failures with the request id attached.
    { provide: APP_FILTER, useClass: AllExceptionsFilter },
  ],
})
export class AppModule {}
