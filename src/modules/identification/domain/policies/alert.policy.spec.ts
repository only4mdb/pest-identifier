import { describe, expect, it } from 'vitest';

import { type TreatmentAdvice } from '../treatment';
import { Confidence } from '../value-objects/confidence';
import { PlantCondition } from '../value-objects/plant-condition';
import { AlertPolicy } from './alert.policy';

const policy = new AlertPolicy({
  detectionConfidence: 0.55,
  fullSeverityConfidence: 0.8,
});

const treatment: TreatmentAdvice = {
  summary: 'Test condition.',
  activeIngredients: ['chlorothalonil'],
  organicOptions: ['copper'],
  culturalControls: ['Remove affected leaves.'],
};

const diseased = PlantCondition.diseased(
  'Tomato',
  'Late Blight',
  'Tomato with Late Blight',
  true,
);
const healthy = PlantCondition.healthy('Tomato', 'Healthy Tomato Plant', true);

describe('AlertPolicy', () => {
  describe('confident healthy reading', () => {
    it('clears the plant without raising an alert', () => {
      const result = policy.evaluate({
        condition: healthy,
        confidence: Confidence.of(0.95),
        baseSeverity: 'NONE',
        treatment: null,
      });

      expect(result.outcome).toBe('HEALTHY');
      expect(result.alert.triggered).toBe(false);
      expect(result.alert.severity).toBe('NONE');
    });
  });

  describe('confident detection', () => {
    it('raises an alert at the condition’s full severity', () => {
      const result = policy.evaluate({
        condition: diseased,
        confidence: Confidence.of(0.93),
        baseSeverity: 'CRITICAL',
        treatment,
      });

      expect(result.outcome).toBe('PEST_DETECTED');
      expect(result.alert.triggered).toBe(true);
      expect(result.alert.severity).toBe('CRITICAL');
      expect(result.alert.message).toContain('Late Blight');
    });

    it('leads with cultural controls before chemical options', () => {
      const result = policy.evaluate({
        condition: diseased,
        confidence: Confidence.of(0.93),
        baseSeverity: 'HIGH',
        treatment,
      });

      expect(result.alert.recommendedActions[0]).toBe(
        'Remove affected leaves.',
      );
      expect(result.alert.recommendedActions.at(-1)).toMatch(
        /local regulations/i,
      );
    });
  });

  describe('detection in the uncertain band', () => {
    it('downgrades severity by one level', () => {
      const result = policy.evaluate({
        condition: diseased,
        confidence: Confidence.of(0.6),
        baseSeverity: 'CRITICAL',
        treatment,
      });

      expect(result.outcome).toBe('PEST_DETECTED');
      expect(result.alert.severity).toBe('HIGH');
    });

    it('never downgrades below LOW', () => {
      const result = policy.evaluate({
        condition: diseased,
        confidence: Confidence.of(0.6),
        baseSeverity: 'LOW',
        treatment,
      });

      expect(result.alert.severity).toBe('LOW');
    });
  });

  // The branch that matters most: a classifier always returns something, and
  // its top guess can be `Healthy ...` at low confidence. Reporting that as
  // healthy would tell a grower to stop looking at a plant that may be sick.
  describe('low confidence', () => {
    it('reports INCONCLUSIVE rather than healthy, even when the top label is healthy', () => {
      const result = policy.evaluate({
        condition: healthy,
        confidence: Confidence.of(0.2),
        baseSeverity: 'NONE',
        treatment: null,
      });

      expect(result.outcome).toBe('INCONCLUSIVE');
      expect(result.outcome).not.toBe('HEALTHY');
    });

    it('still raises a low-severity alert so the result is not read as silence', () => {
      const result = policy.evaluate({
        condition: healthy,
        confidence: Confidence.of(0.2),
        baseSeverity: 'NONE',
        treatment: null,
      });

      expect(result.alert.triggered).toBe(true);
      expect(result.alert.severity).toBe('LOW');
      expect(result.alert.message).toContain('NOT a clean bill of health');
      expect(result.alert.recommendedActions.length).toBeGreaterThan(0);
    });

    it('applies to low-confidence disease readings too', () => {
      const result = policy.evaluate({
        condition: diseased,
        confidence: Confidence.of(0.4),
        baseSeverity: 'CRITICAL',
        treatment,
      });

      expect(result.outcome).toBe('INCONCLUSIVE');
      expect(result.alert.severity).toBe('LOW');
    });
  });

  describe('conditions with no effective chemical control', () => {
    it('says so plainly instead of listing a chemical', () => {
      const result = policy.evaluate({
        condition: diseased,
        confidence: Confidence.of(0.9),
        baseSeverity: 'HIGH',
        treatment: {
          summary: 'An incurable virus.',
          activeIngredients: [],
          organicOptions: [],
          culturalControls: ['Remove and destroy infected plants.'],
        },
      });

      const actions = result.alert.recommendedActions.join(' ');
      expect(actions).toContain('No effective chemical control exists');
      // The regulatory line is for when a chemical was actually suggested;
      // emitting it here would imply one was.
      expect(actions).not.toMatch(/active ingredients commonly used/i);
      expect(actions).not.toMatch(/Confirm product choice/i);
    });

    it('qualifies chemicals that only treat a vector', () => {
      const result = policy.evaluate({
        condition: diseased,
        confidence: Confidence.of(0.9),
        baseSeverity: 'HIGH',
        treatment: {
          summary: 'Vector-borne.',
          activeIngredients: ['imidacloprid'],
          chemicalControlNote: 'targets the vector, not the disease',
          organicOptions: [],
          culturalControls: ['Remove infected plants.'],
        },
      });

      expect(result.alert.recommendedActions.join(' ')).toContain(
        'Chemical options (targets the vector, not the disease): imidacloprid.',
      );
    });
  });

  describe('detection with no curated treatment', () => {
    it('falls back to generic containment advice', () => {
      const result = policy.evaluate({
        condition: diseased,
        confidence: Confidence.of(0.9),
        baseSeverity: 'MODERATE',
        treatment: null,
      });

      expect(result.outcome).toBe('PEST_DETECTED');
      expect(result.alert.recommendedActions.join(' ')).toMatch(
        /extension service/i,
      );
    });
  });

  describe('threshold boundaries', () => {
    it('treats the detection threshold as inclusive', () => {
      const result = policy.evaluate({
        condition: healthy,
        confidence: Confidence.of(0.55),
        baseSeverity: 'NONE',
        treatment: null,
      });

      expect(result.outcome).toBe('HEALTHY');
    });

    it('treats the full-severity threshold as inclusive', () => {
      const result = policy.evaluate({
        condition: diseased,
        confidence: Confidence.of(0.8),
        baseSeverity: 'CRITICAL',
        treatment,
      });

      expect(result.alert.severity).toBe('CRITICAL');
    });
  });
});
