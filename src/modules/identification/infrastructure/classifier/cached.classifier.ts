import { Inject, Injectable } from '@nestjs/common';
import { PinoLogger } from 'nestjs-pino';

import { APP_CONFIG, type AppConfig } from '../../../../shared/config/app-config';
import { CACHE_PORT, type CachePort } from '../../../../shared/cache/cache.port';
import {
  type ClassificationCandidate,
  type ClassificationResult,
  type ImageInput,
  type PestClassifierPort,
} from '../../domain/ports/pest-classifier.port';

interface CachedPayload {
  readonly modelName: string;
  readonly candidates: readonly ClassificationCandidate[];
}

/**
 * Caching decorator over any PestClassifierPort.
 *
 * Implemented as a decorator rather than a call inside the use case so that the
 * application layer stays unaware caching exists — swapping the cache out, or
 * dropping it entirely, touches only the module wiring.
 *
 * On the hosted free tier this is a cost control before it is a latency
 * optimisation: the allowance is roughly $0.10/month, so re-classifying an
 * image the service has already seen is real money for no new information.
 */
@Injectable()
export class CachedClassifier implements PestClassifierPort {
  constructor(
    private readonly delegate: PestClassifierPort,
    @Inject(CACHE_PORT) private readonly cache: CachePort,
    @Inject(APP_CONFIG) private readonly config: AppConfig,
    private readonly logger: PinoLogger,
  ) {
    this.logger.setContext(CachedClassifier.name);
  }

  async classify(image: ImageInput): Promise<ClassificationResult> {
    const startedAt = Date.now();
    const key = this.cacheKey(image);

    const hit = await this.cache.get<CachedPayload>(key);
    if (hit) {
      this.logger.debug(
        { fingerprint: image.fingerprint.short },
        'Classification cache hit; skipping upstream call',
      );
      return {
        modelName: hit.modelName,
        candidates: hit.candidates,
        fromCache: true,
        latencyMs: Date.now() - startedAt,
      };
    }

    const result = await this.delegate.classify(image);

    await this.cache.set<CachedPayload>(
      key,
      { modelName: result.modelName, candidates: result.candidates },
      this.config.cache.ttlSeconds,
    );

    return result;
  }

  isAvailable(): Promise<boolean> {
    return this.delegate.isAvailable();
  }

  /**
   * The model name and topK are part of the key on purpose: changing either in
   * `.env` must not serve answers produced by the previous configuration, and
   * building that into the key means no cache flush is ever needed on a swap.
   */
  private cacheKey(image: ImageInput): string {
    const { modelName, topK } = this.config.inference;
    return `classification:${modelName}:${topK}:${image.fingerprint.value}`;
  }
}
