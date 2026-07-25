"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.redisProvider = exports.REDIS_CLIENT = void 0;
const common_1 = require("@nestjs/common");
const ioredis_1 = __importDefault(require("ioredis"));
const app_config_1 = require("../config/app-config");
exports.REDIS_CLIENT = Symbol('REDIS_CLIENT');
exports.redisProvider = {
    provide: exports.REDIS_CLIENT,
    inject: [app_config_1.APP_CONFIG],
    useFactory: (config) => {
        const logger = new common_1.Logger('Redis');
        const client = new ioredis_1.default(config.cache.url, {
            // Fail a command rather than queue it forever when Redis is down — the
            // cache is an optimisation and must never hold a request hostage.
            maxRetriesPerRequest: 2,
            enableOfflineQueue: false,
            connectTimeout: 5_000,
            lazyConnect: false,
            retryStrategy: (times) => Math.min(times * 200, 5_000),
        });
        client.on('error', (error) => {
            // Logged at warn, not error: a cache outage degrades performance and
            // costs upstream calls, but the API keeps serving correct results.
            logger.warn(`Redis connection issue: ${error.message}`);
        });
        client.on('connect', () => logger.log('Redis connected'));
        return client;
    },
};
//# sourceMappingURL=redis.provider.js.map