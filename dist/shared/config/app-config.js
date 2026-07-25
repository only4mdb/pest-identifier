"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.APP_CONFIG = void 0;
exports.toAppConfig = toAppConfig;
exports.APP_CONFIG = Symbol('APP_CONFIG');
function toAppConfig(env) {
    return Object.freeze({
        nodeEnv: env.NODE_ENV,
        isProduction: env.NODE_ENV === 'production',
        http: Object.freeze({ port: env.PORT, host: env.HOST }),
        logging: Object.freeze({ level: env.LOG_LEVEL, pretty: env.LOG_PRETTY }),
        database: Object.freeze({
            url: env.DATABASE_URL,
            poolMax: env.DB_POOL_MAX,
        }),
        cache: Object.freeze({
            url: env.REDIS_URL,
            ttlSeconds: env.CACHE_TTL_SECONDS,
            namespace: env.CACHE_NAMESPACE,
        }),
        inference: Object.freeze({
            driver: env.INFERENCE_DRIVER,
            baseUrl: env.INFERENCE_BASE_URL.replace(/\/+$/, ''),
            modelName: env.INFERENCE_MODEL_NAME,
            apiToken: env.HF_API_TOKEN,
            timeoutMs: env.INFERENCE_TIMEOUT_MS,
            maxRetries: env.INFERENCE_MAX_RETRIES,
            topK: env.INFERENCE_TOP_K,
        }),
        diagnosis: Object.freeze({
            confidenceThreshold: env.DETECTION_CONFIDENCE_THRESHOLD,
            highSeverityThreshold: env.ALERT_HIGH_SEVERITY_THRESHOLD,
        }),
        upload: Object.freeze({
            maxBytes: env.MAX_IMAGE_SIZE_BYTES,
            allowedMimeTypes: Object.freeze([...env.ALLOWED_IMAGE_MIME_TYPES]),
        }),
        rateLimit: Object.freeze({
            ttlMs: env.RATE_LIMIT_TTL_MS,
            max: env.RATE_LIMIT_MAX,
        }),
    });
}
//# sourceMappingURL=app-config.js.map