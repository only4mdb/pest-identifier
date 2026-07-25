import { randomUUID } from 'node:crypto';

import { type NextFunction, type Request, type Response } from 'express';

import { type RequestContext, runWithRequestContext } from './request-context';

function headerValue(req: Request, name: string): string | undefined {
  const raw = req.headers[name];
  const value = Array.isArray(raw) ? raw[0] : raw;
  return value && value.trim() !== '' ? value : undefined;
}

/**
 * Plain Express middleware, not a Nest `NestMiddleware`, and mounted via
 * `app.use()` in main.ts. That is deliberate: it guarantees this runs before
 * nestjs-pino's own HTTP logger, so the very first log line of a request
 * already carries the request id. Module-registered middleware ordering
 * relative to a third-party module's is not something worth depending on.
 */
export function requestContextMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const requestId = headerValue(req, 'x-request-id') ?? randomUUID();
  const correlationId = headerValue(req, 'x-correlation-id') ?? requestId;

  const context: RequestContext = {
    requestId,
    correlationId,
    method: req.method,
    path: req.originalUrl ?? req.url,
    ip: req.ip,
    userAgent: headerValue(req, 'user-agent'),
    startedAt: Date.now(),
  };

  res.setHeader('x-request-id', requestId);
  res.setHeader('x-correlation-id', correlationId);

  runWithRequestContext(context, () => next());
}
