"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ScanId = void 0;
const node_crypto_1 = require("node:crypto");
const domain_error_1 = require("../../../../shared/domain/domain-error");
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
class ScanId {
    value;
    constructor(value) {
        this.value = value;
    }
    static generate() {
        return new ScanId((0, node_crypto_1.randomUUID)());
    }
    static fromString(value) {
        if (!UUID_PATTERN.test(value)) {
            throw new domain_error_1.InvalidInputError('INVALID_SCAN_ID', `"${value}" is not a valid scan id.`, { value });
        }
        return new ScanId(value);
    }
    toString() {
        return this.value;
    }
}
exports.ScanId = ScanId;
//# sourceMappingURL=scan-id.js.map