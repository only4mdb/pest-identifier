import { type FactoryProvider, Logger } from '@nestjs/common';
import { PinoLogger } from 'nestjs-pino';

import { CACHE_PORT, type CachePort } from '../../../../shared/cache/cache.port';
import { APP_CONFIG, type AppConfig } from '../../../../shared/config/app-config';
import {
  PEST_CLASSIFIER,
  type PestClassifierPort,
} from '../../domain/ports/pest-classifier.port';
import { CachedClassifier } from './cached.classifier';
import { HuggingFaceClassifier } from './huggingface.classifier';
import { StubClassifier } from './stub.classifier';

/**
 * Resolves INFERENCE_DRIVER to a concrete adapter and wraps it in the cache.
 * The composition — which driver, whether it is cached — lives here alone; the
 * use case only ever sees a PestClassifierPort.
 */
export const pestClassifierProvider: FactoryProvider<PestClassifierPort> = {
  provide: PEST_CLASSIFIER,
  inject: [
    APP_CONFIG,
    CACHE_PORT,
    PinoLogger,
    HuggingFaceClassifier,
    StubClassifier,
  ],
  useFactory: (
    config: AppConfig,
    cache: CachePort,
    pinoLogger: PinoLogger,
    huggingFace: HuggingFaceClassifier,
    stub: StubClassifier,
  ): PestClassifierPort => {
    const logger = new Logger('ClassifierProvider');

    const driver: PestClassifierPort =
      config.inference.driver === 'huggingface' ? huggingFace : stub;

    logger.log(
      `Inference driver "${config.inference.driver}" -> ${config.inference.baseUrl}/${config.inference.modelName}`,
    );

    if (config.inference.driver === 'stub') {
      logger.warn(
        'Using the offline stub classifier. Diagnoses are deterministic fakes derived from the image hash, not real predictions. Set INFERENCE_DRIVER=huggingface for real results.',
      );
    }

    return new CachedClassifier(driver, cache, config, pinoLogger);
  },
};
