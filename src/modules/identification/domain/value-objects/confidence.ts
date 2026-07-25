import { InvalidInputError } from '../../../../shared/domain/domain-error';

/** A probability in [0, 1]. Exists so an out-of-range score cannot travel. */
export class Confidence {
  private constructor(readonly value: number) {}

  static of(value: number): Confidence {
    if (!Number.isFinite(value) || value < 0 || value > 1) {
      throw new InvalidInputError(
        'INVALID_CONFIDENCE',
        `Confidence must be a finite number between 0 and 1, received ${value}.`,
        { value },
      );
    }
    return new Confidence(value);
  }

  get percentage(): number {
    return Math.round(this.value * 1000) / 10;
  }

  isAtLeast(threshold: number): boolean {
    return this.value >= threshold;
  }

  isBelow(threshold: number): boolean {
    return this.value < threshold;
  }
}
