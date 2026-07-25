import { beforeEach, describe, expect, it, vi } from 'vitest';

import { testAppConfig } from '../../../shared/config/app-config.fixture';
import {
  type ClassificationResult,
  type ImageInput,
  type PestClassifierPort,
} from '../domain/ports/pest-classifier.port';
import {
  type ListScansOptions,
  type ScanPage,
  type ScanRepository,
} from '../domain/ports/scan.repository';
import { type Scan } from '../domain/scan.aggregate';
import { type ScanId } from '../domain/value-objects/scan-id';
import { StaticTreatmentCatalog } from '../infrastructure/treatment/static-treatment.catalog';
import { IdentifyPestUseCase } from './identify-pest.use-case';

/** A real 1x1 PNG, so ImageFingerprint and the resolver see genuine bytes. */
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64',
);

class InMemoryScanRepository implements ScanRepository {
  readonly saved: Scan[] = [];

  async save(scan: Scan): Promise<void> {
    this.saved.push(scan);
  }

  async findById(id: ScanId): Promise<Scan | null> {
    return this.saved.find((scan) => scan.id.value === id.value) ?? null;
  }

  async list(options: ListScansOptions): Promise<ScanPage> {
    return { items: this.saved.slice(0, options.limit), nextCursor: null };
  }
}

class FakeClassifier implements PestClassifierPort {
  calls = 0;

  constructor(private result: ClassificationResult) {}

  async classify(_image: ImageInput): Promise<ClassificationResult> {
    this.calls += 1;
    return this.result;
  }

  async isAvailable(): Promise<boolean> {
    return true;
  }

  setResult(result: ClassificationResult): void {
    this.result = result;
  }
}

const config = testAppConfig();

const logger = {
  setContext: vi.fn(),
  debug: vi.fn(),
  warn: vi.fn(),
  info: vi.fn(),
  error: vi.fn(),
};

function build(result: ClassificationResult) {
  const classifier = new FakeClassifier(result);
  const repository = new InMemoryScanRepository();
  const useCase = new IdentifyPestUseCase(
    classifier,
    repository,
    new StaticTreatmentCatalog(),
    config,
    // The use case only calls setContext/debug/warn on the logger.
    logger as never,
  );

  return { useCase, classifier, repository };
}

function classification(
  candidates: { label: string; score: number }[],
): ClassificationResult {
  return {
    modelName: 'test-model',
    candidates,
    fromCache: false,
    latencyMs: 1,
  };
}

describe('IdentifyPestUseCase', () => {
  beforeEach(() => vi.clearAllMocks());

  it('produces a full diagnosis, alert and treatment for a confident detection', async () => {
    const { useCase, repository } = build(
      classification([
        { label: 'Tomato with Late Blight', score: 0.93 },
        { label: 'Tomato with Early Blight', score: 0.04 },
      ]),
    );

    const { scan } = await useCase.execute({
      bytes: PNG,
      mimeType: 'image/png',
    });

    expect(scan.outcome).toBe('PEST_DETECTED');
    expect(scan.diagnosis.condition.crop).toBe('Tomato');
    expect(scan.diagnosis.condition.condition).toBe('Late Blight');
    expect(scan.alert.triggered).toBe(true);
    expect(scan.alert.severity).toBe('CRITICAL');
    expect(scan.treatment).not.toBeNull();
    expect(repository.saved).toHaveLength(1);
  });

  it('keeps runner-up candidates as alternatives', async () => {
    const { useCase } = build(
      classification([
        { label: 'Tomato with Late Blight', score: 0.6 },
        { label: 'Tomato with Early Blight', score: 0.3 },
        { label: 'Potato with Late Blight', score: 0.1 },
      ]),
    );

    const { scan } = await useCase.execute({
      bytes: PNG,
      mimeType: 'image/png',
    });

    expect(scan.diagnosis.alternatives).toHaveLength(2);
    expect(scan.diagnosis.alternatives[0]?.label).toBe(
      'Tomato with Early Blight',
    );
  });

  it('reports a healthy plant with no alert and no treatment', async () => {
    const { useCase } = build(
      classification([{ label: 'Healthy Tomato Plant', score: 0.97 }]),
    );

    const { scan } = await useCase.execute({
      bytes: PNG,
      mimeType: 'image/png',
    });

    expect(scan.outcome).toBe('HEALTHY');
    expect(scan.alert.triggered).toBe(false);
    expect(scan.treatment).toBeNull();
  });

  it('does not attach treatment advice to an inconclusive result', async () => {
    // Advising a pesticide off a reading too weak to name the condition would
    // be the wrong thing to put in front of a grower.
    const { useCase } = build(
      classification([{ label: 'Tomato with Late Blight', score: 0.31 }]),
    );

    const { scan } = await useCase.execute({
      bytes: PNG,
      mimeType: 'image/png',
    });

    expect(scan.outcome).toBe('INCONCLUSIVE');
    expect(scan.treatment).toBeNull();
    expect(scan.alert.triggered).toBe(true);
  });

  it('rejects an empty prediction list rather than inventing a diagnosis', async () => {
    const { useCase } = build(classification([]));

    await expect(
      useCase.execute({ bytes: PNG, mimeType: 'image/png' }),
    ).rejects.toThrow(/no predictions/i);
  });

  it('flags a diagnosis built from an unrecognised label', async () => {
    const { useCase } = build(
      classification([{ label: 'Tomato___Late_blight', score: 0.9 }]),
    );

    const { scan } = await useCase.execute({
      bytes: PNG,
      mimeType: 'image/png',
    });

    expect(scan.diagnosis.condition.taxonomyMatched).toBe(false);
    expect(scan.outcome).toBe('PEST_DETECTED');
  });

  it('derives the same fingerprint for identical bytes', async () => {
    const { useCase } = build(
      classification([{ label: 'Healthy Tomato Plant', score: 0.9 }]),
    );

    const first = await useCase.execute({ bytes: PNG, mimeType: 'image/png' });
    const second = await useCase.execute({ bytes: PNG, mimeType: 'image/png' });

    expect(first.scan.fingerprint.value).toBe(second.scan.fingerprint.value);
    // Distinct scans, same image identity — this is what the cache keys on.
    expect(first.scan.id.value).not.toBe(second.scan.id.value);
  });
});
