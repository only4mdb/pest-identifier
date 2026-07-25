"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.requestContextMiddleware = requestContextMiddleware;
const node_crypto_1 = require("node:crypto");
const request_context_1 = require("./request-context");
function headerValue(req, name) {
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
function requestContextMiddleware(req, res, next) {
    const requestId = headerValue(req, 'x-request-id') ?? (0, node_crypto_1.randomUUID)();
    const correlationId = headerValue(req, 'x-correlation-id') ?? requestId;
    const context = {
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
    (0, request_context_1.runWithRequestContext)(context, () => next());
}
//# sourceMappingURL=request-context.middleware.js.map