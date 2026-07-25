import { Inject, Injectable } from '@nestjs/common';
import { PinoLogger } from 'nestjs-pino';

import { APP_CONFIG, type AppConfig } from '../../../shared/config/app-config';
import { InvalidInputError } from '../../../shared/domain/domain-error';
import { Diagnosis } from '../domain/diagnosis';
import { AlertPolicy } from '../domain/policies/alert.policy';
import {
  PEST_CLASSIFIER,
  type PestClassifierPort,
} from '../domain/ports/pest-classifier.port';
import {
  SCAN_REPOSITORY,
  type ScanRepository,
} from '../domain/ports/scan.repository';
import {
  TREATMENT_CATALOG,
  type TreatmentCatalogPort,
} from '../domain/ports/treatment-catalog.port';
import { Scan } from '../domain/scan.aggregate';
import { Confidence } from '../domain/value-objects/confidence';
import { ImageFingerprint } from '../domain/value-objects/image-fingerprint';

export interface IdentifyPestCommand {
  readonly bytes: Buffer;
  readonly mimeType: string;
}

export interface IdentifyPestResult {
  readonly scan: Scan;
  readonly fromCache: boolean;
  readonly latencyMs: number;
}

@Injectable()
export class IdentifyPestUseCase {
  private readonly policy: AlertPolicy;

  constructor(
    @Inject(PEST_CLASSIFIER) private readonly classifier: PestClassifierPort,
    @Inject(SCAN_REPOSITORY) private readonly scans: ScanRepository,
    @Inject(TREATMENT_CATALOG) private readonly catalog: TreatmentCatalogPort,
    // Read only here to build the policy, so it is not kept as a field.
    @Inject(APP_CONFIG) config: AppConfig,
    private readonly logger: PinoLogger,
  ) {
    this.logger.setContext(IdentifyPestUseCase.name);
    this.policy = new AlertPolicy({
      detectionConfidence: config.diagnosis.confidenceThreshold,
      fullSeverityConfidence: config.diagnosis.highSeverityThreshold,
    });
  }

  async execute(command: IdentifyPestCommand): Promise<IdentifyPestResult> {
    const fingerprint = ImageFingerprint.fromBytes(command.bytes);

    this.logger.debug(
      { fingerprint: fingerprint.short, bytes: command.bytes.length },
      'Classifying image',
    );

    const classification = await this.classifier.classify({
      bytes: command.bytes,
      mimeType: command.mimeType,
      fingerprint,
    });

    const [top, ...rest] = classification.candidates;

    if (!top) {
      throw new InvalidInputError(
        'NO_PREDICTION',
        'The model returned no predictions for this image. It may not be a photo of a plant.',
        { fingerprint: fingerprint.value },
      );
    }

    const knowledge = this.catalog.resolve(top.label);
    const confidence = Confidence.of(top.score);

    const { outcome, alert } = this.policy.evaluate({
      condition: knowledge.condition,
      confidence,
      baseSeverity: knowledge.baseSeverity,
      treatment: knowledge.treatment,
    });

    const scan = Scan.create({
      fingerprint,
      modelName: classification.modelName,
      diagnosis: Diagnosis.create(
        knowledge.condition,
        confidence,
        rest.map((candidate) => ({
          label: candidate.label,
          confidence: candidate.score,
        })),
      ),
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
      this.logger.warn(
        { label: top.label, model: classification.modelName },
        'Model returned a label outside the curated taxonomy; fell back to heuristic parsing',
      );
    }

    return {
      scan,
      fromCache: classification.fromCache,
      latencyMs: classification.latencyMs,
    };
  }
}
