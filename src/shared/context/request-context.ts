import { AsyncLocalStorage } from 'node:async_hooks';

export interface RequestContext {
  /** Unique per request. Echoed back in the `x-request-id` response header. */
  readonly requestId: string;
  /** Survives across service hops; defaults to `requestId` when not supplied. */
  readonly correlationId: string;
  readonly method: string;
  readonly path: string;
  readonly ip: string | undefined;
  readonly userAgent: string | undefined;
  readonly startedAt: number;
}

/**
 * Module-level storage rather than a DI singleton, because the pino `mixin`
 * that stamps every log line runs outside the Nest injector. Anything that can
 * import this module can read the ambient context — no request object needs to
 * be threaded through call signatures.
 */
export const requestContextStorage = new AsyncLocalStorage<RequestContext>();

export function getRequestContext(): RequestContext | undefined {
  return requestContextStorage.getStore();
}

export function runWithRequestContext<T>(
  context: RequestContext,
  callback: () => T,
): T {
  return requestContextStorage.run(context, callback);
}
