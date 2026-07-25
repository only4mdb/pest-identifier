"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ImageFingerprint = void 0;
const node_crypto_1 = require("node:crypto");
const domain_error_1 = require("../../../../shared/domain/domain-error");
const SHA256_HEX = /^[0-9a-f]{64}$/;
/**
 * Content hash of the uploaded image. This is the identity of "the same photo"
 * in this system: it is what makes the inference cache work, and what lets a
 * repeat upload be recognised without storing the bytes themselves.
 *
 * `node:crypto` is a platform primitive, not a framework dependency — hashing
 * is a pure function, so this stays inside the domain.
 */
class ImageFingerprint {
    value;
    constructor(value) {
        this.value = value;
    }
    static fromBytes(bytes) {
        if (bytes.length === 0) {
            throw new domain_error_1.InvalidInputError('EMPTY_IMAGE', 'The uploaded image contained no data.');
        }
        return new ImageFingerprint((0, node_crypto_1.createHash)('sha256').update(bytes).digest('hex'));
    }
    static fromString(value) {
        if (!SHA256_HEX.test(value)) {
            throw new domain_error_1.InvalidInputError('INVALID_FINGERPRINT', 'Image fingerprint must be a 64-character hex SHA-256 digest.', { value });
        }
        return new ImageFingerprint(value);
    }
    /** Short form for logs; the full digest stays in the payload. */
    get short() {
        return this.value.slice(0, 12);
    }
    toString() {
        return this.value;
    }
}
exports.ImageFingerprint = ImageFingerprint;
//# sourceMappingURL=image-fingerprint.js.map