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
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateScanDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
/**
 * Base64 payload, with an optional `data:image/png;base64,` prefix. Plain
 * `@IsBase64()` rejects that prefix, which would contradict ImageSourceResolver
 * stripping it — people paste data URIs constantly, so both layers accept them.
 */
const BASE64_WITH_OPTIONAL_DATA_URI = /^(data:image\/[a-zA-Z0-9.+-]+;base64,)?[A-Za-z0-9+/\r\n]+={0,2}$/;
/**
 * Body for `POST /api/v1/scans` when not sending multipart form-data.
 * Exactly one of these must be supplied; the controller enforces that, because
 * "provide one of" is not expressible in class-validator without coupling the
 * two fields together.
 */
class CreateScanDto {
    imageBase64;
    imageUrl;
}
exports.CreateScanDto = CreateScanDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Base64-encoded image bytes. A `data:image/...;base64,` prefix is accepted and stripped.',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Matches)(BASE64_WITH_OPTIONAL_DATA_URI, {
        message: 'imageBase64 must be base64, optionally with a data-URI prefix.',
    }),
    __metadata("design:type", String)
], CreateScanDto.prototype, "imageBase64", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Publicly reachable https URL of the image to classify.',
        example: 'https://example.com/leaf.jpg',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUrl)({ protocols: ['http', 'https'], require_protocol: true }),
    __metadata("design:type", String)
], CreateScanDto.prototype, "imageUrl", void 0);
//# sourceMappingURL=create-scan.dto.js.map