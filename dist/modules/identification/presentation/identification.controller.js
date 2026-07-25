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
exports.IdentificationController = void 0;
const common_1 = require("@nestjs/common");
const platform_express_1 = require("@nestjs/platform-express");
const swagger_1 = require("@nestjs/swagger");
const domain_error_1 = require("../../../shared/domain/domain-error");
const get_scan_use_case_1 = require("../application/get-scan.use-case");
const identify_pest_use_case_1 = require("../application/identify-pest.use-case");
const list_scans_use_case_1 = require("../application/list-scans.use-case");
const create_scan_dto_1 = require("./dto/create-scan.dto");
const list_scans_dto_1 = require("./dto/list-scans.dto");
const scan_response_dto_1 = require("./dto/scan-response.dto");
const image_source_resolver_1 = require("./image-source.resolver");
let IdentificationController = class IdentificationController {
    identifyPest;
    getScan;
    listScans;
    images;
    constructor(identifyPest, getScan, listScans, images) {
        this.identifyPest = identifyPest;
        this.getScan = getScan;
        this.listScans = listScans;
        this.images = images;
    }
    async create(file, body) {
        const image = await this.resolveImage(file, body);
        const result = await this.identifyPest.execute({
            bytes: image.bytes,
            mimeType: image.mimeType,
        });
        return scan_response_dto_1.ScanResponseDto.from(result.scan, {
            cached: result.fromCache,
            latencyMs: result.latencyMs,
        });
    }
    async findOne(id) {
        return scan_response_dto_1.ScanResponseDto.from(await this.getScan.execute(id));
    }
    async findAll(query) {
        const page = await this.listScans.execute({
            limit: query.limit,
            cursor: query.cursor,
        });
        return {
            items: page.items.map((scan) => scan_response_dto_1.ScanResponseDto.from(scan)),
            nextCursor: page.nextCursor,
        };
    }
    async resolveImage(file, body) {
        const supplied = [
            file ? 'file' : null,
            body.imageBase64 ? 'imageBase64' : null,
            body.imageUrl ? 'imageUrl' : null,
        ].filter(Boolean);
        if (supplied.length === 0) {
            throw new domain_error_1.InvalidInputError('NO_IMAGE_SUPPLIED', 'Provide an image: a multipart `image` file, or `imageBase64`, or `imageUrl`.');
        }
        if (supplied.length > 1) {
            throw new domain_error_1.InvalidInputError('AMBIGUOUS_IMAGE_SOURCE', `Provide exactly one image source; received ${supplied.join(' and ')}.`);
        }
        if (file)
            return this.images.fromBytes(file.buffer);
        if (body.imageBase64)
            return this.images.fromBase64(body.imageBase64);
        return this.images.fromUrl(body.imageUrl);
    }
};
exports.IdentificationController = IdentificationController;
__decorate([
    (0, common_1.Post)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('image')),
    (0, swagger_1.ApiOperation)({
        summary: 'Identify a pest or disease from a plant photo',
        description: 'Accepts a multipart `image` file, or a JSON body with `imageBase64` or `imageUrl`. ' +
            'Returns a diagnosis, an alert when a condition is detected, and treatment guidance. ' +
            'A result below the confidence threshold is reported as INCONCLUSIVE — never as healthy.',
    }),
    (0, swagger_1.ApiConsumes)('multipart/form-data', 'application/json'),
    (0, swagger_1.ApiBody)({
        schema: {
            oneOf: [
                {
                    type: 'object',
                    properties: { image: { type: 'string', format: 'binary' } },
                },
                { $ref: (0, swagger_1.getSchemaPath)(create_scan_dto_1.CreateScanDto) },
            ],
        },
    }),
    (0, swagger_1.ApiOkResponse)({ type: scan_response_dto_1.ScanResponseDto }),
    __param(0, (0, common_1.UploadedFile)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, create_scan_dto_1.CreateScanDto]),
    __metadata("design:returntype", Promise)
], IdentificationController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Fetch a previous scan by id' }),
    (0, swagger_1.ApiOkResponse)({ type: scan_response_dto_1.ScanResponseDto }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], IdentificationController.prototype, "findOne", null);
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'List scan history, newest first' }),
    (0, swagger_1.ApiOkResponse)({ type: scan_response_dto_1.ScanListResponseDto }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [list_scans_dto_1.ListScansDto]),
    __metadata("design:returntype", Promise)
], IdentificationController.prototype, "findAll", null);
exports.IdentificationController = IdentificationController = __decorate([
    (0, swagger_1.ApiTags)('scans')
    // CreateScanDto is only reachable through the oneOf below, so it has to be
    // registered explicitly or the $ref dangles in the generated spec.
    ,
    (0, swagger_1.ApiExtraModels)(create_scan_dto_1.CreateScanDto),
    (0, common_1.Controller)({ path: 'scans', version: '1' }),
    __metadata("design:paramtypes", [identify_pest_use_case_1.IdentifyPestUseCase,
        get_scan_use_case_1.GetScanUseCase,
        list_scans_use_case_1.ListScansUseCase,
        image_source_resolver_1.ImageSourceResolver])
], IdentificationController);
//# sourceMappingURL=identification.controller.js.map