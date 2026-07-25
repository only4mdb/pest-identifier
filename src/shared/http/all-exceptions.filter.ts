import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { type Response } from 'express';
import { PinoLogger } from 'nestjs-pino';

import { getRequestContext } from '../context/request-context';
import { DomainError, type DomainErrorKind } from '../domain/domain-error';

/**
 * The one place that knows how a domain failure becomes a status code. Adding
 * a new `DomainErrorKind` forces a decision here rather than leaking HTTP
 * concerns back into the domain.
 */
const KIND_TO_STATUS: Record<DomainErrorKind, HttpStatus> = {
  'invalid-input': HttpStatus.BAD_REQUEST,
  'not-found': HttpStatus.NOT_FOUND,
  'upstream-failure': HttpStatus.BAD_GATEWAY,
  configuration: HttpStatus.INTERNAL_SERVER_ERROR,
};

interface ErrorBody {
  statusCode: number;
  code: string;
  message: string | string[];
  requestId: string;
  timestamp: string;
}

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  constructor(private readonly logger: PinoLogger) {
    this.logger.setContext(AllExceptionsFilter.name);
  }

  catch(exception: unknown, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();
    const requestId = getRequestContext()?.requestId ?? 'no-request-context';
    const body = this.toErrorBody(exception, requestId);

    if (body.statusCode >= HttpStatus.INTERNAL_SERVER_ERROR) {
      this.logger.error({ err: exception }, 'Unhandled server error');
    } else {
      this.logger.warn(
        { err: exception, statusCode: body.statusCode },
        'Request failed',
      );
    }

    response.status(body.statusCode).json(body);
  }

  private toErrorBody(exception: unknown, requestId: string): ErrorBody {
    const timestamp = new Date().toISOString();

    if (exception instanceof DomainError) {
      return {
        statusCode: KIND_TO_STATUS[exception.kind],
        code: exception.code,
        message: exception.message,
        requestId,
        timestamp,
      };
    }

    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const payload = exception.getResponse();
      const message =
        typeof payload === 'string'
          ? payload
          : ((payload as { message?: string | string[] }).message ??
            exception.message);

      return {
        statusCode: status,
        code: this.httpCodeFor(status),
        message,
        requestId,
        timestamp,
      };
    }

    // Never leak an unexpected error's message or stack to the caller; the
    // full detail already went to the logs above, keyed by requestId.
    return {
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      code: 'INTERNAL_ERROR',
      message: 'An unexpected error occurred.',
      requestId,
      timestamp,
    };
  }

  private httpCodeFor(status: number): string {
    return (
      HttpStatus[status]?.toString().replace(/\s+/g, '_').toUpperCase() ??
      'HTTP_ERROR'
    );
  }
}
