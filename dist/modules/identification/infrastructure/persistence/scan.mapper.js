"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ScanMapper = void 0;
const diagnosis_1 = require("../../domain/diagnosis");
const scan_aggregate_1 = require("../../domain/scan.aggregate");
const alert_1 = require("../../domain/value-objects/alert");
const confidence_1 = require("../../domain/value-objects/confidence");
const image_fingerprint_1 = require("../../domain/value-objects/image-fingerprint");
const plant_condition_1 = require("../../domain/value-objects/plant-condition");
const scan_id_1 = require("../../domain/value-objects/scan-id");
/**
 * Translates between the Scan aggregate and its row representation. Its
 * existence is the reason the domain has no ORM decorators on it and can be
 * unit-tested without a database.
 */
exports.ScanMapper = {
    toRow(scan) {
        const condition = scan.diagnosis.condition;
        return {
            id: scan.id.value,
            imageFingerprint: scan.fingerprint.value,
            modelName: scan.modelName,
            cropName: condition.crop,
            conditionName: condition.condition,
            healthy: condition.isHealthy,
            taxonomyMatched: condition.taxonomyMatched,
            rawLabel: condition.rawLabel,
            confidence: scan.diagnosis.confidence.value,
            alternatives: scan.diagnosis.alternatives.map((alternative) => ({
                label: alternative.label,
                confidence: alternative.confidence,
            })),
            outcome: scan.outcome,
            alertTriggered: scan.alert.triggered,
            alertSeverity: scan.alert.severity,
            alertMessage: scan.alert.message,
            recommendedActions: [...scan.alert.recommendedActions],
            treatment: scan.treatment,
            createdAt: scan.createdAt,
        };
    },
    toDomain(row) {
        const condition = row.healthy
            ? plant_condition_1.PlantCondition.healthy(row.cropName, row.rawLabel, row.taxonomyMatched)
            : plant_condition_1.PlantCondition.diseased(row.cropName, row.conditionName ?? 'Unknown condition', row.rawLabel, row.taxonomyMatched);
        return scan_aggregate_1.Scan.restore(scan_id_1.ScanId.fromString(row.id), {
            fingerprint: image_fingerprint_1.ImageFingerprint.fromString(row.imageFingerprint),
            modelName: row.modelName,
            diagnosis: diagnosis_1.Diagnosis.create(condition, confidence_1.Confidence.of(row.confidence), row.alternatives),
            alert: alert_1.Alert.restore({
                triggered: row.alertTriggered,
                severity: row.alertSeverity,
                message: row.alertMessage,
                recommendedActions: row.recommendedActions,
            }),
            outcome: row.outcome,
            treatment: row.treatment,
            createdAt: row.createdAt,
        });
    },
};
//# sourceMappingURL=scan.mapper.js.map