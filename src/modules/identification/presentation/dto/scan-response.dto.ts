import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import {
  type TreatmentAdvice,
  TREATMENT_DISCLAIMER,
} from '../../domain/treatment';
import { type Scan } from '../../domain/scan.aggregate';
import { SCAN_OUTCOMES, type ScanOutcome } from '../../domain/value-objects/alert';
import {
  SEVERITY_LEVELS,
  type SeverityLevel,
} from '../../domain/value-objects/severity';

class DiagnosisPayload {
  @ApiProperty({ example: 'Tomato' }) crop!: string;
  @ApiPropertyOptional({ example: 'Late Blight', nullable: true })
  condition!: string | null;
  @ApiProperty() healthy!: boolean;
  @ApiProperty({ example: 0.93 }) confidence!: number;
  @ApiProperty({ example: 93 }) confidencePercent!: number;
  @ApiProperty({ description: 'The model’s raw label, for traceability.' })
  rawLabel!: string;
  @ApiProperty({
    description:
      'False when the label was not in the curated taxonomy and was parsed heuristically.',
  })
  taxonomyMatched!: boolean;
  @ApiProperty({ type: 'array', items: { type: 'object' } })
  alternatives!: readonly { label: string; confidence: number }[];
}

class AlertPayload {
  @ApiProperty() triggered!: boolean;
  @ApiProperty({ enum: SEVERITY_LEVELS }) severity!: SeverityLevel;
  @ApiProperty() message!: string;
  @ApiProperty({ type: [String] }) recommendedActions!: readonly string[];
}

class TreatmentPayload {
  @ApiProperty() summary!: string;
  @ApiProperty({
    type: [String],
    description:
      'Empty when no effective chemical control exists for this condition.',
  })
  activeIngredients!: readonly string[];
  @ApiPropertyOptional({
    description:
      'Qualifies what the listed chemicals achieve, e.g. vector control rather than a cure.',
    nullable: true,
  })
  chemicalControlNote!: string | null;
  @ApiProperty({ type: [String] }) organicOptions!: readonly string[];
  @ApiProperty({ type: [String] }) culturalControls!: readonly string[];
  @ApiProperty() disclaimer!: string;
}

class ScanMetaPayload {
  @ApiProperty() model!: string;
  @ApiProperty({ description: 'True when served from the Redis cache.' })
  cached!: boolean;
  @ApiProperty() latencyMs!: number;
  @ApiProperty() imageFingerprint!: string;
}

export class ScanResponseDto {
  @ApiProperty({ format: 'uuid' }) id!: string;
  @ApiProperty({ format: 'date-time' }) createdAt!: string;
  @ApiProperty({ enum: SCAN_OUTCOMES }) outcome!: ScanOutcome;
  @ApiProperty({ type: DiagnosisPayload }) diagnosis!: DiagnosisPayload;
  @ApiProperty({ type: AlertPayload }) alert!: AlertPayload;
  @ApiPropertyOptional({ type: TreatmentPayload, nullable: true })
  treatment!: TreatmentPayload | null;
  @ApiPropertyOptional({ type: ScanMetaPayload })
  meta?: ScanMetaPayload;

  static from(
    scan: Scan,
    meta?: { cached: boolean; latencyMs: number },
  ): ScanResponseDto {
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

function toTreatmentPayload(
  treatment: TreatmentAdvice | null,
): TreatmentPayload | null {
  if (!treatment) return null;

  return {
    summary: treatment.summary,
    activeIngredients: treatment.activeIngredients,
    chemicalControlNote: treatment.chemicalControlNote ?? null,
    organicOptions: treatment.organicOptions,
    culturalControls: treatment.culturalControls,
    // Attached here rather than stored per-condition so it can never be
    // omitted from a response that recommends applying a chemical.
    disclaimer: TREATMENT_DISCLAIMER,
  };
}

export class ScanListResponseDto {
  @ApiProperty({ type: [ScanResponseDto] }) items!: ScanResponseDto[];
  @ApiPropertyOptional({ nullable: true }) nextCursor!: string | null;
}
