"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.StubClassifier = void 0;
const common_1 = require("@nestjs/common");
const app_config_1 = require("../../../../shared/config/app-config");
const taxonomy_data_1 = require("../treatment/taxonomy.data");
const LABELS = Object.keys(taxonomy_data_1.PLANT_TAXONOMY);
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
let StubClassifier = class StubClassifier {
    config;
    constructor(config) {
        this.config = config;
    }
    async classify(image) {
        const digest = image.fingerprint.value;
        const startedAt = Date.now();
        // Simulate a little upstream latency so a cache hit is visibly faster.
        await new Promise((resolve) => setTimeout(resolve, 25));
        const pick = (offset) => {
            const slice = digest.slice(offset, offset + 8);
            const index = Number.parseInt(slice, 16) % LABELS.length;
            return LABELS[index] ?? 'Healthy Tomato Plant';
        };
        // Spread scores across the confidence bands so every AlertPolicy branch —
        // healthy, detected, and inconclusive — is reachable from real requests.
        const topScore = 0.35 + (Number.parseInt(digest.slice(0, 4), 16) % 640) / 1000;
        const chosen = [pick(0), pick(8), pick(16)].filter((label, index, all) => all.indexOf(label) === index);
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
    async isAvailable() {
        return true;
    }
};
exports.StubClassifier = StubClassifier;
exports.StubClassifier = StubClassifier = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(app_config_1.APP_CONFIG)),
    __metadata("design:paramtypes", [Object])
], StubClassifier);
//# sourceMappingURL=stub.classifier.js.map