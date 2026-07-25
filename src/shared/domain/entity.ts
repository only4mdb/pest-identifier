import { type DomainEvent } from './domain-event';

export abstract class Entity<TId extends { toString(): string }> {
  protected constructor(readonly id: TId) {}

  equals(other?: Entity<TId> | null): boolean {
    if (!other) return false;
    if (other.constructor !== this.constructor) return false;
    return this.id.toString() === other.id.toString();
  }
}

/**
 * Aggregate roots record domain events instead of dispatching them, so the
 * domain never reaches out to a bus. The application layer pulls them after a
 * successful save and decides what to publish.
 */
export abstract class AggregateRoot<
  TId extends { toString(): string },
> extends Entity<TId> {
  private readonly events: DomainEvent[] = [];

  protected record(event: DomainEvent): void {
    this.events.push(event);
  }

  pullEvents(): readonly DomainEvent[] {
    const pulled = [...this.events];
    this.events.length = 0;
    return pulled;
  }
}
