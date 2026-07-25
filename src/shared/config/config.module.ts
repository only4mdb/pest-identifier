import { Global, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';

import { APP_CONFIG, type AppConfig, toAppConfig } from './app-config';
import { type Env, validateEnv } from './env.schema';

@Global()
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      envFilePath: ['.env'],
      validate: validateEnv,
    }),
  ],
  providers: [
    {
      provide: APP_CONFIG,
      inject: [ConfigService],
      // The `true` generic tells ConfigService the env was validated, so
      // `get(..., { infer: true })` returns a non-optional, correctly-typed
      // value instead of `T | undefined`.
      useFactory: (config: ConfigService<Env, true>): AppConfig =>
        toAppConfig({
          NODE_ENV: config.get('NODE_ENV', { infer: true }),
          PORT: config.get('PORT', { infer: true }),
          HOST: config.get('HOST', { infer: true }),
          LOG_LEVEL: config.get('LOG_LEVEL', { infer: true }),
          LOG_PRETTY: config.get('LOG_PRETTY', { infer: true }),
          DATABASE_URL: config.get('DATABASE_URL', { infer: true }),
          DB_POOL_MAX: config.get('DB_POOL_MAX', { infer: true }),
          REDIS_URL: config.get('REDIS_URL', { infer: true }),
          CACHE_TTL_SECONDS: config.get('CACHE_TTL_SECONDS', { infer: true }),
          CACHE_NAMESPACE: config.get('CACHE_NAMESPACE', { infer: true }),
          INFERENCE_DRIVER: config.get('INFERENCE_DRIVER', { infer: true }),
          INFERENCE_BASE_URL: config.get('INFERENCE_BASE_URL', { infer: true }),
          INFERENCE_MODEL_NAME: config.get('INFERENCE_MODEL_NAME', {
            infer: true,
          }),
          HF_API_TOKEN: config.get('HF_API_TOKEN', { infer: true }),
          INFERENCE_TIMEOUT_MS: config.get('INFERENCE_TIMEOUT_MS', {
            infer: true,
          }),
          INFERENCE_MAX_RETRIES: config.get('INFERENCE_MAX_RETRIES', {
            infer: true,
          }),
          INFERENCE_TOP_K: config.get('INFERENCE_TOP_K', { infer: true }),
          DETECTION_CONFIDENCE_THRESHOLD: config.get(
            'DETECTION_CONFIDENCE_THRESHOLD',
            { infer: true },
          ),
          ALERT_HIGH_SEVERITY_THRESHOLD: config.get(
            'ALERT_HIGH_SEVERITY_THRESHOLD',
            { infer: true },
          ),
          MAX_IMAGE_SIZE_BYTES: config.get('MAX_IMAGE_SIZE_BYTES', {
            infer: true,
          }),
          ALLOWED_IMAGE_MIME_TYPES: config.get('ALLOWED_IMAGE_MIME_TYPES', {
            infer: true,
          }),
          RATE_LIMIT_TTL_MS: config.get('RATE_LIMIT_TTL_MS', { infer: true }),
          RATE_LIMIT_MAX: config.get('RATE_LIMIT_MAX', { infer: true }),
        }),
    },
  ],
  exports: [APP_CONFIG],
})
export class AppConfigModule {}
