"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.StaticTreatmentCatalog = void 0;
const common_1 = require("@nestjs/common");
const plant_condition_1 = require("../../domain/value-objects/plant-condition");
const taxonomy_data_1 = require("./taxonomy.data");
/**
 * Severity assumed for a recognised-as-diseased but uncurated label. MODERATE
 * is the deliberate middle: NONE would suppress the alert entirely, CRITICAL
 * would cry wolf on every unfamiliar label.
 */
const UNKNOWN_CONDITION_SEVERITY = 'MODERATE';
/** Case- and spacing-insensitive lookup key. */
function normalise(label) {
    return label.trim().toLowerCase().replace(/\s+/g, ' ');
}
const INDEX = new Map(Object.entries(taxonomy_data_1.PLANT_TAXONOMY).map(([label, entry]) => [
    normalise(label),
    entry,
]));
let StaticTreatmentCatalog = class StaticTreatmentCatalog {
    resolve(label) {
        const entry = INDEX.get(normalise(label));
        if (entry) {
            return {
                condition: entry.condition
                    ? plant_condition_1.PlantCondition.diseased(entry.crop, entry.condition, label, true)
                    : plant_condition_1.PlantCondition.healthy(entry.crop, label, true),
                baseSeverity: entry.baseSeverity,
                treatment: entry.treatment,
            };
        }
        return this.heuristic(label);
    }
    /**
     * Fallback for labels outside the curated taxonomy, which is what happens the
     * moment someone points INFERENCE_MODEL_NAME at a different model. The
     * service must keep working and stay honest about the downgrade rather than
     * throwing — so the result is flagged `taxonomyMatched: false` and carries no
     * invented treatment advice.
     *
     * Handles the two label conventions actually seen in the wild: this model's
     * prose form ("Tomato with Late Blight", "Healthy Tomato Plant") and the raw
     * PlantVillage form ("Tomato___Late_blight") used by most other fine-tunes.
     */
    heuristic(label) {
        const cleaned = label
            .replace(/_{2,}/g, ' | ')
            .replace(/_/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();
        const healthy = /\bhealthy\b/i.test(cleaned);
        let crop = 'Unknown plant';
        let condition = cleaned;
        if (cleaned.includes(' | ')) {
            // PlantVillage form: "Tomato | Late blight"
            const [rawCrop = '', rawCondition = ''] = cleaned.split(' | ', 2);
            crop = rawCrop.trim() || crop;
            condition = rawCondition.trim() || condition;
        }
        else if (/ with /i.test(cleaned)) {
            const [rawCrop = '', rawCondition = ''] = cleaned.split(/ with /i, 2);
            crop = rawCrop.trim() || crop;
            condition = rawCondition.trim() || condition;
        }
        else if (healthy) {
            crop =
                cleaned
                    .replace(/\bhealthy\b/i, '')
                    .replace(/\bplant\b/i, '')
                    .replace(/\s+/g, ' ')
                    .trim() || crop;
        }
        if (healthy) {
            return {
                condition: plant_condition_1.PlantCondition.healthy(crop, label, false),
                baseSeverity: 'NONE',
                treatment: null,
            };
        }
        return {
            condition: plant_condition_1.PlantCondition.diseased(crop, condition, label, false),
            baseSeverity: UNKNOWN_CONDITION_SEVERITY,
            // No curated advice exists for this label, and inventing some would be
            // worse than none. AlertPolicy falls back to generic containment steps.
            treatment: null,
        };
    }
};
exports.StaticTreatmentCatalog = StaticTreatmentCatalog;
exports.StaticTreatmentCatalog = StaticTreatmentCatalog = __decorate([
    (0, common_1.Injectable)()
], StaticTreatmentCatalog);
//# sourceMappingURL=static-treatment.catalog.js.map