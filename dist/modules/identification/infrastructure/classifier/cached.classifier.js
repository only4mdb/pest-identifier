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
var CachedClassifier_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.CachedClassifier = void 0;
const common_1 = require("@nestjs/common");
const nestjs_pino_1 = require("nestjs-pino");
const app_config_1 = require("../../../../shared/config/app-config");
const cache_port_1 = require("../../../../shared/cache/cache.port");
/**
 * Caching decorator over any PestClassifierPort.
 *
 * Implemented as a decorator rather than a call inside the use case so that the
 * application layer stays unaware caching exists — swapping the cache out, or
 * dropping it entirely, touches only the module wiring.
 *
 * On the hosted free tier this is a cost control before it is a latency
 * optimisation: the allowance is roughly $0.10/month, so re-classifying an
 * image the service has already seen is real money for no new information.
 */
let CachedClassifier = CachedClassifier_1 = class CachedClassifier {
    delegate;
    cache;
    config;
    logger;
    constructor(delegate, cache, config, logger) {
        this.delegate = delegate;
        this.cache = cache;
        this.config = config;
        this.logger = logger;
        this.logger.setContext(CachedClassifier_1.name);
    }
    async classify(image) {
        const startedAt = Date.now();
        const key = this.cacheKey(image);
        const hit = await this.cache.get(key);
        if (hit) {
            this.logger.debug({ fingerprint: image.fingerprint.short }, 'Classification cache hit; skipping upstream call');
            return {
                modelName: hit.modelName,
                candidates: hit.candidates,
                fromCache: true,
                latencyMs: Date.now() - startedAt,
            };
        }
        const result = await this.delegate.classify(image);
        await this.cache.set(key, { modelName: result.modelName, candidates: result.candidates }, this.config.cache.ttlSeconds);
        return result;
    }
    isAvailable() {
        return this.delegate.isAvailable();
    }
    /**
     * The model name and topK are part of the key on purpose: changing either in
     * `.env` must not serve answers produced by the previous configuration, and
     * building that into the key means no cache flush is ever needed on a swap.
     */
    cacheKey(image) {
        const { modelName, topK } = this.config.inference;
        return `classification:${modelName}:${topK}:${image.fingerprint.value}`;
    }
};
exports.CachedClassifier = CachedClassifier;
exports.CachedClassifier = CachedClassifier = CachedClassifier_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(1, (0, common_1.Inject)(cache_port_1.CACHE_PORT)),
    __param(2, (0, common_1.Inject)(app_config_1.APP_CONFIG)),
    __metadata("design:paramtypes", [Object, Object, Object, nestjs_pino_1.PinoLogger])
], CachedClassifier);
//# sourceMappingURL=cached.classifier.js.map