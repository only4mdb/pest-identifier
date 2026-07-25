"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConfigurationError = exports.UpstreamServiceError = exports.ResourceNotFoundError = exports.InvalidInputError = exports.DomainError = void 0;
class DomainError extends Error {
    context;
    constructor(message, context = {}) {
        super(message);
        this.context = context;
        this.name = new.target.name;
        Error.captureStackTrace?.(this, new.target);
    }
}
exports.DomainError = DomainError;
/** The caller sent something the domain cannot accept. */
class InvalidInputError extends DomainError {
    code;
    kind = 'invalid-input';
    constructor(code, message, context = {}) {
        super(message, context);
        this.code = code;
    }
}
exports.InvalidInputError = InvalidInputError;
/** A requested aggregate does not exist. */
class ResourceNotFoundError extends DomainError {
    kind = 'not-found';
    code = 'RESOURCE_NOT_FOUND';
    constructor(resource, id) {
        super(`${resource} "${id}" was not found.`, { resource, id });
    }
}
exports.ResourceNotFoundError = ResourceNotFoundError;
/** A dependency we do not control failed (e.g. the inference provider). */
class UpstreamServiceError extends DomainError {
    service;
    kind = 'upstream-failure';
    code = 'UPSTREAM_SERVICE_ERROR';
    constructor(service, message, context = {}) {
        super(message, { service, ...context });
        this.service = service;
    }
}
exports.UpstreamServiceError = UpstreamServiceError;
/** The service is misconfigured — an operator problem, not a caller problem. */
class ConfigurationError extends DomainError {
    kind = 'configuration';
    code = 'CONFIGURATION_ERROR';
}
exports.ConfigurationError = ConfigurationError;
//# sourceMappingURL=domain-error.js.map