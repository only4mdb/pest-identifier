import {
  boolean,
  doublePrecision,
  index,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';

import { type TreatmentAdvice } from '../../domain/treatment';
import { type ScanOutcome } from '../../domain/value-objects/alert';
import { type SeverityLevel } from '../../domain/value-objects/severity';

interface AlternativeRow {
  label: string;
  confidence: number;
}

/**
 * Tables live with the bounded context that owns them rather than in a global
 * schema file; drizzle.config.ts picks them up by glob. The row shape is
 * deliberately not the aggregate — ScanMapper translates between them, which is
 * what keeps persistence concerns out of the domain.
 *
 * Image bytes are never stored. The fingerprint is enough to recognise a repeat
 * upload, and not holding users' photos is the better default.
 */
export const scans = pgTable(
  'scans',
  {
    id: uuid('id').primaryKey(),
    imageFingerprint: varchar('image_fingerprint', { length: 64 }).notNull(),
    modelName: text('model_name').notNull(),

    cropName: text('crop_name').notNull(),
    conditionName: text('condition_name'),
    healthy: boolean('healthy').notNull(),
    taxonomyMatched: boolean('taxonomy_matched').notNull(),
    rawLabel: text('raw_label').notNull(),
    confidence: doublePrecision('confidence').notNull(),
    alternatives: jsonb('alternatives')
      .$type<AlternativeRow[]>()
      .notNull()
      .default([]),

    outcome: text('outcome').$type<ScanOutcome>().notNull(),
    alertTriggered: boolean('alert_triggered').notNull(),
    alertSeverity: text('alert_severity').$type<SeverityLevel>().notNull(),
    alertMessage: text('alert_message').notNull(),
    recommendedActions: jsonb('recommended_actions')
      .$type<string[]>()
      .notNull()
      .default([]),

    treatment: jsonb('treatment').$type<TreatmentAdvice | null>(),

    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    // Matches the keyset pagination order in DrizzleScanRepository.list().
    index('scans_created_at_id_idx').on(table.createdAt, table.id),
    index('scans_fingerprint_idx').on(table.imageFingerprint),
  ],
);

export type ScanRow = typeof scans.$inferSelect;
export type NewScanRow = typeof scans.$inferInsert;
export type { AlternativeRow };
