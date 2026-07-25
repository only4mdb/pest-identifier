import { ValueObject } from '../../../shared/domain/value-object';
import { type Confidence } from './value-objects/confidence';
import { type PlantCondition } from './value-objects/plant-condition';

export interface AlternativeDiagnosis {
  readonly label: string;
  readonly confidence: number;
}

interface DiagnosisProps {
  readonly condition: PlantCondition;
  readonly confidence: Confidence;
  /** Runner-up labels, kept so a user can see what else the model considered. */
  readonly alternatives: readonly AlternativeDiagnosis[];
}

export class Diagnosis extends ValueObject<DiagnosisProps> {
  private constructor(props: DiagnosisProps) {
    super(props);
  }

  static create(
    condition: PlantCondition,
    confidence: Confidence,
    alternatives: readonly AlternativeDiagnosis[] = [],
  ): Diagnosis {
    return new Diagnosis({
      condition,
      confidence,
      alternatives: Object.freeze([...alternatives]),
    });
  }

  get condition(): PlantCondition {
    return this.props.condition;
  }

  get confidence(): Confidence {
    return this.props.confidence;
  }

  get alternatives(): readonly AlternativeDiagnosis[] {
    return this.props.alternatives;
  }
}
