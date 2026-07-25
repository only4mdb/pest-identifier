"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Confidence = void 0;
const domain_error_1 = require("../../../../shared/domain/domain-error");
/** A probability in [0, 1]. Exists so an out-of-range score cannot travel. */
class Confidence {
    value;
    constructor(value) {
        this.value = value;
    }
    static of(value) {
        if (!Number.isFinite(value) || value < 0 || value > 1) {
            throw new domain_error_1.InvalidInputError('INVALID_CONFIDENCE', `Confidence must be a finite number between 0 and 1, received ${value}.`, { value });
        }
        return new Confidence(value);
    }
    get percentage() {
        return Math.round(this.value * 1000) / 10;
    }
    isAtLeast(threshold) {
        return this.value >= threshold;
    }
    isBelow(threshold) {
        return this.value < threshold;
    }
}
exports.Confidence = Confidence;
//# sourceMappingURL=confidence.js.map