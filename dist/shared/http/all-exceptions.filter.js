"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var AllExceptionsFilter_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AllExceptionsFilter = void 0;
const common_1 = require("@nestjs/common");
const nestjs_pino_1 = require("nestjs-pino");
const request_context_1 = require("../context/request-context");
const domain_error_1 = require("../domain/domain-error");
/**
 * The one place that knows how a domain failure becomes a status code. Adding
 * a new `DomainErrorKind` forces a decision here rather than leaking HTTP
 * concerns back into the domain.
 */
const KIND_TO_STATUS = {
    'invalid-input': common_1.HttpStatus.BAD_REQUEST,
    'not-found': common_1.HttpStatus.NOT_FOUND,
    'upstream-failure': common_1.HttpStatus.BAD_GATEWAY,
    configuration: common_1.HttpStatus.INTERNAL_SERVER_ERROR,
};
let AllExceptionsFilter = AllExceptionsFilter_1 = class AllExceptionsFilter {
    logger;
    constructor(logger) {
        this.logger = logger;
        this.logger.setContext(AllExceptionsFilter_1.name);
    }
    catch(exception, host) {
        const response = host.switchToHttp().getResponse();
        const requestId = (0, request_context_1.getRequestContext)()?.requestId ?? 'no-request-context';
        const body = this.toErrorBody(exception, requestId);
        if (body.statusCode >= common_1.HttpStatus.INTERNAL_SERVER_ERROR) {
            this.logger.error({ err: exception }, 'Unhandled server error');
        }
        else {
            this.logger.warn({ err: exception, statusCode: body.statusCode }, 'Request failed');
        }
        response.status(body.statusCode).json(body);
    }
    toErrorBody(exception, requestId) {
        const timestamp = new Date().toISOString();
        if (exception instanceof domain_error_1.DomainError) {
            return {
                statusCode: KIND_TO_STATUS[exception.kind],
                code: exception.code,
                message: exception.message,
                requestId,
                timestamp,
            };
        }
        if (exception instanceof common_1.HttpException) {
            const status = exception.getStatus();
            const payload = exception.getResponse();
            const message = typeof payload === 'string'
                ? payload
                : (payload.message ??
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
            statusCode: common_1.HttpStatus.INTERNAL_SERVER_ERROR,
            code: 'INTERNAL_ERROR',
            message: 'An unexpected error occurred.',
            requestId,
            timestamp,
        };
    }
    httpCodeFor(status) {
        return (common_1.HttpStatus[status]?.toString().replace(/\s+/g, '_').toUpperCase() ??
            'HTTP_ERROR');
    }
};
exports.AllExceptionsFilter = AllExceptionsFilter;
exports.AllExceptionsFilter = AllExceptionsFilter = AllExceptionsFilter_1 = __decorate([
    (0, common_1.Catch)(),
    __metadata("design:paramtypes", [nestjs_pino_1.PinoLogger])
], AllExceptionsFilter);
//# sourceMappingURL=all-exceptions.filter.js.map