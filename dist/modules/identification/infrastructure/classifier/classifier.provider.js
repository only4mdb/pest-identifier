"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.pestClassifierProvider = void 0;
const common_1 = require("@nestjs/common");
const nestjs_pino_1 = require("nestjs-pino");
const cache_port_1 = require("../../../../shared/cache/cache.port");
const app_config_1 = require("../../../../shared/config/app-config");
const pest_classifier_port_1 = require("../../domain/ports/pest-classifier.port");
const cached_classifier_1 = require("./cached.classifier");
const huggingface_classifier_1 = require("./huggingface.classifier");
const stub_classifier_1 = require("./stub.classifier");
/**
 * Resolves INFERENCE_DRIVER to a concrete adapter and wraps it in the cache.
 * The composition — which driver, whether it is cached — lives here alone; the
 * use case only ever sees a PestClassifierPort.
 */
exports.pestClassifierProvider = {
    provide: pest_classifier_port_1.PEST_CLASSIFIER,
    inject: [
        app_config_1.APP_CONFIG,
        cache_port_1.CACHE_PORT,
        nestjs_pino_1.PinoLogger,
        huggingface_classifier_1.HuggingFaceClassifier,
        stub_classifier_1.StubClassifier,
    ],
    useFactory: (config, cache, pinoLogger, huggingFace, stub) => {
        const logger = new common_1.Logger('ClassifierProvider');
        const driver = config.inference.driver === 'huggingface' ? huggingFace : stub;
        logger.log(`Inference driver "${config.inference.driver}" -> ${config.inference.baseUrl}/${config.inference.modelName}`);
        if (config.inference.driver === 'stub') {
            logger.warn('Using the offline stub classifier. Diagnoses are deterministic fakes derived from the image hash, not real predictions. Set INFERENCE_DRIVER=huggingface for real results.');
        }
        return new cached_classifier_1.CachedClassifier(driver, cache, config, pinoLogger);
    },
};
//# sourceMappingURL=classifier.provider.js.map