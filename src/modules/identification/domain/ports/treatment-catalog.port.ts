import { type TreatmentAdvice } from '../treatment';
import { type PlantCondition } from '../value-objects/plant-condition';
import { type SeverityLevel } from '../value-objects/severity';

export const TREATMENT_CATALOG = Symbol('TreatmentCatalogPort');

export interface ConditionKnowledge {
  readonly condition: PlantCondition;
  /** Agronomic seriousness of the condition, independent of model confidence. */
  readonly baseSeverity: SeverityLevel;
  /** `null` for healthy plants and for unknown labels with no curated advice. */
  readonly treatment: TreatmentAdvice | null;
}

/**
 * Translates a model's raw label into domain vocabulary. This is the
 * anti-corruption boundary: the model's label format is an external detail
 * that must not leak into the domain, and swapping models must not require
 * changing domain code.
 */
export interface TreatmentCatalogPort {
  resolve(label: string): ConditionKnowledge;
}
