import { type DomainEvent } from '../../../../shared/domain/domain-event';
import { type SeverityLevel } from '../value-objects/severity';

export class PestDetectedEvent implements DomainEvent {
  readonly name = 'identification.pest-detected';
  readonly occurredAt = new Date();

  constructor(
    readonly aggregateId: string,
    readonly payload: Readonly<{
      crop: string;
      condition: string;
      severity: SeverityLevel;
      confidence: number;
    }>,
  ) {}
}
