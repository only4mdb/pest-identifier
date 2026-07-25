"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PestDetectedEvent = void 0;
class PestDetectedEvent {
    aggregateId;
    payload;
    name = 'identification.pest-detected';
    occurredAt = new Date();
    constructor(aggregateId, payload) {
        this.aggregateId = aggregateId;
        this.payload = payload;
    }
}
exports.PestDetectedEvent = PestDetectedEvent;
//# sourceMappingURL=pest-detected.event.js.map