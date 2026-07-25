import { Module } from '@nestjs/common';
import { MulterModule } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';

import { APP_CONFIG, type AppConfig } from '../../shared/config/app-config';
import { GetScanUseCase } from './application/get-scan.use-case';
import { IdentifyPestUseCase } from './application/identify-pest.use-case';
import { ListScansUseCase } from './application/list-scans.use-case';
import { PEST_CLASSIFIER } from './domain/ports/pest-classifier.port';
import { SCAN_REPOSITORY } from './domain/ports/scan.repository';
import { TREATMENT_CATALOG } from './domain/ports/treatment-catalog.port';
import { pestClassifierProvider } from './infrastructure/classifier/classifier.provider';
import { HuggingFaceClassifier } from './infrastructure/classifier/huggingface.classifier';
import { StubClassifier } from './infrastructure/classifier/stub.classifier';
import { DrizzleScanRepository } from './infrastructure/persistence/drizzle-scan.repository';
import { StaticTreatmentCatalog } from './infrastructure/treatment/static-treatment.catalog';
import { IdentificationController } from './presentation/identification.controller';
import { ImageSourceResolver } from './presentation/image-source.resolver';

@Module({
  imports: [
    MulterModule.registerAsync({
      inject: [APP_CONFIG],
      useFactory: (config: AppConfig) => ({
        // Images are hashed, classified and discarded — they are never written
        // to disk, so memory storage is both simpler and the safer default.
        storage: memoryStorage(),
        limits: { fileSize: config.upload.maxBytes, files: 1 },
      }),
    }),
  ],
  controllers: [IdentificationController],
  providers: [
    IdentifyPestUseCase,
    GetScanUseCase,
    ListScansUseCase,
    ImageSourceResolver,

    // Concrete adapters, so the factory below can pick between them.
    HuggingFaceClassifier,
    StubClassifier,

    // Ports bound to adapters — the only place the two meet.
    pestClassifierProvider,
    { provide: SCAN_REPOSITORY, useClass: DrizzleScanRepository },
    { provide: TREATMENT_CATALOG, useClass: StaticTreatmentCatalog },
  ],
  exports: [PEST_CLASSIFIER],
})
export class IdentificationModule {}
