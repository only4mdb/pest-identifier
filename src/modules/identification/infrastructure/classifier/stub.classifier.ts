import { Inject, Injectable } from '@nestjs/common';

import { APP_CONFIG, type AppConfig } from '../../../../shared/config/app-config';
import {
  type ClassificationResult,
  type ImageInput,
  type PestClassifierPort,
} from '../../domain/ports/pest-classifier.port';
import { PLANT_TAXONOMY } from '../treatment/taxonomy.data';

const LABELS = Object.keys(PLANT_TAXONOMY);

/**
 * Offline classifier. Selected with INFERENCE_DRIVER=stub.
 *
 * This exists so the whole API can be run, explored and tested by someone who
 * has not signed up for anything and has no network — and so the test suite
 * never depends on a third party staying up. It is not a mock in the test-double
 * sense: it is a real adapter with a deterministic model behind it.
 *
 * Determinism comes from the image fingerprint, so the same image always yields
 * the same diagnosis, which is what makes cache behaviour observable end to end.
 */
@Injectable()
export class StubClassifier implements PestClassifierPort {
  constructor(@Inject(APP_CONFIG) private readonly config: AppConfig) {}

  async classify(image: ImageInput): Promise<ClassificationResult> {
    const digest = image.fingerprint.value;
    const startedAt = Date.now();

    // Simulate a little upstream latency so a cache hit is visibly faster.
    await new Promise((resolve) => setTimeout(resolve, 25));

    const pick = (offset: number): string => {
      const slice = digest.slice(offset, offset + 8);
      const index = Number.parseInt(slice, 16) % LABELS.length;
      return LABELS[index] ?? 'Healthy Tomato Plant';
    };

    // Spread scores across the confidence bands so every AlertPolicy branch —
    // healthy, detected, and inconclusive — is reachable from real requests.
    const topScore = 0.35 + (Number.parseInt(digest.slice(0, 4), 16) % 640) / 1000;

    const chosen = [pick(0), pick(8), pick(16)].filter(
      (label, index, all) => all.indexOf(label) === index,
    );

    const candidates = chosen
      .map((label, index) => ({
        label,
        score: Math.max(0.01, topScore - index * 0.15),
      }))
      .slice(0, this.config.inference.topK);

    return {
      modelName: `${this.config.inference.modelName} (stub)`,
      candidates,
      fromCache: false,
      latencyMs: Date.now() - startedAt,
    };
  }

  async isAvailable(): Promise<boolean> {
    return true;
  }
}
