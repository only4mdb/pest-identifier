"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppConfigModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const app_config_1 = require("./app-config");
const env_schema_1 = require("./env.schema");
let AppConfigModule = class AppConfigModule {
};
exports.AppConfigModule = AppConfigModule;
exports.AppConfigModule = AppConfigModule = __decorate([
    (0, common_1.Global)(),
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({
                isGlobal: true,
                cache: true,
                envFilePath: ['.env'],
                validate: env_schema_1.validateEnv,
            }),
        ],
        providers: [
            {
                provide: app_config_1.APP_CONFIG,
                inject: [config_1.ConfigService],
                // The `true` generic tells ConfigService the env was validated, so
                // `get(..., { infer: true })` returns a non-optional, correctly-typed
                // value instead of `T | undefined`.
                useFactory: (config) => (0, app_config_1.toAppConfig)({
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
                    DETECTION_CONFIDENCE_THRESHOLD: config.get('DETECTION_CONFIDENCE_THRESHOLD', { infer: true }),
                    ALERT_HIGH_SEVERITY_THRESHOLD: config.get('ALERT_HIGH_SEVERITY_THRESHOLD', { infer: true }),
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
        exports: [app_config_1.APP_CONFIG],
    })
], AppConfigModule);
//# sourceMappingURL=config.module.js.map