"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Scan = void 0;
const entity_1 = require("../../../shared/domain/entity");
const pest_detected_event_1 = require("./events/pest-detected.event");
const scan_id_1 = require("./value-objects/scan-id");
/**
 * A single identification request and its result. The aggregate is immutable
 * once created: a scan is a record of what the model said at a point in time,
 * so re-scanning produces a new Scan rather than mutating an old one.
 */
class Scan extends entity_1.AggregateRoot {
    props;
    constructor(id, props) {
        super(id);
        this.props = props;
    }
    /** Creates a new scan and records a domain event when a pest was found. */
    static create(props) {
        const scan = new Scan(scan_id_1.ScanId.generate(), props);
        if (props.outcome === 'PEST_DETECTED') {
            scan.record(new pest_detected_event_1.PestDetectedEvent(scan.id.value, {
                crop: props.diagnosis.condition.crop,
                condition: props.diagnosis.condition.condition ?? 'unknown',
                severity: props.alert.severity,
                confidence: props.diagnosis.confidence.value,
            }));
        }
        return scan;
    }
    /** Rehydrates from storage without re-emitting events. */
    static restore(id, props) {
        return new Scan(id, props);
    }
    get fingerprint() {
        return this.props.fingerprint;
    }
    get modelName() {
        return this.props.modelName;
    }
    get diagnosis() {
        return this.props.diagnosis;
    }
    get alert() {
        return this.props.alert;
    }
    get outcome() {
        return this.props.outcome;
    }
    get treatment() {
        return this.props.treatment;
    }
    get createdAt() {
        return this.props.createdAt;
    }
    get requiresAttention() {
        return this.props.alert.triggered;
    }
}
exports.Scan = Scan;
//# sourceMappingURL=scan.aggregate.js.map