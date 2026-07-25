import { ValueObject } from '../../../../shared/domain/value-object';

interface PlantConditionProps {
  /** The crop the model believes it is looking at, e.g. "Tomato". */
  readonly crop: string;
  /** The condition, e.g. "Late Blight". `null` when the plant reads healthy. */
  readonly condition: string | null;
  readonly healthy: boolean;
  /** The raw model label, kept for traceability when a diagnosis is disputed. */
  readonly rawLabel: string;
  /**
   * False when the label was not in the curated taxonomy and had to be parsed
   * heuristically — surfaced to the caller so a swapped-in model producing
   * unfamiliar labels is visible rather than silently trusted.
   */
  readonly taxonomyMatched: boolean;
}

export class PlantCondition extends ValueObject<PlantConditionProps> {
  private constructor(props: PlantConditionProps) {
    super(props);
  }

  static healthy(
    crop: string,
    rawLabel: string,
    taxonomyMatched: boolean,
  ): PlantCondition {
    return new PlantCondition({
      crop,
      condition: null,
      healthy: true,
      rawLabel,
      taxonomyMatched,
    });
  }

  static diseased(
    crop: string,
    condition: string,
    rawLabel: string,
    taxonomyMatched: boolean,
  ): PlantCondition {
    return new PlantCondition({
      crop,
      condition,
      healthy: false,
      rawLabel,
      taxonomyMatched,
    });
  }

  get crop(): string {
    return this.props.crop;
  }

  get condition(): string | null {
    return this.props.condition;
  }

  get isHealthy(): boolean {
    return this.props.healthy;
  }

  get rawLabel(): string {
    return this.props.rawLabel;
  }

  get taxonomyMatched(): boolean {
    return this.props.taxonomyMatched;
  }

  describe(): string {
    return this.props.healthy
      ? `healthy ${this.props.crop}`
      : `${this.props.condition} on ${this.props.crop}`;
  }
}
