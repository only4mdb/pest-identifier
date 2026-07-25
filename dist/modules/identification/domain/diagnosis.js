"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Diagnosis = void 0;
const value_object_1 = require("../../../shared/domain/value-object");
class Diagnosis extends value_object_1.ValueObject {
    constructor(props) {
        super(props);
    }
    static create(condition, confidence, alternatives = []) {
        return new Diagnosis({
            condition,
            confidence,
            alternatives: Object.freeze([...alternatives]),
        });
    }
    get condition() {
        return this.props.condition;
    }
    get confidence() {
        return this.props.confidence;
    }
    get alternatives() {
        return this.props.alternatives;
    }
}
exports.Diagnosis = Diagnosis;
//# sourceMappingURL=diagnosis.js.map