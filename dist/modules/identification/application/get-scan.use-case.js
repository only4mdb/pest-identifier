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
exports.GetScanUseCase = void 0;
const common_1 = require("@nestjs/common");
const domain_error_1 = require("../../../shared/domain/domain-error");
const scan_repository_1 = require("../domain/ports/scan.repository");
const scan_id_1 = require("../domain/value-objects/scan-id");
let GetScanUseCase = class GetScanUseCase {
    scans;
    constructor(scans) {
        this.scans = scans;
    }
    async execute(id) {
        const scan = await this.scans.findById(scan_id_1.ScanId.fromString(id));
        if (!scan) {
            throw new domain_error_1.ResourceNotFoundError('Scan', id);
        }
        return scan;
    }
};
exports.GetScanUseCase = GetScanUseCase;
exports.GetScanUseCase = GetScanUseCase = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(scan_repository_1.SCAN_REPOSITORY)),
    __metadata("design:paramtypes", [Object])
], GetScanUseCase);
//# sourceMappingURL=get-scan.use-case.js.map