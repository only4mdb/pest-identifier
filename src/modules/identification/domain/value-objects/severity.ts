export const SEVERITY_LEVELS = [
  'NONE',
  'LOW',
  'MODERATE',
  'HIGH',
  'CRITICAL',
] as const;

export type SeverityLevel = (typeof SEVERITY_LEVELS)[number];

const SEVERITY_RANK: Record<SeverityLevel, number> = {
  NONE: 0,
  LOW: 1,
  MODERATE: 2,
  HIGH: 3,
  CRITICAL: 4,
};

export function severityRank(level: SeverityLevel): number {
  return SEVERITY_RANK[level];
}

/**
 * Steps a severity down one level, never below LOW. Used when a condition is
 * detected but confidence sits in the uncertain band: the plant may well have
 * the condition, so we still alert, but we do not present a tentative reading
 * with the same urgency as a confident one.
 */
export function downgradeSeverity(level: SeverityLevel): SeverityLevel {
  const rank = Math.max(1, SEVERITY_RANK[level] - 1);
  return SEVERITY_LEVELS[rank] ?? 'LOW';
}

export function isAtLeastSeverity(
  level: SeverityLevel,
  minimum: SeverityLevel,
): boolean {
  return SEVERITY_RANK[level] >= SEVERITY_RANK[minimum];
}
