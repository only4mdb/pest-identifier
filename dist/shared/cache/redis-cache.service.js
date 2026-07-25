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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var RedisCacheService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.RedisCacheService = void 0;
const common_1 = require("@nestjs/common");
const nestjs_pino_1 = require("nestjs-pino");
const app_config_1 = require("../config/app-config");
const redis_provider_1 = require("./redis.provider");
let RedisCacheService = RedisCacheService_1 = class RedisCacheService {
    redis;
    config;
    logger;
    constructor(redis, config, logger) {
        this.redis = redis;
        this.config = config;
        this.logger = logger;
        this.logger.setContext(RedisCacheService_1.name);
    }
    /**
     * Every read and write is best-effort. If Redis is unreachable we log and
     * behave as a cache miss — a degraded cache must never turn into a failed
     * request, because the answer is still obtainable from the source.
     */
    async get(key) {
        try {
            const raw = await this.redis.get(this.namespaced(key));
            if (raw === null)
                return null;
            return JSON.parse(raw);
        }
        catch (error) {
            this.logger.warn({ err: error, key }, 'Cache read failed; treating as a miss');
            return null;
        }
    }
    async set(key, value, ttlSeconds) {
        const ttl = ttlSeconds ?? this.config.cache.ttlSeconds;
        try {
            await this.redis.set(this.namespaced(key), JSON.stringify(value), 'EX', ttl);
        }
        catch (error) {
            this.logger.warn({ err: error, key }, 'Cache write failed; ignoring');
        }
    }
    async delete(key) {
        try {
            await this.redis.del(this.namespaced(key));
        }
        catch (error) {
            this.logger.warn({ err: error, key }, 'Cache delete failed; ignoring');
        }
    }
    async isHealthy() {
        try {
            return (await this.redis.ping()) === 'PONG';
        }
        catch {
            return false;
        }
    }
    async onApplicationShutdown() {
        try {
            await this.redis.quit();
        }
        catch {
            this.redis.disconnect();
        }
    }
    namespaced(key) {
        return `${this.config.cache.namespace}:${key}`;
    }
};
exports.RedisCacheService = RedisCacheService;
exports.RedisCacheService = RedisCacheService = RedisCacheService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(redis_provider_1.REDIS_CLIENT)),
    __param(1, (0, common_1.Inject)(app_config_1.APP_CONFIG)),
    __metadata("design:paramtypes", [Function, Object, nestjs_pino_1.PinoLogger])
], RedisCacheService);
//# sourceMappingURL=redis-cache.service.js.map