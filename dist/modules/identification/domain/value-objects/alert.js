"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Alert = exports.SCAN_OUTCOMES = void 0;
const value_object_1 = require("../../../../shared/domain/value-object");
exports.SCAN_OUTCOMES = [
    'HEALTHY',
    'PEST_DETECTED',
    'INCONCLUSIVE',
];
class Alert extends value_object_1.ValueObject {
    constructor(props) {
        super(props);
    }
    static raised(severity, message, recommendedActions) {
        return new Alert({
            triggered: true,
            severity,
            message,
            recommendedActions: Object.freeze([...recommendedActions]),
        });
    }
    static clear(message) {
        return new Alert({
            triggered: false,
            severity: 'NONE',
            message,
            recommendedActions: Object.freeze([]),
        });
    }
    static restore(props) {
        return new Alert({
            ...props,
            recommendedActions: Object.freeze([...props.recommendedActions]),
        });
    }
    get triggered() {
        return this.props.triggered;
    }
    get severity() {
        return this.props.severity;
    }
    get message() {
        return this.props.message;
    }
    get recommendedActions() {
        return this.props.recommendedActions;
    }
}
exports.Alert = Alert;
//# sourceMappingURL=alert.js.map