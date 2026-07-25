"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AlertPolicy = void 0;
const alert_1 = require("../value-objects/alert");
const severity_1 = require("../value-objects/severity");
/**
 * Turns a raw classification into a decision a grower can act on.
 *
 * The rule that matters most is the third branch. A classifier will always
 * return *something*, and its top label can be `Healthy …` at 20% confidence.
 * Reporting that as "your plant is fine" is the expensive failure in this
 * domain: the grower stops looking, and an infection that was treatable
 * spreads. So low confidence is its own outcome — INCONCLUSIVE — and it still
 * raises a (low) alert asking for a better photo. Silence is never the answer
 * to uncertainty here.
 */
class AlertPolicy {
    thresholds;
    constructor(thresholds) {
        this.thresholds = thresholds;
    }
    evaluate(input) {
        const { condition, confidence, baseSeverity, treatment } = input;
        if (confidence.isBelow(this.thresholds.detectionConfidence)) {
            return {
                outcome: 'INCONCLUSIVE',
                alert: alert_1.Alert.raised('LOW', this.inconclusiveMessage(confidence), [
                    'Retake the photo in bright, indirect daylight.',
                    'Fill the frame with a single affected leaf, in focus.',
                    'Avoid shadows, flash glare and busy backgrounds.',
                    'If symptoms are visible to you, treat this scan as unresolved and inspect the plant directly.',
                ]),
            };
        }
        if (condition.isHealthy) {
            return {
                outcome: 'HEALTHY',
                alert: alert_1.Alert.clear(`No pest or disease detected on ${condition.crop} ` +
                    `(${confidence.percentage}% confidence).`),
            };
        }
        const severity = this.severityFor(baseSeverity, confidence);
        return {
            outcome: 'PEST_DETECTED',
            alert: alert_1.Alert.raised(severity, `${condition.condition} detected on ${condition.crop} ` +
                `(${confidence.percentage}% confidence).`, this.actionsFor(treatment)),
        };
    }
    /**
     * Severity is the condition's agronomic seriousness, tempered by how sure we
     * are. A confident reading reports the condition's full severity; a reading
     * in the uncertain band reports one level lower, so an operator triaging by
     * severity is not pulled to a maybe ahead of a certainty.
     */
    severityFor(baseSeverity, confidence) {
        return confidence.isAtLeast(this.thresholds.fullSeverityConfidence)
            ? baseSeverity
            : (0, severity_1.downgradeSeverity)(baseSeverity);
    }
    actionsFor(treatment) {
        if (!treatment) {
            return [
                'Isolate the affected plant to limit spread.',
                'Remove and destroy visibly affected foliage.',
                'Confirm the diagnosis with a local agricultural extension service before treating.',
            ];
        }
        // Cultural controls lead deliberately: they are cheaper, carry no residue
        // risk, and are often sufficient on their own.
        const actions = [...treatment.culturalControls];
        if (treatment.organicOptions.length > 0) {
            actions.push(`Lower-impact options: ${treatment.organicOptions.join(', ')}.`);
        }
        if (treatment.activeIngredients.length === 0) {
            // Saying so plainly matters: it stops someone spraying a virus, which
            // costs money, delays the measures that do work, and leaves residue on
            // food for no benefit.
            actions.push('No effective chemical control exists for this condition — the measures above are the treatment.');
            return actions;
        }
        actions.push(treatment.chemicalControlNote
            ? `Chemical options (${treatment.chemicalControlNote}): ${treatment.activeIngredients.join(', ')}.`
            : `If chemical control is warranted, active ingredients commonly used are: ${treatment.activeIngredients.join(', ')}.`);
        // Only emitted when a chemical was actually suggested.
        actions.push('Confirm product choice, rate and pre-harvest interval against local regulations before applying.');
        return actions;
    }
    inconclusiveMessage(confidence) {
        return (`The model was not confident enough to make a diagnosis ` +
            `(${confidence.percentage}%, below the ` +
            `${Math.round(this.thresholds.detectionConfidence * 100)}% threshold). ` +
            `This is NOT a clean bill of health — the plant has not been cleared.`);
    }
}
exports.AlertPolicy = AlertPolicy;
//# sourceMappingURL=alert.policy.js.map