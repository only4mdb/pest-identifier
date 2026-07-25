"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PlantCondition = void 0;
const value_object_1 = require("../../../../shared/domain/value-object");
class PlantCondition extends value_object_1.ValueObject {
    constructor(props) {
        super(props);
    }
    static healthy(crop, rawLabel, taxonomyMatched) {
        return new PlantCondition({
            crop,
            condition: null,
            healthy: true,
            rawLabel,
            taxonomyMatched,
        });
    }
    static diseased(crop, condition, rawLabel, taxonomyMatched) {
        return new PlantCondition({
            crop,
            condition,
            healthy: false,
            rawLabel,
            taxonomyMatched,
        });
    }
    get crop() {
        return this.props.crop;
    }
    get condition() {
        return this.props.condition;
    }
    get isHealthy() {
        return this.props.healthy;
    }
    get rawLabel() {
        return this.props.rawLabel;
    }
    get taxonomyMatched() {
        return this.props.taxonomyMatched;
    }
    describe() {
        return this.props.healthy
            ? `healthy ${this.props.crop}`
            : `${this.props.condition} on ${this.props.crop}`;
    }
}
exports.PlantCondition = PlantCondition;
//# sourceMappingURL=plant-condition.js.map