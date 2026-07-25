import { Diagnosis } from '../../domain/diagnosis';
import { Scan } from '../../domain/scan.aggregate';
import { Alert } from '../../domain/value-objects/alert';
import { Confidence } from '../../domain/value-objects/confidence';
import { ImageFingerprint } from '../../domain/value-objects/image-fingerprint';
import { PlantCondition } from '../../domain/value-objects/plant-condition';
import { ScanId } from '../../domain/value-objects/scan-id';
import { type NewScanRow, type ScanRow } from './scan.schema';

/**
 * Translates between the Scan aggregate and its row representation. Its
 * existence is the reason the domain has no ORM decorators on it and can be
 * unit-tested without a database.
 */
export const ScanMapper = {
  toRow(scan: Scan): NewScanRow {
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

  toDomain(row: ScanRow): Scan {
    const condition = row.healthy
      ? PlantCondition.healthy(row.cropName, row.rawLabel, row.taxonomyMatched)
      : PlantCondition.diseased(
          row.cropName,
          row.conditionName ?? 'Unknown condition',
          row.rawLabel,
          row.taxonomyMatched,
        );

    return Scan.restore(ScanId.fromString(row.id), {
      fingerprint: ImageFingerprint.fromString(row.imageFingerprint),
      modelName: row.modelName,
      diagnosis: Diagnosis.create(
        condition,
        Confidence.of(row.confidence),
        row.alternatives,
      ),
      alert: Alert.restore({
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
