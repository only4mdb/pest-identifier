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
Object.defineProperty(exports, "__esModule", { value: true });
exports.HealthController = void 0;
const common_1 = require("@nestjs/common");
const throttler_1 = require("@nestjs/throttler");
const terminus_1 = require("@nestjs/terminus");
const swagger_1 = require("@nestjs/swagger");
const drizzle_orm_1 = require("drizzle-orm");
const cache_port_1 = require("../../shared/cache/cache.port");
const database_module_1 = require("../../shared/database/database.module");
let HealthController = class HealthController {
    health;
    indicator;
    db;
    cache;
    constructor(health, indicator, db, cache) {
        this.health = health;
        this.indicator = indicator;
        this.db = db;
        this.cache = cache;
    }
    check() {
        return this.health.check([
            () => this.checkPostgres(),
            () => this.checkRedis(),
        ]);
    }
    async checkPostgres() {
        const check = this.indicator.check('postgres');
        try {
            await this.db.execute((0, drizzle_orm_1.sql) `select 1`);
            return check.up();
        }
        catch (error) {
            return check.down({ message: error.message });
        }
    }
    /**
     * Redis is reported honestly even though a cache outage does not fail
     * requests — the service degrades to calling the model every time, which
     * costs money and latency, so an operator needs to see it.
     */
    async checkRedis() {
        const check = this.indicator.check('redis');
        return (await this.cache.isHealthy())
            ? check.up()
            : check.down({ message: 'Redis is not reachable' });
    }
};
exports.HealthController = HealthController;
__decorate([
    (0, common_1.Get)(),
    (0, terminus_1.HealthCheck)(),
    (0, swagger_1.ApiOperation)({
        summary: 'Liveness and dependency check (Postgres and Redis)',
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], HealthController.prototype, "check", null);
exports.HealthController = HealthController = __decorate([
    (0, swagger_1.ApiTags)('health')
    // Version-neutral and excluded from the global prefix, so the path stays a
    // plain `/health` for orchestrators. Throttling is skipped because liveness
    // probes poll constantly and must never be rate-limited into a false negative.
    ,
    (0, throttler_1.SkipThrottle)(),
    (0, common_1.Controller)({ path: 'health', version: common_1.VERSION_NEUTRAL }),
    __param(2, (0, common_1.Inject)(database_module_1.DRIZZLE)),
    __param(3, (0, common_1.Inject)(cache_port_1.CACHE_PORT)),
    __metadata("design:paramtypes", [terminus_1.HealthCheckService,
        terminus_1.HealthIndicatorService, Object, Object])
], HealthController);
//# sourceMappingURL=health.controller.js.map