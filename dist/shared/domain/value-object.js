"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ValueObject = void 0;
/**
 * Minimal value-object base: immutable props plus structural equality.
 * Deliberately small — value objects in this codebase earn their keep by
 * enforcing invariants in their factory methods, not by inheriting behaviour.
 */
class ValueObject {
    props;
    constructor(props) {
        this.props = Object.freeze({ ...props });
    }
    equals(other) {
        if (!other)
            return false;
        if (other.constructor !== this.constructor)
            return false;
        return JSON.stringify(this.props) === JSON.stringify(other.props);
    }
}
exports.ValueObject = ValueObject;
//# sourceMappingURL=value-object.js.map