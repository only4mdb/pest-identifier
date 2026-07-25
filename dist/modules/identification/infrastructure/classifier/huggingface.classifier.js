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
var HuggingFaceClassifier_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.HuggingFaceClassifier = void 0;
const common_1 = require("@nestjs/common");
const nestjs_pino_1 = require("nestjs-pino");
const app_config_1 = require("../../../../shared/config/app-config");
const domain_error_1 = require("../../../../shared/domain/domain-error");
/** Retried: the model is spinning up, rate limited, or the provider blipped. */
const RETRYABLE_STATUSES = new Set([408, 429, 500, 502, 503, 504]);
let HuggingFaceClassifier = HuggingFaceClassifier_1 = class HuggingFaceClassifier {
    config;
    logger;
    constructor(config, logger) {
        this.config = config;
        this.logger = logger;
        this.logger.setContext(HuggingFaceClassifier_1.name);
    }
    async classify(image) {
        const startedAt = Date.now();
        const predictions = await this.requestWithRetries(image);
        const candidates = predictions
            .filter((prediction) => typeof prediction?.label === 'string' &&
            Number.isFinite(prediction?.score))
            .map((prediction) => ({
            label: prediction.label,
            // Providers occasionally return values a hair outside [0,1]; clamp so a
            // float artefact cannot trip the Confidence invariant.
            score: Math.min(1, Math.max(0, prediction.score)),
        }))
            .sort((a, b) => b.score - a.score);
        return {
            modelName: this.config.inference.modelName,
            candidates,
            fromCache: false,
            latencyMs: Date.now() - startedAt,
        };
    }
    async isAvailable() {
        try {
            // A 1x1 GIF is the cheapest possible probe that still exercises auth,
            // routing and model availability.
            const probe = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64');
            await this.post(probe, 1);
            return true;
        }
        catch {
            return false;
        }
    }
    async requestWithRetries(image) {
        const { maxRetries } = this.config.inference;
        let lastError;
        for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
            try {
                return await this.post(image.bytes, this.config.inference.topK);
            }
            catch (error) {
                lastError = error;
                const retryable = error instanceof domain_error_1.UpstreamServiceError &&
                    error.context['retryable'] === true;
                if (!retryable || attempt === maxRetries)
                    break;
                // Exponential backoff. Cold models on the hosted API commonly need a
                // few seconds to load on the first request after idling.
                const delayMs = 1_000 * 2 ** attempt;
                this.logger.warn({ attempt: attempt + 1, delayMs, fingerprint: image.fingerprint.short }, 'Inference call failed; retrying');
                await new Promise((resolve) => setTimeout(resolve, delayMs));
            }
        }
        throw lastError;
    }
    async post(bytes, topK) {
        const { baseUrl, modelName, apiToken, timeoutMs } = this.config.inference;
        const url = `${baseUrl}/${modelName}`;
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), timeoutMs);
        let response;
        try {
            response = await fetch(url, {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${apiToken}`,
                    'Content-Type': 'application/json',
                },
                // A raw binary body is only accepted when no `parameters` are sent, and
                // we need `top_k` to return alternative diagnoses — so base64 JSON it is.
                body: JSON.stringify({
                    inputs: bytes.toString('base64'),
                    parameters: { top_k: topK },
                }),
                signal: controller.signal,
            });
        }
        catch (error) {
            const aborted = error instanceof Error && error.name === 'AbortError';
            throw new domain_error_1.UpstreamServiceError('huggingface', aborted
                ? `Inference request timed out after ${timeoutMs}ms.`
                : `Could not reach the inference endpoint at ${url}.`, { retryable: true, cause: error.message });
        }
        finally {
            clearTimeout(timeout);
        }
        if (!response.ok) {
            throw await this.toUpstreamError(response, url);
        }
        const payload = await response.json();
        if (!Array.isArray(payload)) {
            throw new domain_error_1.UpstreamServiceError('huggingface', 'Inference endpoint returned an unexpected response shape; expected an array of predictions.', { retryable: false, received: typeof payload });
        }
        return payload;
    }
    async toUpstreamError(response, url) {
        const body = await response.text().catch(() => '');
        const retryable = RETRYABLE_STATUSES.has(response.status);
        const snippet = body.slice(0, 300);
        // These two are the failures people actually hit, so name the fix rather
        // than echoing a bare status code.
        if (response.status === 401 || response.status === 403) {
            return new domain_error_1.UpstreamServiceError('huggingface', 'Inference provider rejected the credentials. Check HF_API_TOKEN is set to a valid ' +
                'fine-grained token with the "Make calls to Inference Providers" permission.', { retryable: false, status: response.status });
        }
        if (response.status === 404) {
            return new domain_error_1.UpstreamServiceError('huggingface', `Model not found at ${url}. Confirm INFERENCE_MODEL_NAME exists and is servable ` +
                '(its Hub API entry should report inference: "warm"), and that INFERENCE_BASE_URL ' +
                'points at https://router.huggingface.co/hf-inference/models — the old ' +
                'api-inference.huggingface.co host has been retired.', { retryable: false, status: response.status });
        }
        return new domain_error_1.UpstreamServiceError('huggingface', `Inference request failed with status ${response.status}.`, { retryable, status: response.status, body: snippet });
    }
};
exports.HuggingFaceClassifier = HuggingFaceClassifier;
exports.HuggingFaceClassifier = HuggingFaceClassifier = HuggingFaceClassifier_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(app_config_1.APP_CONFIG)),
    __metadata("design:paramtypes", [Object, nestjs_pino_1.PinoLogger])
], HuggingFaceClassifier);
//# sourceMappingURL=huggingface.classifier.js.map