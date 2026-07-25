import { Injectable } from '@nestjs/common';

import {
  type ConditionKnowledge,
  type TreatmentCatalogPort,
} from '../../domain/ports/treatment-catalog.port';
import { PlantCondition } from '../../domain/value-objects/plant-condition';
import { type SeverityLevel } from '../../domain/value-objects/severity';
import { PLANT_TAXONOMY, type TaxonomyEntry } from './taxonomy.data';

/**
 * Severity assumed for a recognised-as-diseased but uncurated label. MODERATE
 * is the deliberate middle: NONE would suppress the alert entirely, CRITICAL
 * would cry wolf on every unfamiliar label.
 */
const UNKNOWN_CONDITION_SEVERITY: SeverityLevel = 'MODERATE';

/** Case- and spacing-insensitive lookup key. */
function normalise(label: string): string {
  return label.trim().toLowerCase().replace(/\s+/g, ' ');
}

const INDEX: ReadonlyMap<string, TaxonomyEntry> = new Map(
  Object.entries(PLANT_TAXONOMY).map(([label, entry]) => [
    normalise(label),
    entry,
  ]),
);

@Injectable()
export class StaticTreatmentCatalog implements TreatmentCatalogPort {
  resolve(label: string): ConditionKnowledge {
    const entry = INDEX.get(normalise(label));

    if (entry) {
      return {
        condition: entry.condition
          ? PlantCondition.diseased(entry.crop, entry.condition, label, true)
          : PlantCondition.healthy(entry.crop, label, true),
        baseSeverity: entry.baseSeverity,
        treatment: entry.treatment,
      };
    }

    return this.heuristic(label);
  }

  /**
   * Fallback for labels outside the curated taxonomy, which is what happens the
   * moment someone points INFERENCE_MODEL_NAME at a different model. The
   * service must keep working and stay honest about the downgrade rather than
   * throwing — so the result is flagged `taxonomyMatched: false` and carries no
   * invented treatment advice.
   *
   * Handles the two label conventions actually seen in the wild: this model's
   * prose form ("Tomato with Late Blight", "Healthy Tomato Plant") and the raw
   * PlantVillage form ("Tomato___Late_blight") used by most other fine-tunes.
   */
  private heuristic(label: string): ConditionKnowledge {
    const cleaned = label
      .replace(/_{2,}/g, ' | ')
      .replace(/_/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    const healthy = /\bhealthy\b/i.test(cleaned);

    let crop = 'Unknown plant';
    let condition = cleaned;

    if (cleaned.includes(' | ')) {
      // PlantVillage form: "Tomato | Late blight"
      const [rawCrop = '', rawCondition = ''] = cleaned.split(' | ', 2);
      crop = rawCrop.trim() || crop;
      condition = rawCondition.trim() || condition;
    } else if (/ with /i.test(cleaned)) {
      const [rawCrop = '', rawCondition = ''] = cleaned.split(/ with /i, 2);
      crop = rawCrop.trim() || crop;
      condition = rawCondition.trim() || condition;
    } else if (healthy) {
      crop =
        cleaned
          .replace(/\bhealthy\b/i, '')
          .replace(/\bplant\b/i, '')
          .replace(/\s+/g, ' ')
          .trim() || crop;
    }

    if (healthy) {
      return {
        condition: PlantCondition.healthy(crop, label, false),
        baseSeverity: 'NONE',
        treatment: null,
      };
    }

    return {
      condition: PlantCondition.diseased(crop, condition, label, false),
      baseSeverity: UNKNOWN_CONDITION_SEVERITY,
      // No curated advice exists for this label, and inventing some would be
      // worse than none. AlertPolicy falls back to generic containment steps.
      treatment: null,
    };
  }
}
