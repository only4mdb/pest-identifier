/**
 * Minimal value-object base: immutable props plus structural equality.
 * Deliberately small — value objects in this codebase earn their keep by
 * enforcing invariants in their factory methods, not by inheriting behaviour.
 */
export abstract class ValueObject<TProps extends object> {
  protected readonly props: Readonly<TProps>;

  protected constructor(props: TProps) {
    this.props = Object.freeze({ ...props });
  }

  equals(other?: ValueObject<TProps> | null): boolean {
    if (!other) return false;
    if (other.constructor !== this.constructor) return false;
    return JSON.stringify(this.props) === JSON.stringify(other.props);
  }
}
