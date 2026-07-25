"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppLoggerModule = void 0;
const node_crypto_1 = require("node:crypto");
const common_1 = require("@nestjs/common");
const nestjs_pino_1 = require("nestjs-pino");
const app_config_1 = require("../config/app-config");
const request_context_1 = require("../context/request-context");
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
let AppLoggerModule = class AppLoggerModule {
};
exports.AppLoggerModule = AppLoggerModule;
exports.AppLoggerModule = AppLoggerModule = __decorate([
    (0, common_1.Global)(),
    (0, common_1.Module)({
        imports: [
            nestjs_pino_1.LoggerModule.forRootAsync({
                inject: [app_config_1.APP_CONFIG],
                useFactory: (config) => ({
                    pinoHttp: {
                        level: config.logging.level,
                        // Reuse the id minted by requestContextMiddleware so the HTTP access
                        // log and every application log line share one id.
                        genReqId: () => (0, request_context_1.getRequestContext)()?.requestId ?? (0, node_crypto_1.randomUUID)(),
                        // `mixin` runs for EVERY log line from this logger, including ones
                        // emitted deep inside adapters and repositories. This is what makes
                        // request correlation automatic rather than something each call site
                        // has to remember to pass along.
                        mixin: () => {
                            const context = (0, request_context_1.getRequestContext)();
                            if (!context)
                                return {};
                            return {
                                requestId: context.requestId,
                                correlationId: context.correlationId,
                            };
                        },
                        redact: { paths: REDACT_PATHS, censor: '[redacted]' },
                        // Health checks are polled constantly by orchestrators; logging them
                        // buries the signal.
                        autoLogging: {
                            ignore: (req) => req.url === '/health',
                        },
                        customLogLevel: (_req, res, err) => {
                            if (err || res.statusCode >= 500)
                                return 'error';
                            if (res.statusCode >= 400)
                                return 'warn';
                            return 'info';
                        },
                        serializers: {
                            req: (req) => ({
                                id: req.id,
                                method: req.method,
                                url: req.url,
                            }),
                            res: (res) => ({ statusCode: res.statusCode }),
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
        exports: [nestjs_pino_1.LoggerModule],
    })
], AppLoggerModule);
//# sourceMappingURL=logger.module.js.map