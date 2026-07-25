import { type AppConfig } from './app-config';

/**
 * Fully-typed AppConfig for tests. Exists so specs can override one field
 * without an `as AppConfig` cast on a partial object — those casts compile
 * today and then silently hide a missing field the moment AppConfig grows.
 */
export function testAppConfig(overrides: Partial<AppConfig> = {}): AppConfig {
  return {
    nodeEnv: 'test',
    isProduction: false,
    http: { port: 3000, host: '127.0.0.1' },
    logging: { level: 'silent', pretty: false },
    database: { url: 'postgresql://test/test', poolMax: 1 },
    cache: { url: 'redis://test', ttlSeconds: 60, namespace: 'test' },
    inference: {
      driver: 'stub',
      baseUrl: 'https://example.invalid/models',
      modelName: 'test-model',
      apiToken: '',
      timeoutMs: 1_000,
      maxRetries: 0,
      topK: 5,
    },
    diagnosis: { confidenceThreshold: 0.55, highSeverityThreshold: 0.8 },
    upload: {
      maxBytes: 1024,
      allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
    },
    rateLimit: { ttlMs: 60_000, max: 30 },
    ...overrides,
  };
}
