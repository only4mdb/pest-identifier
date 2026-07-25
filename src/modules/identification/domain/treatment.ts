/**
 * Treatment guidance attached to a diagnosis.
 *
 * Note the mandatory disclaimer. Pesticide application is regulated, product
 * availability and legal rates vary by country, and misapplication causes real
 * harm to crops, applicators and pollinators. The API therefore never presents
 * a recommendation as an instruction.
 *
 * There is deliberately no pre-harvest-interval field. A PHI is a property of a
 * specific registered product at a specific rate, not of a disease, so
 * attaching one to a condition would be confident-sounding and wrong. The
 * disclaimer directs the user to the product label instead.
 */
export interface TreatmentAdvice {
  readonly summary: string;
  /**
   * Common active ingredients, not brand names — brands vary by market.
   * Empty means no effective chemical control exists, which is the honest
   * answer for the viruses, esca and citrus greening. It must stay empty rather
   * than carrying a "none available" string, so that consumers can branch on
   * length instead of parsing prose.
   */
  readonly activeIngredients: readonly string[];
  readonly organicOptions: readonly string[];
  /** Non-chemical measures; usually the correct first response. */
  readonly culturalControls: readonly string[];
  /**
   * Qualifies what the chemicals above actually achieve. Set where they treat
   * a vector rather than the disease itself — spraying for the psyllid does not
   * cure a citrus tree, and presenting it as a cure would be misleading.
   */
  readonly chemicalControlNote?: string;
}

export const TREATMENT_DISCLAIMER =
  'General guidance only, generated from an automated image classification. ' +
  'Confirm the diagnosis and any pesticide choice with a local agronomist or ' +
  'agricultural extension service before applying anything. Registered ' +
  'products, permitted rates and pre-harvest intervals differ by country and ' +
  'crop, and always take precedence over this advice.';
