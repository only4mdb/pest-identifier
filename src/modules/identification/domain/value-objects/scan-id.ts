import { randomUUID } from 'node:crypto';

import { InvalidInputError } from '../../../../shared/domain/domain-error';

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export class ScanId {
  private constructor(readonly value: string) {}

  static generate(): ScanId {
    return new ScanId(randomUUID());
  }

  static fromString(value: string): ScanId {
    if (!UUID_PATTERN.test(value)) {
      throw new InvalidInputError(
        'INVALID_SCAN_ID',
        `"${value}" is not a valid scan id.`,
        { value },
      );
    }
    return new ScanId(value);
  }

  toString(): string {
    return this.value;
  }
}
