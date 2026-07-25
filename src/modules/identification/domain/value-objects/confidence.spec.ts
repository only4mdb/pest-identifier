import { describe, expect, it } from 'vitest';

import { InvalidInputError } from '../../../../shared/domain/domain-error';
import { Confidence } from './confidence';

describe('Confidence', () => {
  it('accepts the full valid range including both bounds', () => {
    expect(Confidence.of(0).value).toBe(0);
    expect(Confidence.of(1).value).toBe(1);
    expect(Confidence.of(0.5).value).toBe(0.5);
  });

  it.each([-0.1, 1.1, Number.NaN, Number.POSITIVE_INFINITY])(
    'rejects %s',
    (value) => {
      expect(() => Confidence.of(value)).toThrow(InvalidInputError);
    },
  );

  it('rounds the percentage to one decimal place', () => {
    expect(Confidence.of(0.9327).percentage).toBe(93.3);
    expect(Confidence.of(1).percentage).toBe(100);
  });

  it('compares against thresholds inclusively at the boundary', () => {
    const confidence = Confidence.of(0.55);

    expect(confidence.isAtLeast(0.55)).toBe(true);
    expect(confidence.isBelow(0.55)).toBe(false);
    expect(confidence.isBelow(0.56)).toBe(true);
  });
});
