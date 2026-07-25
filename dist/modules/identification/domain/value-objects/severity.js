"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SEVERITY_LEVELS = void 0;
exports.severityRank = severityRank;
exports.downgradeSeverity = downgradeSeverity;
exports.isAtLeastSeverity = isAtLeastSeverity;
exports.SEVERITY_LEVELS = [
    'NONE',
    'LOW',
    'MODERATE',
    'HIGH',
    'CRITICAL',
];
const SEVERITY_RANK = {
    NONE: 0,
    LOW: 1,
    MODERATE: 2,
    HIGH: 3,
    CRITICAL: 4,
};
function severityRank(level) {
    return SEVERITY_RANK[level];
}
/**
 * Steps a severity down one level, never below LOW. Used when a condition is
 * detected but confidence sits in the uncertain band: the plant may well have
 * the condition, so we still alert, but we do not present a tentative reading
 * with the same urgency as a confident one.
 */
function downgradeSeverity(level) {
    const rank = Math.max(1, SEVERITY_RANK[level] - 1);
    return exports.SEVERITY_LEVELS[rank] ?? 'LOW';
}
function isAtLeastSeverity(level, minimum) {
    return SEVERITY_RANK[level] >= SEVERITY_RANK[minimum];
}
//# sourceMappingURL=severity.js.map