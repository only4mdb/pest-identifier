import { randomUUID } from 'node:crypto';

import { Global, Module } from '@nestjs/common';
import { type IncomingMessage, type ServerResponse } from 'node:http';
import { LoggerModule } from 'nestjs-pino';

import { APP_CONFIG, type AppConfig } from '../config/app-config';
import { getRequestContext } from '../context/request-context';

/**
 * Header and field names that must never reach the logs. `redact` operates on
 * the serialized log object, so paths are relative to the emitted record.
 */
const REDACT_PATHS = [
  'req.headers.authorization',
  'req.headers.cookie',
  'req.headers["x-api-key"]',
  'req.headers["set-cookie"]',
  'res.headers["set-cookie"]',
  '*.apiToken',
  '*.HF_API_TOKEN',
  'apiToken',
  'HF_API_TOKEN',
];

// Global so PinoLogger can be injected anywhere without every module having to
// re-import the logger module.
@Global()
@Module({
  imports: [
    LoggerModule.forRootAsync({
      inject: [APP_CONFIG],
      useFactory: (config: AppConfig) => ({
        pinoHttp: {
          level: config.logging.level,

          // Reuse the id minted by requestContextMiddleware so the HTTP access
          // log and every application log line share one id.
          genReqId: () => getRequestContext()?.requestId ?? randomUUID(),

          // `mixin` runs for EVERY log line from this logger, including ones
          // emitted deep inside adapters and repositories. This is what makes
          // request correlation automatic rather than something each call site
          // has to remember to pass along.
          mixin: () => {
            const context = getRequestContext();
            if (!context) return {};
            return {
              requestId: context.requestId,
              correlationId: context.correlationId,
            };
          },

          redact: { paths: REDACT_PATHS, censor: '[redacted]' },

          // Health checks are polled constantly by orchestrators; logging them
          // buries the signal.
          autoLogging: {
            ignore: (req: IncomingMessage) => req.url === '/health',
          },

          customLogLevel: (
            _req: IncomingMessage,
            res: ServerResponse,
            err?: Error,
          ) => {
            if (err || res.statusCode >= 500) return 'error';
            if (res.statusCode >= 400) return 'warn';
            return 'info';
          },

          serializers: {
            req: (req: IncomingMessage & { id?: string; url?: string }) => ({
              id: req.id,
              method: req.method,
              url: req.url,
            }),
            res: (res: ServerResponse) => ({ statusCode: res.statusCode }),
          },

          transport: config.logging.pretty
            ? {
                target: 'pino-pretty',
                options: {
                  colorize: true,
                  singleLine: true,
                  translateTime: 'SYS:HH:MM:ss.l',
                  ignore: 'pid,hostname',
                  messageFormat: '[{requestId}] {msg}',
                },
              }
            : undefined,
        },
      }),
    }),
  ],
  exports: [LoggerModule],
})
export class AppLoggerModule {}
