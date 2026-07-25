"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PLANT_TAXONOMY = void 0;
const healthy = (crop) => ({
    crop,
    condition: null,
    baseSeverity: 'NONE',
    treatment: null,
});
/**
 * Curated taxonomy for the default model's 38 labels
 * (`linkanjarad/mobilenet_v2_1.0_224-plant-disease-identification`, trained on
 * PlantVillage). Keys are the model's exact label strings.
 *
 * `baseSeverity` is agronomic seriousness, not model confidence — how much
 * damage this condition does if left alone. Late blight and citrus greening
 * sit at the top because they can destroy a crop or a tree outright; common
 * rust sits low because it rarely justifies intervention.
 *
 * Several entries honestly record that no chemical control exists (the viruses,
 * esca, citrus greening). Recommending a spray for an incurable condition would
 * waste money, delay the action that actually helps, and put residue on food
 * for no benefit.
 *
 * Swapping INFERENCE_MODEL_NAME for a model with different labels is supported:
 * unmatched labels fall back to heuristic parsing in StaticTreatmentCatalog.
 */
exports.PLANT_TAXONOMY = {
    // --- Apple ---------------------------------------------------------------
    'Apple Scab': {
        crop: 'Apple',
        condition: 'Apple Scab',
        baseSeverity: 'MODERATE',
        treatment: {
            summary: 'Fungal disease (Venturia inaequalis) causing olive-brown lesions on leaves and fruit. Overwinters in fallen leaves, so sanitation drives most of the control.',
            activeIngredients: ['captan', 'myclobutanil', 'difenoconazole'],
            organicOptions: ['wettable sulfur', 'lime sulfur', 'potassium bicarbonate'],
            culturalControls: [
                'Rake up and destroy fallen leaves in autumn — this is the single most effective measure.',
                'Prune to open the canopy so foliage dries quickly after rain.',
                'Plant scab-resistant cultivars where replanting.',
            ],
        },
    },
    'Apple with Black Rot': {
        crop: 'Apple',
        condition: 'Black Rot',
        baseSeverity: 'MODERATE',
        treatment: {
            summary: 'Fungal disease (Botryosphaeria obtusa) producing leaf spots, limb cankers and mummified fruit.',
            activeIngredients: ['captan', 'thiophanate-methyl', 'myclobutanil'],
            organicOptions: ['copper (dormant application)', 'wettable sulfur'],
            culturalControls: [
                'Prune out cankers and dead wood well below the visible margin.',
                'Remove mummified fruit still hanging in the tree.',
                'Destroy prunings rather than leaving them near the orchard.',
            ],
        },
    },
    'Cedar Apple Rust': {
        crop: 'Apple',
        condition: 'Cedar Apple Rust',
        baseSeverity: 'MODERATE',
        treatment: {
            summary: 'Rust fungus (Gymnosporangium juniperi-virginianae) that alternates between apple and juniper hosts, producing bright orange leaf lesions.',
            activeIngredients: ['myclobutanil', 'propiconazole'],
            organicOptions: ['wettable sulfur (limited efficacy)'],
            culturalControls: [
                'Remove galls from nearby junipers and red cedars — the alternate host completes the disease cycle.',
                'Plant resistant apple cultivars.',
                'Time any preventive spray to the pink bud stage through to early cover.',
            ],
        },
    },
    'Healthy Apple': healthy('Apple'),
    // --- Blueberry / Cherry --------------------------------------------------
    'Healthy Blueberry Plant': healthy('Blueberry'),
    'Cherry with Powdery Mildew': {
        crop: 'Cherry',
        condition: 'Powdery Mildew',
        baseSeverity: 'MODERATE',
        treatment: {
            summary: 'Fungal disease (Podosphaera clandestina) showing as white powdery growth on leaves and shoots.',
            activeIngredients: ['myclobutanil', 'trifloxystrobin'],
            organicOptions: [
                'wettable sulfur',
                'potassium bicarbonate',
                'horticultural oil',
            ],
            culturalControls: [
                'Prune to improve air movement through the canopy.',
                'Avoid excess nitrogen, which pushes susceptible soft growth.',
                'Do not apply sulfur within two weeks of an oil spray, or in high heat.',
            ],
        },
    },
    'Healthy Cherry Plant': healthy('Cherry'),
    // --- Corn ----------------------------------------------------------------
    'Corn (Maize) with Cercospora and Gray Leaf Spot': {
        crop: 'Corn (Maize)',
        condition: 'Cercospora / Gray Leaf Spot',
        baseSeverity: 'MODERATE',
        treatment: {
            summary: 'Fungal disease (Cercospora zeae-maydis) producing rectangular grey lesions bounded by leaf veins. Favoured by continuous corn and heavy residue.',
            activeIngredients: ['azoxystrobin', 'pyraclostrobin', 'propiconazole'],
            organicOptions: [],
            culturalControls: [
                'Rotate out of corn for at least one season.',
                'Manage residue — the fungus overwinters in it.',
                'Choose hybrids with good grey leaf spot ratings.',
                'Treatment pays only if lesions reach the ear leaf around tasselling.',
            ],
        },
    },
    'Corn (Maize) with Common Rust': {
        crop: 'Corn (Maize)',
        condition: 'Common Rust',
        baseSeverity: 'LOW',
        treatment: {
            summary: 'Rust fungus (Puccinia sorghi) forming cinnamon-brown pustules on both leaf surfaces. Rarely causes economic loss in field corn.',
            activeIngredients: ['azoxystrobin', 'propiconazole'],
            organicOptions: [],
            culturalControls: [
                'Resistant hybrids are the practical control.',
                'In field corn this usually needs no treatment at all — confirm it is actually worth spraying before doing so.',
                'Sweet corn and seed corn are more sensitive and may justify a fungicide.',
            ],
        },
    },
    'Corn (Maize) with Northern Leaf Blight': {
        crop: 'Corn (Maize)',
        condition: 'Northern Leaf Blight',
        baseSeverity: 'HIGH',
        treatment: {
            summary: 'Fungal disease (Exserohilum turcicum) producing long cigar-shaped grey-green lesions. Can cause substantial yield loss when it reaches the ear leaf before grain fill.',
            activeIngredients: ['propiconazole', 'azoxystrobin', 'pyraclostrobin'],
            organicOptions: [],
            culturalControls: [
                'Plant resistant hybrids — the most reliable control.',
                'Rotate away from corn and manage infected residue.',
                'Scout around tasselling; treatment before grain fill is what protects yield.',
            ],
        },
    },
    'Healthy Corn (Maize) Plant': healthy('Corn (Maize)'),
    // --- Grape ---------------------------------------------------------------
    'Grape with Black Rot': {
        crop: 'Grape',
        condition: 'Black Rot',
        baseSeverity: 'HIGH',
        treatment: {
            summary: 'Fungal disease (Guignardia bidwellii) that can destroy an entire crop in a wet season, shrivelling berries into hard black mummies.',
            activeIngredients: ['myclobutanil', 'mancozeb', 'captan'],
            organicOptions: ['copper', 'wettable sulfur (limited efficacy)'],
            culturalControls: [
                'Remove and destroy mummified berries and infected canes during dormant pruning — the primary inoculum source.',
                'Open the canopy so clusters dry quickly.',
                'The critical protection window runs from bloom through to about four weeks after.',
            ],
        },
    },
    'Grape with Esca (Black Measles)': {
        crop: 'Grape',
        condition: 'Esca (Black Measles)',
        baseSeverity: 'HIGH',
        treatment: {
            summary: 'A trunk disease complex causing tiger-stripe foliage, berry spotting and sudden vine collapse. There is no chemical cure once a vine is infected.',
            activeIngredients: [],
            organicOptions: [],
            culturalControls: [
                'No fungicide cures esca — spraying the canopy will not help. Manage the wood instead.',
                'Prune late in the dormant season when infection pressure is lower, and protect large pruning wounds.',
                'Remove and destroy collapsed vines; consider trunk renewal on partially affected vines.',
                'Disinfect pruning tools between vines.',
            ],
        },
    },
    'Grape with Isariopsis Leaf Spot': {
        crop: 'Grape',
        condition: 'Isariopsis Leaf Spot',
        baseSeverity: 'MODERATE',
        treatment: {
            summary: 'Fungal leaf spot (Pseudocercospora vitis) causing angular dark lesions and premature defoliation.',
            activeIngredients: ['mancozeb', 'copper-based fungicides'],
            organicOptions: ['copper'],
            culturalControls: [
                'Remove fallen leaves and infected debris from the vineyard floor.',
                'Manage the canopy for airflow and light penetration.',
            ],
        },
    },
    'Healthy Grape Plant': healthy('Grape'),
    // --- Orange --------------------------------------------------------------
    'Orange with Citrus Greening': {
        crop: 'Orange',
        condition: 'Citrus Greening (Huanglongbing)',
        baseSeverity: 'CRITICAL',
        treatment: {
            summary: 'Bacterial disease (Candidatus Liberibacter) spread by the Asian citrus psyllid. Incurable and ultimately fatal to the tree. In many regions it is a notifiable disease.',
            activeIngredients: ['imidacloprid', 'thiamethoxam'],
            chemicalControlNote: 'these suppress the psyllid vector to slow spread; nothing cures an infected tree',
            organicOptions: ['horticultural oil and kaolin clay for psyllid suppression'],
            culturalControls: [
                'Report a suspected case to your local plant health or agriculture authority — this disease is regulated in many countries.',
                'Have the diagnosis confirmed by laboratory testing before removing trees; several deficiencies mimic the symptoms.',
                'Remove and destroy confirmed infected trees to protect the surrounding block.',
                'Plant only certified disease-free nursery stock.',
                'Control the psyllid vector area-wide; individual action alone is not sufficient.',
            ],
        },
    },
    // --- Peach / Pepper ------------------------------------------------------
    'Peach with Bacterial Spot': {
        crop: 'Peach',
        condition: 'Bacterial Spot',
        baseSeverity: 'MODERATE',
        treatment: {
            summary: 'Bacterial disease (Xanthomonas arboricola pv. pruni) causing angular leaf spots, shot-holing and pitted fruit lesions.',
            activeIngredients: [
                'copper (low rates only)',
                'oxytetracycline (where registered)',
            ],
            organicOptions: ['copper at dormant and low growing-season rates'],
            culturalControls: [
                'Plant tolerant cultivars — the most durable answer for this disease.',
                'Site orchards away from prevailing wind and provide windbreaks; sand-blasting injury drives infection.',
                'Avoid overhead irrigation.',
                'Copper accumulates and becomes phytotoxic to peach: keep growing-season rates low and infrequent.',
            ],
        },
    },
    'Healthy Peach Plant': healthy('Peach'),
    'Bell Pepper with Bacterial Spot': {
        crop: 'Bell Pepper',
        condition: 'Bacterial Spot',
        baseSeverity: 'MODERATE',
        treatment: {
            summary: 'Bacterial disease (Xanthomonas spp.) producing water-soaked leaf spots that turn necrotic, plus raised scabby fruit lesions.',
            activeIngredients: [
                'copper hydroxide tank-mixed with mancozeb',
                'streptomycin (transplant production, where registered)',
            ],
            organicOptions: ['copper', 'Bacillus subtilis biofungicides'],
            culturalControls: [
                'Start from certified pathogen-free seed and transplants — this is where most outbreaks originate.',
                'Rotate away from peppers and tomatoes for two to three years.',
                'Avoid overhead irrigation and never work plants while foliage is wet.',
                'Copper resistance is widespread; do not rely on it alone.',
            ],
        },
    },
    'Healthy Bell Pepper Plant': healthy('Bell Pepper'),
    // --- Potato --------------------------------------------------------------
    'Potato with Early Blight': {
        crop: 'Potato',
        condition: 'Early Blight',
        baseSeverity: 'MODERATE',
        treatment: {
            summary: 'Fungal disease (Alternaria solani) forming dark concentric target-like lesions on older leaves first.',
            activeIngredients: ['chlorothalonil', 'mancozeb', 'azoxystrobin'],
            organicOptions: ['copper', 'Bacillus subtilis'],
            culturalControls: [
                'Maintain adequate nitrogen — stressed and senescing plants are hit hardest.',
                'Rotate crops and destroy volunteer potatoes.',
                'Irrigate at the base rather than overhead, early in the day.',
            ],
        },
    },
    'Potato with Late Blight': {
        crop: 'Potato',
        condition: 'Late Blight',
        baseSeverity: 'CRITICAL',
        treatment: {
            summary: 'Oomycete disease (Phytophthora infestans) — the pathogen behind the Irish potato famine. In cool wet weather it can destroy a crop within days and spreads readily to neighbouring fields.',
            activeIngredients: [
                'chlorothalonil',
                'mancozeb',
                'cymoxanil',
                'mandipropamid',
            ],
            organicOptions: ['copper (preventive only — it will not cure an active infection)'],
            culturalControls: [
                'Act immediately. This disease moves faster than almost anything else in this list.',
                'Destroy cull piles and volunteer potatoes, which harbour the pathogen between seasons.',
                'Plant certified seed potatoes only.',
                'Kill and remove vines before harvest to stop tubers being infected on the way in.',
                'Tell neighbouring growers — late blight spreads on the wind across properties.',
            ],
        },
    },
    'Healthy Potato Plant': healthy('Potato'),
    // --- Raspberry / Soybean / Squash / Strawberry ---------------------------
    'Healthy Raspberry Plant': healthy('Raspberry'),
    'Healthy Soybean Plant': healthy('Soybean'),
    'Squash with Powdery Mildew': {
        crop: 'Squash',
        condition: 'Powdery Mildew',
        baseSeverity: 'MODERATE',
        treatment: {
            summary: 'Fungal disease (Podosphaera xanthii) coating leaves in white powdery growth, cutting yield and fruit quality.',
            activeIngredients: ['myclobutanil', 'trifloxystrobin', 'sulfur'],
            organicOptions: [
                'potassium bicarbonate',
                'neem oil',
                'wettable sulfur',
                'Bacillus subtilis',
            ],
            culturalControls: [
                'Grow resistant varieties where available.',
                'Space plants for airflow; unlike most fungi this one does not need leaf wetness, so humidity control matters more than dryness.',
                'Treat at first sign — it is far easier to prevent than to cure.',
                'Rotate chemical groups; this pathogen develops resistance quickly.',
            ],
        },
    },
    'Strawberry with Leaf Scorch': {
        crop: 'Strawberry',
        condition: 'Leaf Scorch',
        baseSeverity: 'MODERATE',
        treatment: {
            summary: 'Fungal disease (Diplocarpon earlianum) producing irregular dark purple blotches that coalesce until leaves look scorched.',
            activeIngredients: ['captan', 'myclobutanil'],
            organicOptions: ['copper'],
            culturalControls: [
                'Remove and destroy old infected leaves at renovation.',
                'Improve airflow through the bed and control weeds.',
                'Avoid overhead irrigation where possible.',
            ],
        },
    },
    'Healthy Strawberry Plant': healthy('Strawberry'),
    // --- Tomato --------------------------------------------------------------
    'Tomato with Bacterial Spot': {
        crop: 'Tomato',
        condition: 'Bacterial Spot',
        baseSeverity: 'MODERATE',
        treatment: {
            summary: 'Bacterial disease (Xanthomonas spp.) causing small dark water-soaked leaf spots and scabby fruit lesions.',
            activeIngredients: ['copper hydroxide with mancozeb'],
            organicOptions: ['copper', 'Bacillus subtilis'],
            culturalControls: [
                'Use certified pathogen-free seed and transplants.',
                'Rotate away from tomato and pepper for two to three years.',
                'Never handle or harvest plants while the foliage is wet — that is how it spreads down a row.',
            ],
        },
    },
    'Tomato with Early Blight': {
        crop: 'Tomato',
        condition: 'Early Blight',
        baseSeverity: 'MODERATE',
        treatment: {
            summary: 'Fungal disease (Alternaria solani) producing concentric target-shaped lesions, starting on the lowest leaves and moving up.',
            activeIngredients: ['chlorothalonil', 'mancozeb', 'azoxystrobin'],
            organicOptions: ['copper', 'Bacillus subtilis'],
            culturalControls: [
                'Mulch to stop soil splashing spores onto lower leaves.',
                'Stake or cage plants and remove the lowest leaves to lift the canopy.',
                'Rotate crops and clear infected debris at the end of the season.',
            ],
        },
    },
    'Tomato with Late Blight': {
        crop: 'Tomato',
        condition: 'Late Blight',
        baseSeverity: 'CRITICAL',
        treatment: {
            summary: 'Oomycete disease (Phytophthora infestans) causing greasy grey-green lesions and rapid collapse. It can kill a planting within days in cool wet weather and spreads to neighbouring gardens and fields.',
            activeIngredients: ['chlorothalonil', 'mancozeb', 'cymoxanil', 'mandipropamid'],
            organicOptions: ['copper (preventive only)'],
            culturalControls: [
                'Act immediately — delay of a few days can cost the whole planting.',
                'Remove and destroy affected plants; do not compost them.',
                'Do not save seed or tubers from an affected planting.',
                'Alert nearby growers, since the spores travel on the wind.',
            ],
        },
    },
    'Tomato with Leaf Mold': {
        crop: 'Tomato',
        condition: 'Leaf Mold',
        baseSeverity: 'MODERATE',
        treatment: {
            summary: 'Fungal disease (Passalora fulva) showing pale yellow patches above and olive-green velvety sporulation beneath. Primarily a protected-cropping problem.',
            activeIngredients: ['chlorothalonil', 'mancozeb', 'difenoconazole'],
            organicOptions: ['copper'],
            culturalControls: [
                'Drop humidity below 85% — ventilation and heating do more here than any spray.',
                'Increase plant spacing and prune lower foliage for airflow.',
                'Grow resistant cultivars in greenhouses and tunnels.',
            ],
        },
    },
    'Tomato with Septoria Leaf Spot': {
        crop: 'Tomato',
        condition: 'Septoria Leaf Spot',
        baseSeverity: 'MODERATE',
        treatment: {
            summary: 'Fungal disease (Septoria lycopersici) producing many small circular spots with dark borders and pale centres, starting low on the plant.',
            activeIngredients: ['chlorothalonil', 'mancozeb', 'azoxystrobin'],
            organicOptions: ['copper'],
            culturalControls: [
                'Remove affected lower leaves promptly and destroy them.',
                'Mulch to block soil splash.',
                'Rotate and clear all tomato debris at season end — the fungus overwinters on it.',
            ],
        },
    },
    'Tomato with Spider Mites or Two-spotted Spider Mite': {
        crop: 'Tomato',
        condition: 'Two-spotted Spider Mite',
        baseSeverity: 'MODERATE',
        treatment: {
            summary: 'Arthropod pest (Tetranychus urticae), not a disease. Causes fine stippling, bronzing and webbing. Thrives in hot dry dusty conditions.',
            activeIngredients: ['abamectin', 'bifenazate', 'spiromesifen'],
            organicOptions: [
                'insecticidal soap',
                'horticultural oil',
                'neem oil',
                'predatory mites (Phytoseiulus persimilis)',
            ],
            culturalControls: [
                'Do NOT reach for a broad-spectrum insecticide such as a pyrethroid. It kills the predatory mites that suppress this pest and reliably makes the outbreak worse.',
                'Raise humidity and hose down foliage; spider mites are a dry-dust pest.',
                'Keep plants properly irrigated — water stress drives infestations.',
                'Check leaf undersides with a hand lens to confirm live mites before treating.',
            ],
        },
    },
    'Tomato with Target Spot': {
        crop: 'Tomato',
        condition: 'Target Spot',
        baseSeverity: 'MODERATE',
        treatment: {
            summary: 'Fungal disease (Corynespora cassiicola) causing small brown lesions with concentric rings on leaves, stems and fruit.',
            activeIngredients: ['chlorothalonil', 'azoxystrobin', 'difenoconazole'],
            organicOptions: ['copper'],
            culturalControls: [
                'Improve air circulation through pruning and spacing.',
                'Remove crop debris promptly.',
                'Rotate away from tomato.',
            ],
        },
    },
    'Tomato Yellow Leaf Curl Virus': {
        crop: 'Tomato',
        condition: 'Yellow Leaf Curl Virus (TYLCV)',
        baseSeverity: 'HIGH',
        treatment: {
            summary: 'Virus transmitted by the silverleaf whitefly, causing upward leaf curling, yellow margins, stunting and severe fruit loss. There is no cure for an infected plant.',
            activeIngredients: ['imidacloprid', 'spiromesifen'],
            chemicalControlNote: 'these target the whitefly vector to protect uninfected plants; nothing cures an infected one',
            organicOptions: [
                'insecticidal soap and horticultural oil for whitefly suppression',
                'reflective mulch',
            ],
            culturalControls: [
                'No spray will cure an infected plant. Remove and bag infected plants to stop them seeding further spread.',
                'Grow TYLCV-resistant cultivars — the most effective control by a wide margin.',
                'Exclude whitefly with fine insect netting on young plants.',
                'Use reflective mulches to disorient incoming whitefly.',
            ],
        },
    },
    'Tomato Mosaic Virus': {
        crop: 'Tomato',
        condition: 'Mosaic Virus (ToMV)',
        baseSeverity: 'HIGH',
        treatment: {
            summary: 'Virus causing mottled light and dark green leaf patterning, distortion and reduced yield. Spread mechanically by handling, and exceptionally stable on tools, hands and debris.',
            // Genuinely empty: no chemical treats a plant virus, and unlike TYLCV
            // this one spreads by contact, so there is not even a vector to target.
            activeIngredients: [],
            organicOptions: [],
            culturalControls: [
                'Remove and destroy infected plants; do not compost them.',
                'Wash hands thoroughly and disinfect tools between plants — this virus survives for long periods on surfaces.',
                'Do not use tobacco products around tomato plants, and wash after handling them.',
                'Grow resistant cultivars and use certified clean seed.',
            ],
        },
    },
    'Healthy Tomato Plant': healthy('Tomato'),
};
//# sourceMappingURL=taxonomy.data.js.map