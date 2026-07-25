"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const throttler_1 = require("@nestjs/throttler");
const all_exceptions_filter_1 = require("./shared/http/all-exceptions.filter");
const health_module_1 = require("./modules/health/health.module");
const identification_module_1 = require("./modules/identification/identification.module");
const cache_module_1 = require("./shared/cache/cache.module");
const app_config_1 = require("./shared/config/app-config");
const config_module_1 = require("./shared/config/config.module");
const context_module_1 = require("./shared/context/context.module");
const database_module_1 = require("./shared/database/database.module");
const logger_module_1 = require("./shared/logging/logger.module");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            // Config first: every other module's factory reads APP_CONFIG.
            config_module_1.AppConfigModule,
            logger_module_1.AppLoggerModule,
            context_module_1.ContextModule,
            cache_module_1.CacheModule,
            database_module_1.DatabaseModule,
            throttler_1.ThrottlerModule.forRootAsync({
                inject: [app_config_1.APP_CONFIG],
                useFactory: (config) => ({
                    throttlers: [
                        { ttl: config.rateLimit.ttlMs, limit: config.rateLimit.max },
                    ],
                }),
            }),
            identification_module_1.IdentificationModule,
            health_module_1.HealthModule,
        ],
        providers: [
            { provide: core_1.APP_GUARD, useClass: throttler_1.ThrottlerGuard },
            // Registered through DI rather than app.useGlobalFilters so the filter can
            // inject PinoLogger and log failures with the request id attached.
            { provide: core_1.APP_FILTER, useClass: all_exceptions_filter_1.AllExceptionsFilter },
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map