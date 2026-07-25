"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.IdentificationModule = void 0;
const common_1 = require("@nestjs/common");
const platform_express_1 = require("@nestjs/platform-express");
const multer_1 = require("multer");
const app_config_1 = require("../../shared/config/app-config");
const get_scan_use_case_1 = require("./application/get-scan.use-case");
const identify_pest_use_case_1 = require("./application/identify-pest.use-case");
const list_scans_use_case_1 = require("./application/list-scans.use-case");
const pest_classifier_port_1 = require("./domain/ports/pest-classifier.port");
const scan_repository_1 = require("./domain/ports/scan.repository");
const treatment_catalog_port_1 = require("./domain/ports/treatment-catalog.port");
const classifier_provider_1 = require("./infrastructure/classifier/classifier.provider");
const huggingface_classifier_1 = require("./infrastructure/classifier/huggingface.classifier");
const stub_classifier_1 = require("./infrastructure/classifier/stub.classifier");
const drizzle_scan_repository_1 = require("./infrastructure/persistence/drizzle-scan.repository");
const static_treatment_catalog_1 = require("./infrastructure/treatment/static-treatment.catalog");
const identification_controller_1 = require("./presentation/identification.controller");
const image_source_resolver_1 = require("./presentation/image-source.resolver");
let IdentificationModule = class IdentificationModule {
};
exports.IdentificationModule = IdentificationModule;
exports.IdentificationModule = IdentificationModule = __decorate([
    (0, common_1.Module)({
        imports: [
            platform_express_1.MulterModule.registerAsync({
                inject: [app_config_1.APP_CONFIG],
                useFactory: (config) => ({
                    // Images are hashed, classified and discarded — they are never written
                    // to disk, so memory storage is both simpler and the safer default.
                    storage: (0, multer_1.memoryStorage)(),
                    limits: { fileSize: config.upload.maxBytes, files: 1 },
                }),
            }),
        ],
        controllers: [identification_controller_1.IdentificationController],
        providers: [
            identify_pest_use_case_1.IdentifyPestUseCase,
            get_scan_use_case_1.GetScanUseCase,
            list_scans_use_case_1.ListScansUseCase,
            image_source_resolver_1.ImageSourceResolver,
            // Concrete adapters, so the factory below can pick between them.
            huggingface_classifier_1.HuggingFaceClassifier,
            stub_classifier_1.StubClassifier,
            // Ports bound to adapters — the only place the two meet.
            classifier_provider_1.pestClassifierProvider,
            { provide: scan_repository_1.SCAN_REPOSITORY, useClass: drizzle_scan_repository_1.DrizzleScanRepository },
            { provide: treatment_catalog_port_1.TREATMENT_CATALOG, useClass: static_treatment_catalog_1.StaticTreatmentCatalog },
        ],
        exports: [pest_classifier_port_1.PEST_CLASSIFIER],
    })
], IdentificationModule);
//# sourceMappingURL=identification.module.js.map