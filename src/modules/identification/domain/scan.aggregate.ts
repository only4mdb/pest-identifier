import { AggregateRoot } from '../../../shared/domain/entity';
import { type Diagnosis } from './diagnosis';
import { PestDetectedEvent } from './events/pest-detected.event';
import { type TreatmentAdvice } from './treatment';
import { type Alert, type ScanOutcome } from './value-objects/alert';
import { type ImageFingerprint } from './value-objects/image-fingerprint';
import { ScanId } from './value-objects/scan-id';

export interface ScanProps {
  readonly fingerprint: ImageFingerprint;
  readonly modelName: string;
  readonly diagnosis: Diagnosis;
  readonly alert: Alert;
  readonly outcome: ScanOutcome;
  readonly treatment: TreatmentAdvice | null;
  readonly createdAt: Date;
}

/**
 * A single identification request and its result. The aggregate is immutable
 * once created: a scan is a record of what the model said at a point in time,
 * so re-scanning produces a new Scan rather than mutating an old one.
 */
export class Scan extends AggregateRoot<ScanId> {
  private constructor(
    id: ScanId,
    private readonly props: ScanProps,
  ) {
    super(id);
  }

  /** Creates a new scan and records a domain event when a pest was found. */
  static create(props: ScanProps): Scan {
    const scan = new Scan(ScanId.generate(), props);

    if (props.outcome === 'PEST_DETECTED') {
      scan.record(
        new PestDetectedEvent(scan.id.value, {
          crop: props.diagnosis.condition.crop,
          condition: props.diagnosis.condition.condition ?? 'unknown',
          severity: props.alert.severity,
          confidence: props.diagnosis.confidence.value,
        }),
      );
    }

    return scan;
  }

  /** Rehydrates from storage without re-emitting events. */
  static restore(id: ScanId, props: ScanProps): Scan {
    return new Scan(id, props);
  }

  get fingerprint(): ImageFingerprint {
    return this.props.fingerprint;
  }

  get modelName(): string {
    return this.props.modelName;
  }

  get diagnosis(): Diagnosis {
    return this.props.diagnosis;
  }

  get alert(): Alert {
    return this.props.alert;
  }

  get outcome(): ScanOutcome {
    return this.props.outcome;
  }

  get treatment(): TreatmentAdvice | null {
    return this.props.treatment;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  get requiresAttention(): boolean {
    return this.props.alert.triggered;
  }
}
