import { Injectable } from '@nestjs/common';

import { getRequestContext, type RequestContext } from './request-context';

/** Injectable façade over the ambient request context. */
@Injectable()
export class RequestContextService {
  get(): RequestContext | undefined {
    return getRequestContext();
  }

  get requestId(): string {
    return getRequestContext()?.requestId ?? 'no-request-context';
  }

  get correlationId(): string {
    return getRequestContext()?.correlationId ?? 'no-request-context';
  }

  /** Milliseconds since the request entered the process. */
  elapsedMs(): number {
    const context = getRequestContext();
    return context ? Date.now() - context.startedAt : 0;
  }
}
