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
var IdentifyPestUseCase_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.IdentifyPestUseCase = void 0;
const common_1 = require("@nestjs/common");
const nestjs_pino_1 = require("nestjs-pino");
const app_config_1 = require("../../../shared/config/app-config");
const domain_error_1 = require("../../../shared/domain/domain-error");
const diagnosis_1 = require("../domain/diagnosis");
const alert_policy_1 = require("../domain/policies/alert.policy");
const pest_classifier_port_1 = require("../domain/ports/pest-classifier.port");
const scan_repository_1 = require("../domain/ports/scan.repository");
const treatment_catalog_port_1 = require("../domain/ports/treatment-catalog.port");
const scan_aggregate_1 = require("../domain/scan.aggregate");
const confidence_1 = require("../domain/value-objects/confidence");
const image_fingerprint_1 = require("../domain/value-objects/image-fingerprint");
let IdentifyPestUseCase = IdentifyPestUseCase_1 = class IdentifyPestUseCase {
    classifier;
    scans;
    catalog;
    logger;
    policy;
    constructor(classifier, scans, catalog, config, logger) {
        this.classifier = classifier;
        this.scans = scans;
        this.catalog = catalog;
        this.logger = logger;
        this.logger.setContext(IdentifyPestUseCase_1.name);
        this.policy = new alert_policy_1.AlertPolicy({
            detectionConfidence: config.diagnosis.confidenceThreshold,
            fullSeverityConfidence: config.diagnosis.highSeverityThreshold,
        });
    }
    async execute(command) {
        const fingerprint = image_fingerprint_1.ImageFingerprint.fromBytes(command.bytes);
        this.logger.debug({ fingerprint: fingerprint.short, bytes: command.bytes.length }, 'Classifying image');
        const classification = await this.classifier.classify({
            bytes: command.bytes,
            mimeType: command.mimeType,
            fingerprint,
        });
        const [top, ...rest] = classification.candidates;
        if (!top) {
            throw new domain_error_1.InvalidInputError('NO_PREDICTION', 'The model returned no predictions for this image. It may not be a photo of a plant.', { fingerprint: fingerprint.value });
        }
        const knowledge = this.catalog.resolve(top.label);
        const confidence = confidence_1.Confidence.of(top.score);
        const { outcome, alert } = this.policy.evaluate({
            condition: knowledge.condition,
            confidence,
            baseSeverity: knowledge.baseSeverity,
            treatment: knowledge.treatment,
        });
        const scan = scan_aggregate_1.Scan.create({
            fingerprint,
            modelName: classification.modelName,
            diagnosis: diagnosis_1.Diagnosis.create(knowledge.condition, confidence, rest.map((candidate) => ({
                label: candidate.label,
                confidence: candidate.score,
            }))),
            alert,
            outcome,
            // Treatment advice is only meaningful once a condition is actually named.
            treatment: outcome === 'PEST_DETECTED' ? knowledge.treatment : null,
            createdAt: new Date(),
        });
        await this.scans.save(scan);
        // Events are pulled after a successful save so nothing is announced that
        // was not persisted. With no bus wired up yet, logging is the subscriber.
        for (const event of scan.pullEvents()) {
            this.logger.warn({ event: event.name, ...event.payload }, 'Pest detected');
        }
        if (!knowledge.condition.taxonomyMatched) {
            this.logger.warn({ label: top.label, model: classification.modelName }, 'Model returned a label outside the curated taxonomy; fell back to heuristic parsing');
        }
        return {
            scan,
            fromCache: classification.fromCache,
            latencyMs: classification.latencyMs,
        };
    }
};
exports.IdentifyPestUseCase = IdentifyPestUseCase;
exports.IdentifyPestUseCase = IdentifyPestUseCase = IdentifyPestUseCase_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(pest_classifier_port_1.PEST_CLASSIFIER)),
    __param(1, (0, common_1.Inject)(scan_repository_1.SCAN_REPOSITORY)),
    __param(2, (0, common_1.Inject)(treatment_catalog_port_1.TREATMENT_CATALOG)),
    __param(3, (0, common_1.Inject)(app_config_1.APP_CONFIG)),
    __metadata("design:paramtypes", [Object, Object, Object, Object, nestjs_pino_1.PinoLogger])
], IdentifyPestUseCase);
//# sourceMappingURL=identify-pest.use-case.js.map