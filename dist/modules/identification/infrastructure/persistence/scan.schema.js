"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.scans = void 0;
const pg_core_1 = require("drizzle-orm/pg-core");
/**
 * Tables live with the bounded context that owns them rather than in a global
 * schema file; drizzle.config.ts picks them up by glob. The row shape is
 * deliberately not the aggregate — ScanMapper translates between them, which is
 * what keeps persistence concerns out of the domain.
 *
 * Image bytes are never stored. The fingerprint is enough to recognise a repeat
 * upload, and not holding users' photos is the better default.
 */
exports.scans = (0, pg_core_1.pgTable)('scans', {
    id: (0, pg_core_1.uuid)('id').primaryKey(),
    imageFingerprint: (0, pg_core_1.varchar)('image_fingerprint', { length: 64 }).notNull(),
    modelName: (0, pg_core_1.text)('model_name').notNull(),
    cropName: (0, pg_core_1.text)('crop_name').notNull(),
    conditionName: (0, pg_core_1.text)('condition_name'),
    healthy: (0, pg_core_1.boolean)('healthy').notNull(),
    taxonomyMatched: (0, pg_core_1.boolean)('taxonomy_matched').notNull(),
    rawLabel: (0, pg_core_1.text)('raw_label').notNull(),
    confidence: (0, pg_core_1.doublePrecision)('confidence').notNull(),
    alternatives: (0, pg_core_1.jsonb)('alternatives')
        .$type()
        .notNull()
        .default([]),
    outcome: (0, pg_core_1.text)('outcome').$type().notNull(),
    alertTriggered: (0, pg_core_1.boolean)('alert_triggered').notNull(),
    alertSeverity: (0, pg_core_1.text)('alert_severity').$type().notNull(),
    alertMessage: (0, pg_core_1.text)('alert_message').notNull(),
    recommendedActions: (0, pg_core_1.jsonb)('recommended_actions')
        .$type()
        .notNull()
        .default([]),
    treatment: (0, pg_core_1.jsonb)('treatment').$type(),
    createdAt: (0, pg_core_1.timestamp)('created_at', { withTimezone: true })
        .notNull()
        .defaultNow(),
}, (table) => [
    // Matches the keyset pagination order in DrizzleScanRepository.list().
    (0, pg_core_1.index)('scans_created_at_id_idx').on(table.createdAt, table.id),
    (0, pg_core_1.index)('scans_fingerprint_idx').on(table.imageFingerprint),
]);
//# sourceMappingURL=scan.schema.js.map