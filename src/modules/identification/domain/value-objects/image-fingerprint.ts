import { createHash } from 'node:crypto';

import { InvalidInputError } from '../../../../shared/domain/domain-error';

const SHA256_HEX = /^[0-9a-f]{64}$/;

/**
 * Content hash of the uploaded image. This is the identity of "the same photo"
 * in this system: it is what makes the inference cache work, and what lets a
 * repeat upload be recognised without storing the bytes themselves.
 *
 * `node:crypto` is a platform primitive, not a framework dependency — hashing
 * is a pure function, so this stays inside the domain.
 */
export class ImageFingerprint {
  private constructor(readonly value: string) {}

  static fromBytes(bytes: Buffer): ImageFingerprint {
    if (bytes.length === 0) {
      throw new InvalidInputError(
        'EMPTY_IMAGE',
        'The uploaded image contained no data.',
      );
    }
    return new ImageFingerprint(
      createHash('sha256').update(bytes).digest('hex'),
    );
  }

  static fromString(value: string): ImageFingerprint {
    if (!SHA256_HEX.test(value)) {
      throw new InvalidInputError(
        'INVALID_FINGERPRINT',
        'Image fingerprint must be a 64-character hex SHA-256 digest.',
        { value },
      );
    }
    return new ImageFingerprint(value);
  }

  /** Short form for logs; the full digest stays in the payload. */
  get short(): string {
    return this.value.slice(0, 12);
  }

  toString(): string {
    return this.value;
  }
}
