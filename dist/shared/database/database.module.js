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
exports.DatabaseModule = exports.DRIZZLE = exports.PG_POOL = void 0;
const common_1 = require("@nestjs/common");
const node_postgres_1 = require("drizzle-orm/node-postgres");
const pg_1 = require("pg");
const app_config_1 = require("../config/app-config");
exports.PG_POOL = Symbol('PG_POOL');
exports.DRIZZLE = Symbol('DRIZZLE');
let PoolLifecycle = class PoolLifecycle {
    pool;
    constructor(pool) {
        this.pool = pool;
    }
    async onApplicationShutdown() {
        await this.pool.end();
    }
};
PoolLifecycle = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(exports.PG_POOL)),
    __metadata("design:paramtypes", [pg_1.Pool])
], PoolLifecycle);
let DatabaseModule = class DatabaseModule {
};
exports.DatabaseModule = DatabaseModule;
exports.DatabaseModule = DatabaseModule = __decorate([
    (0, common_1.Global)(),
    (0, common_1.Module)({
        providers: [
            {
                provide: exports.PG_POOL,
                inject: [app_config_1.APP_CONFIG],
                useFactory: (config) => new pg_1.Pool({
                    connectionString: config.database.url,
                    max: config.database.poolMax,
                    connectionTimeoutMillis: 5_000,
                    idleTimeoutMillis: 30_000,
                }),
            },
            {
                provide: exports.DRIZZLE,
                inject: [exports.PG_POOL],
                useFactory: (pool) => (0, node_postgres_1.drizzle)(pool),
            },
            PoolLifecycle,
        ],
        exports: [exports.DRIZZLE, exports.PG_POOL],
    })
], DatabaseModule);
//# sourceMappingURL=database.module.js.map