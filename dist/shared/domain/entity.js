"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AggregateRoot = exports.Entity = void 0;
class Entity {
    id;
    constructor(id) {
        this.id = id;
    }
    equals(other) {
        if (!other)
            return false;
        if (other.constructor !== this.constructor)
            return false;
        return this.id.toString() === other.id.toString();
    }
}
exports.Entity = Entity;
/**
 * Aggregate roots record domain events instead of dispatching them, so the
 * domain never reaches out to a bus. The application layer pulls them after a
 * successful save and decides what to publish.
 */
class AggregateRoot extends Entity {
    events = [];
    record(event) {
        this.events.push(event);
    }
    pullEvents() {
        const pulled = [...this.events];
        this.events.length = 0;
        return pulled;
    }
}
exports.AggregateRoot = AggregateRoot;
//# sourceMappingURL=entity.js.map