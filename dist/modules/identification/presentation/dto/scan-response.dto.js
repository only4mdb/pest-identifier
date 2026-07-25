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
exports.ScanListResponseDto = exports.ScanResponseDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const treatment_1 = require("../../domain/treatment");
const alert_1 = require("../../domain/value-objects/alert");
const severity_1 = require("../../domain/value-objects/severity");
class DiagnosisPayload {
    crop;
    condition;
    healthy;
    confidence;
    confidencePercent;
    rawLabel;
    taxonomyMatched;
    alternatives;
}
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Tomato' }),
    __metadata("design:type", String)
], DiagnosisPayload.prototype, "crop", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'Late Blight', nullable: true }),
    __metadata("design:type", Object)
], DiagnosisPayload.prototype, "condition", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Boolean)
], DiagnosisPayload.prototype, "healthy", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 0.93 }),
    __metadata("design:type", Number)
], DiagnosisPayload.prototype, "confidence", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 93 }),
    __metadata("design:type", Number)
], DiagnosisPayload.prototype, "confidencePercent", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'The model’s raw label, for traceability.' }),
    __metadata("design:type", String)
], DiagnosisPayload.prototype, "rawLabel", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'False when the label was not in the curated taxonomy and was parsed heuristically.',
    }),
    __metadata("design:type", Boolean)
], DiagnosisPayload.prototype, "taxonomyMatched", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: 'array', items: { type: 'object' } }),
    __metadata("design:type", Array)
], DiagnosisPayload.prototype, "alternatives", void 0);
class AlertPayload {
    triggered;
    severity;
    message;
    recommendedActions;
}
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Boolean)
], AlertPayload.prototype, "triggered", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: severity_1.SEVERITY_LEVELS }),
    __metadata("design:type", String)
], AlertPayload.prototype, "severity", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], AlertPayload.prototype, "message", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: [String] }),
    __metadata("design:type", Array)
], AlertPayload.prototype, "recommendedActions", void 0);
class TreatmentPayload {
    summary;
    activeIngredients;
    chemicalControlNote;
    organicOptions;
    culturalControls;
    disclaimer;
}
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], TreatmentPayload.prototype, "summary", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        type: [String],
        description: 'Empty when no effective chemical control exists for this condition.',
    }),
    __metadata("design:type", Array)
], TreatmentPayload.prototype, "activeIngredients", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Qualifies what the listed chemicals achieve, e.g. vector control rather than a cure.',
        nullable: true,
    }),
    __metadata("design:type", Object)
], TreatmentPayload.prototype, "chemicalControlNote", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: [String] }),
    __metadata("design:type", Array)
], TreatmentPayload.prototype, "organicOptions", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: [String] }),
    __metadata("design:type", Array)
], TreatmentPayload.prototype, "culturalControls", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], TreatmentPayload.prototype, "disclaimer", void 0);
class ScanMetaPayload {
    model;
    cached;
    latencyMs;
    imageFingerprint;
}
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], ScanMetaPayload.prototype, "model", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'True when served from the Redis cache.' }),
    __metadata("design:type", Boolean)
], ScanMetaPayload.prototype, "cached", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], ScanMetaPayload.prototype, "latencyMs", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], ScanMetaPayload.prototype, "imageFingerprint", void 0);
class ScanResponseDto {
    id;
    createdAt;
    outcome;
    diagnosis;
    alert;
    treatment;
    meta;
    static from(scan, meta) {
        const condition = scan.diagnosis.condition;
        return {
            id: scan.id.value,
            createdAt: scan.createdAt.toISOString(),
            outcome: scan.outcome,
            diagnosis: {
                crop: condition.crop,
                condition: condition.condition,
                healthy: condition.isHealthy,
                confidence: scan.diagnosis.confidence.value,
                confidencePercent: scan.diagnosis.confidence.percentage,
                rawLabel: condition.rawLabel,
                taxonomyMatched: condition.taxonomyMatched,
                alternatives: scan.diagnosis.alternatives,
            },
            alert: {
                triggered: scan.alert.triggered,
                severity: scan.alert.severity,
                message: scan.alert.message,
                recommendedActions: scan.alert.recommendedActions,
            },
            treatment: toTreatmentPayload(scan.treatment),
            ...(meta
                ? {
                    meta: {
                        model: scan.modelName,
                        cached: meta.cached,
                        latencyMs: meta.latencyMs,
                        imageFingerprint: scan.fingerprint.value,
                    },
                }
                : {}),
        };
    }
}
exports.ScanResponseDto = ScanResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({ format: 'uuid' }),
    __metadata("design:type", String)
], ScanResponseDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ format: 'date-time' }),
    __metadata("design:type", String)
], ScanResponseDto.prototype, "createdAt", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: alert_1.SCAN_OUTCOMES }),
    __metadata("design:type", String)
], ScanResponseDto.prototype, "outcome", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: DiagnosisPayload }),
    __metadata("design:type", DiagnosisPayload)
], ScanResponseDto.prototype, "diagnosis", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: AlertPayload }),
    __metadata("design:type", AlertPayload)
], ScanResponseDto.prototype, "alert", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ type: TreatmentPayload, nullable: true }),
    __metadata("design:type", Object)
], ScanResponseDto.prototype, "treatment", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ type: ScanMetaPayload }),
    __metadata("design:type", ScanMetaPayload)
], ScanResponseDto.prototype, "meta", void 0);
function toTreatmentPayload(treatment) {
    if (!treatment)
        return null;
    return {
        summary: treatment.summary,
        activeIngredients: treatment.activeIngredients,
        chemicalControlNote: treatment.chemicalControlNote ?? null,
        organicOptions: treatment.organicOptions,
        culturalControls: treatment.culturalControls,
        // Attached here rather than stored per-condition so it can never be
        // omitted from a response that recommends applying a chemical.
        disclaimer: treatment_1.TREATMENT_DISCLAIMER,
    };
}
class ScanListResponseDto {
    items;
    nextCursor;
}
exports.ScanListResponseDto = ScanListResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({ type: [ScanResponseDto] }),
    __metadata("design:type", Array)
], ScanListResponseDto.prototype, "items", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ nullable: true }),
    __metadata("design:type", Object)
], ScanListResponseDto.prototype, "nextCursor", void 0);
//# sourceMappingURL=scan-response.dto.js.map