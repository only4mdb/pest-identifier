import { describe, expect, it } from 'vitest';

import { StaticTreatmentCatalog } from './static-treatment.catalog';
import { PLANT_TAXONOMY } from './taxonomy.data';

const catalog = new StaticTreatmentCatalog();

describe('StaticTreatmentCatalog', () => {
  describe('curated labels', () => {
    it('resolves a disease label to crop, condition and treatment', () => {
      const result = catalog.resolve('Tomato with Late Blight');

      expect(result.condition.crop).toBe('Tomato');
      expect(result.condition.condition).toBe('Late Blight');
      expect(result.condition.isHealthy).toBe(false);
      expect(result.condition.taxonomyMatched).toBe(true);
      expect(result.baseSeverity).toBe('CRITICAL');
      expect(result.treatment?.activeIngredients).toContain('mancozeb');
    });

    it('resolves a healthy label with no treatment', () => {
      const result = catalog.resolve('Healthy Tomato Plant');

      expect(result.condition.isHealthy).toBe(true);
      expect(result.condition.condition).toBeNull();
      expect(result.baseSeverity).toBe('NONE');
      expect(result.treatment).toBeNull();
    });

    it('is insensitive to case and extra whitespace', () => {
      const result = catalog.resolve('  tomato   WITH   late blight ');

      expect(result.condition.condition).toBe('Late Blight');
      expect(result.condition.taxonomyMatched).toBe(true);
    });

    it('covers every label the default model can emit', () => {
      for (const label of Object.keys(PLANT_TAXONOMY)) {
        expect(catalog.resolve(label).condition.taxonomyMatched).toBe(true);
      }
    });

    it('records no chemical control for conditions that have none', () => {
      // Recommending a spray for an incurable virus would waste money and put
      // residue on food for no benefit.
      const virus = catalog.resolve('Tomato Mosaic Virus');
      expect(virus.treatment?.organicOptions).toHaveLength(0);
      expect(virus.treatment?.culturalControls.join(' ')).toMatch(/destroy/i);
    });
  });

  // Swapping INFERENCE_MODEL_NAME must degrade, not crash.
  describe('unknown labels', () => {
    it('parses the PlantVillage underscore convention', () => {
      const result = catalog.resolve('Tomato___Late_blight');

      expect(result.condition.crop).toBe('Tomato');
      expect(result.condition.condition).toBe('Late blight');
      expect(result.condition.taxonomyMatched).toBe(false);
      expect(result.treatment).toBeNull();
    });

    it('detects healthy in the underscore convention', () => {
      const result = catalog.resolve('Blueberry___healthy');

      expect(result.condition.isHealthy).toBe(true);
      expect(result.baseSeverity).toBe('NONE');
      expect(result.condition.taxonomyMatched).toBe(false);
    });

    it('assumes MODERATE severity for an unrecognised condition', () => {
      const result = catalog.resolve('Kiwi with Some Novel Blight');

      expect(result.condition.crop).toBe('Kiwi');
      expect(result.condition.condition).toBe('Some Novel Blight');
      expect(result.baseSeverity).toBe('MODERATE');
      expect(result.condition.taxonomyMatched).toBe(false);
    });

    it('still returns a usable result for a completely opaque label', () => {
      const result = catalog.resolve('class_17');

      expect(result.condition.taxonomyMatched).toBe(false);
      expect(result.condition.isHealthy).toBe(false);
      expect(result.condition.rawLabel).toBe('class_17');
    });

    it('preserves the raw label for traceability', () => {
      expect(catalog.resolve('Weird_Label').condition.rawLabel).toBe(
        'Weird_Label',
      );
    });
  });
});
