/**
 * Domain errors are part of the domain vocabulary, not the transport. They
 * carry a stable `code` and an abstract `kind`; the HTTP layer is the only
 * place that decides what status code a `kind` maps to. That keeps the domain
 * ignorant of HTTP while still letting the API return meaningful statuses.
 */
export type DomainErrorKind =
  | 'invalid-input'
  | 'not-found'
  | 'upstream-failure'
  | 'configuration';

export abstract class DomainError extends Error {
  abstract readonly kind: DomainErrorKind;
  abstract readonly code: string;

  constructor(
    message: string,
    readonly context: Readonly<Record<string, unknown>> = {},
  ) {
    super(message);
    this.name = new.target.name;
    Error.captureStackTrace?.(this, new.target);
  }
}

/** The caller sent something the domain cannot accept. */
export class InvalidInputError extends DomainError {
  readonly kind = 'invalid-input' as const;

  constructor(
    readonly code: string,
    message: string,
    context: Readonly<Record<string, unknown>> = {},
  ) {
    super(message, context);
  }
}

/** A requested aggregate does not exist. */
export class ResourceNotFoundError extends DomainError {
  readonly kind = 'not-found' as const;
  readonly code = 'RESOURCE_NOT_FOUND';

  constructor(resource: string, id: string) {
    super(`${resource} "${id}" was not found.`, { resource, id });
  }
}

/** A dependency we do not control failed (e.g. the inference provider). */
export class UpstreamServiceError extends DomainError {
  readonly kind = 'upstream-failure' as const;
  readonly code = 'UPSTREAM_SERVICE_ERROR';

  constructor(
    readonly service: string,
    message: string,
    context: Readonly<Record<string, unknown>> = {},
  ) {
    super(message, { service, ...context });
  }
}

/** The service is misconfigured — an operator problem, not a caller problem. */
export class ConfigurationError extends DomainError {
  readonly kind = 'configuration' as const;
  readonly code = 'CONFIGURATION_ERROR';
}
