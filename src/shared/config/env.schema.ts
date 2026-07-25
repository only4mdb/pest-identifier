import { z } from 'zod';

/** `.env` files are all strings — accept the usual truthy spellings. */
const booleanFromEnv = z
  .union([z.boolean(), z.string()])
  .transform((value) =>
    typeof value === 'boolean'
      ? value
      : ['1', 'true', 'yes', 'on'].includes(value.trim().toLowerCase()),
  );

const csvList = z
  .string()
  .transform((value) =>
    value
      .split(',')
      .map((entry) => entry.trim())
      .filter(Boolean),
  );

export const LOG_LEVELS = [
  'fatal',
  'error',
  'warn',
  'info',
  'debug',
  'trace',
  'silent',
] as const;

export const INFERENCE_DRIVERS = ['huggingface', 'stub'] as const;
export type InferenceDriver = (typeof INFERENCE_DRIVERS)[number];

export const envSchema = z
  .object({
    NODE_ENV: z
      .enum(['development', 'test', 'production'])
      .default('development'),
    PORT: z.coerce.number().int().min(1).max(65535).default(3000),
    HOST: z.string().min(1).default('0.0.0.0'),

    LOG_LEVEL: z.enum(LOG_LEVELS).default('info'),
    LOG_PRETTY: booleanFromEnv.default(false),

    DATABASE_URL: z.string().min(1, 'DATABASE_URL is required.'),
    DB_POOL_MAX: z.coerce.number().int().positive().default(10),

    REDIS_URL: z.string().min(1, 'REDIS_URL is required.'),
    CACHE_TTL_SECONDS: z.coerce.number().int().positive().default(86_400),
    CACHE_NAMESPACE: z.string().min(1).default('pest-identifier'),

    INFERENCE_DRIVER: z.enum(INFERENCE_DRIVERS).default('stub'),
    INFERENCE_BASE_URL: z
      .url('INFERENCE_BASE_URL must be a valid URL.')
      .default('https://router.huggingface.co/hf-inference/models'),
    INFERENCE_MODEL_NAME: z
      .string()
      .min(1)
      .default('linkanjarad/mobilenet_v2_1.0_224-plant-disease-identification'),
    HF_API_TOKEN: z.string().default(''),
    INFERENCE_TIMEOUT_MS: z.coerce.number().int().positive().default(30_000),
    INFERENCE_MAX_RETRIES: z.coerce.number().int().min(0).max(5).default(2),
    INFERENCE_TOP_K: z.coerce.number().int().min(1).max(20).default(5),

    DETECTION_CONFIDENCE_THRESHOLD: z.coerce.number().min(0).max(1).default(0.55),
    ALERT_HIGH_SEVERITY_THRESHOLD: z.coerce.number().min(0).max(1).default(0.8),

    MAX_IMAGE_SIZE_BYTES: z.coerce
      .number()
      .int()
      .positive()
      .default(5 * 1024 * 1024),
    // In Zod 4 `.default()` takes the *output* type, so this is the parsed
    // array rather than the raw comma-separated string.
    ALLOWED_IMAGE_MIME_TYPES: csvList.default([
      'image/jpeg',
      'image/png',
      'image/webp',
    ]),

    RATE_LIMIT_TTL_MS: z.coerce.number().int().positive().default(60_000),
    RATE_LIMIT_MAX: z.coerce.number().int().positive().default(30),
  })
  .refine(
    (env) => env.INFERENCE_DRIVER !== 'huggingface' || env.HF_API_TOKEN !== '',
    {
      path: ['HF_API_TOKEN'],
      message:
        'HF_API_TOKEN is required when INFERENCE_DRIVER=huggingface. ' +
        'Create a free token at https://huggingface.co/settings/tokens ' +
        '(fine-grained, with "Make calls to Inference Providers"), or set ' +
        'INFERENCE_DRIVER=stub to run fully offline.',
    },
  )
  .refine(
    (env) =>
      env.ALERT_HIGH_SEVERITY_THRESHOLD >= env.DETECTION_CONFIDENCE_THRESHOLD,
    {
      path: ['ALERT_HIGH_SEVERITY_THRESHOLD'],
      message:
        'ALERT_HIGH_SEVERITY_THRESHOLD must be >= DETECTION_CONFIDENCE_THRESHOLD, ' +
        'otherwise a result could be too weak to report yet strong enough to escalate.',
    },
  );

export type Env = z.infer<typeof envSchema>;

/**
 * Wired into `ConfigModule.forRoot({ validate })` so a bad `.env` stops the
 * process at boot with a readable message, rather than surfacing as a
 * confusing `undefined` deep inside a request hours later.
 */
export function validateEnv(raw: Record<string, unknown>): Env {
  const result = envSchema.safeParse(raw);

  if (!result.success) {
    const details = result.error.issues
      .map((issue) => {
        const key = issue.path.join('.') || '(root)';
        return `  - ${key}: ${issue.message}`;
      })
      .join('\n');

    throw new Error(
      `Invalid environment configuration:\n${details}\n\n` +
        'Compare your .env against .env.example.',
    );
  }

  return result.data;
}
