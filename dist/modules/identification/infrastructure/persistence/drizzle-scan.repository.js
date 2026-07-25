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
exports.DrizzleScanRepository = void 0;
const common_1 = require("@nestjs/common");
const drizzle_orm_1 = require("drizzle-orm");
const domain_error_1 = require("../../../../shared/domain/domain-error");
const database_module_1 = require("../../../../shared/database/database.module");
const scan_mapper_1 = require("./scan.mapper");
const scan_schema_1 = require("./scan.schema");
let DrizzleScanRepository = class DrizzleScanRepository {
    db;
    constructor(db) {
        this.db = db;
    }
    async save(scan) {
        await this.db.insert(scan_schema_1.scans).values(scan_mapper_1.ScanMapper.toRow(scan));
    }
    async findById(id) {
        const [row] = await this.db
            .select()
            .from(scan_schema_1.scans)
            .where((0, drizzle_orm_1.eq)(scan_schema_1.scans.id, id.value))
            .limit(1);
        return row ? scan_mapper_1.ScanMapper.toDomain(row) : null;
    }
    /**
     * Keyset (not offset) pagination on `(created_at, id) DESC`. Offset paging
     * would skip or repeat rows as new scans arrive mid-listing, which is exactly
     * what happens on an endpoint whose newest rows are being written constantly.
     */
    async list(options) {
        const cursor = options.cursor ? decodeCursor(options.cursor) : null;
        const where = cursor
            ? (0, drizzle_orm_1.or)((0, drizzle_orm_1.lt)(scan_schema_1.scans.createdAt, new Date(cursor.createdAt)), (0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(scan_schema_1.scans.createdAt, new Date(cursor.createdAt)), (0, drizzle_orm_1.lt)(scan_schema_1.scans.id, (0, drizzle_orm_1.sql) `${cursor.id}::uuid`)))
            : undefined;
        // Fetch one extra row to learn whether another page exists, without a
        // second COUNT query.
        const rows = await this.db
            .select()
            .from(scan_schema_1.scans)
            .where(where)
            .orderBy((0, drizzle_orm_1.desc)(scan_schema_1.scans.createdAt), (0, drizzle_orm_1.desc)(scan_schema_1.scans.id))
            .limit(options.limit + 1);
        const hasMore = rows.length > options.limit;
        const page = hasMore ? rows.slice(0, options.limit) : rows;
        const last = page.at(-1);
        return {
            items: page.map(scan_mapper_1.ScanMapper.toDomain),
            nextCursor: hasMore && last
                ? encodeCursor({ createdAt: last.createdAt.toISOString(), id: last.id })
                : null,
        };
    }
};
exports.DrizzleScanRepository = DrizzleScanRepository;
exports.DrizzleScanRepository = DrizzleScanRepository = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(database_module_1.DRIZZLE)),
    __metadata("design:paramtypes", [Object])
], DrizzleScanRepository);
function encodeCursor(cursor) {
    return Buffer.from(JSON.stringify(cursor)).toString('base64url');
}
function decodeCursor(raw) {
    try {
        const parsed = JSON.parse(Buffer.from(raw, 'base64url').toString('utf8'));
        if (typeof parsed !== 'object' ||
            parsed === null ||
            typeof parsed.createdAt !== 'string' ||
            typeof parsed.id !== 'string' ||
            Number.isNaN(Date.parse(parsed.createdAt))) {
            throw new Error('malformed cursor payload');
        }
        return parsed;
    }
    catch {
        throw new domain_error_1.InvalidInputError('INVALID_CURSOR', 'The pagination cursor is not valid. Omit it to start from the first page.');
    }
}
//# sourceMappingURL=drizzle-scan.repository.js.map