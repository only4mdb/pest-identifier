import { type Env, type InferenceDriver } from './env.schema';

/**
 * The env schema is flat because `.env` files are flat. Application code reads
 * this grouped, fully-typed shape instead, so a consumer asks for
 * `config.inference.modelName` rather than juggling raw env keys.
 */
export interface AppConfig {
  readonly nodeEnv: Env['NODE_ENV'];
  readonly isProduction: boolean;

  readonly http: {
    readonly port: number;
    readonly host: string;
  };

  readonly logging: {
    readonly level: Env['LOG_LEVEL'];
    readonly pretty: boolean;
  };

  readonly database: {
    readonly url: string;
    readonly poolMax: number;
  };

  readonly cache: {
    readonly url: string;
    readonly ttlSeconds: number;
    readonly namespace: string;
  };

  readonly inference: {
    readonly driver: InferenceDriver;
    /** Request target is `${baseUrl}/${modelName}`. */
    readonly baseUrl: string;
    readonly modelName: string;
    readonly apiToken: string;
    readonly timeoutMs: number;
    readonly maxRetries: number;
    readonly topK: number;
  };

  readonly diagnosis: {
    readonly confidenceThreshold: number;
    readonly highSeverityThreshold: number;
  };

  readonly upload: {
    readonly maxBytes: number;
    readonly allowedMimeTypes: readonly string[];
  };

  readonly rateLimit: {
    readonly ttlMs: number;
    readonly max: number;
  };
}

export const APP_CONFIG = Symbol('APP_CONFIG');

export function toAppConfig(env: Env): AppConfig {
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
