import { ValueObject } from '../../../../shared/domain/value-object';
import { type SeverityLevel } from './severity';

export const SCAN_OUTCOMES = [
  'HEALTHY',
  'PEST_DETECTED',
  'INCONCLUSIVE',
] as const;

export type ScanOutcome = (typeof SCAN_OUTCOMES)[number];

interface AlertProps {
  readonly triggered: boolean;
  readonly severity: SeverityLevel;
  readonly message: string;
  readonly recommendedActions: readonly string[];
}

export class Alert extends ValueObject<AlertProps> {
  private constructor(props: AlertProps) {
    super(props);
  }

  static raised(
    severity: SeverityLevel,
    message: string,
    recommendedActions: readonly string[],
  ): Alert {
    return new Alert({
      triggered: true,
      severity,
      message,
      recommendedActions: Object.freeze([...recommendedActions]),
    });
  }

  static clear(message: string): Alert {
    return new Alert({
      triggered: false,
      severity: 'NONE',
      message,
      recommendedActions: Object.freeze([]),
    });
  }

  static restore(props: AlertProps): Alert {
    return new Alert({
      ...props,
      recommendedActions: Object.freeze([...props.recommendedActions]),
    });
  }

  get triggered(): boolean {
    return this.props.triggered;
  }

  get severity(): SeverityLevel {
    return this.props.severity;
  }

  get message(): string {
    return this.props.message;
  }

  get recommendedActions(): readonly string[] {
    return this.props.recommendedActions;
  }
}
