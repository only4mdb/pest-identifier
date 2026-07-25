<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/brand/logo-mark-dark.svg">
    <img src="assets/brand/logo-mark.svg" alt="pest-identifier: look closer, act sooner" width="16%">
  </picture>
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/brand/wordmark-dark.svg">
    <img src="assets/brand/wordmark.svg" alt="pest-identifier: look closer, act sooner" width="58%">
  </picture>
</p>

<p align="center">
  <a href="#quick-start"><img alt="status: working" src="https://img.shields.io/badge/status-working-2f9e63"></a>
  <a href="#quick-start"><img alt="node 20 or newer" src="https://img.shields.io/badge/node-20%2B-2f9e63"></a>
  <a href="#configuration"><img alt="cost: zero" src="https://img.shields.io/badge/paid%20APIs-none-e8a13a"></a>
  <a href="#tests"><img alt="tests: 57" src="https://img.shields.io/badge/tests-57%20passing-2f9e63"></a>
  <a href="assets/brand/BRAND.md"><img alt="brand guidelines" src="https://img.shields.io/badge/brand-guidelines-101a15"></a>
</p>

<p align="center">
  <img src="assets/banner.svg" alt="Every scan resolves to one of three outcomes: healthy, pest detected, or inconclusive — which still raises an alert rather than reporting the plant as healthy." width="100%">
</p>

# Pest Identifier

A NestJS backend that identifies plant pests and diseases from a photo, raises an
**alert** when a condition is detected, and returns treatment guidance including
pesticide options.

> **Look closer. Act sooner.**

Built with DDD / hexagonal architecture, strict TypeScript, request-scoped
structured logging, Redis-backed caching and Postgres-backed history. It runs on
free, open-source Hugging Face models — **no paid APIs or services anywhere**.

---

## Quick start

Prerequisites: **Node 20+**, **pnpm**, **Docker**.

```bash
pnpm install
```

```bash
cp .env.example .env
```

```bash
docker compose up -d
```

```bash
pnpm db:migrate
```

```bash
pnpm start:dev
```

Then open **http://localhost:3000/docs** for Swagger, and try a scan:

```bash
curl -X POST http://localhost:3000/api/v1/scans -F "image=@leaf.jpg"
```

Generate the Postman collection from Swagger any time the API changes:

```bash
pnpm postman:generate
```

That refreshes the committed collection in [`postman/pest-identifier.postman_collection.json`](postman/pest-identifier.postman_collection.json) and the matching environment in [`postman/pest-identifier.postman_environment.json`](postman/pest-identifier.postman_environment.json).

That works immediately, with **no Hugging Face account and no network**, because
`.env.example` ships with `INFERENCE_DRIVER=stub`. See
[Switching on real inference](#switching-on-real-inference) when you want real
predictions.

> **Port 5432 already in use?** Another Postgres is running. Set
> `POSTGRES_HOST_PORT=5433` in `.env` and change the port in `DATABASE_URL` to
> match, then `docker compose up -d` again.

---

## What it does

Upload a plant photo. An image-classification model names the crop and its
condition. The result is turned into one of three outcomes:

| Outcome | When | Alert |
|---|---|---|
| `HEALTHY` | Confident reading, healthy label | None |
| `PEST_DETECTED` | Confident reading, disease or pest label | **Yes** — severity + treatment |
| `INCONCLUSIVE` | Confidence below `DETECTION_CONFIDENCE_THRESHOLD` | **Yes** — low severity, asks for a better photo |

**`INCONCLUSIVE` is not a rounding error, it is the point.** A classifier always
returns something, and its top guess can be `Healthy Tomato Plant` at 20%
confidence. Reporting that as "your plant is fine" is the expensive failure in
this domain — the grower stops looking and a treatable infection spreads. So a
low-confidence reading gets its own outcome and still raises an alert. The API
never converts uncertainty into silence.

### Example response

```jsonc
{
  "id": "40a68195-…",
  "outcome": "PEST_DETECTED",
  "diagnosis": {
    "crop": "Tomato",
    "condition": "Late Blight",
    "healthy": false,
    "confidencePercent": 91.2,
    "rawLabel": "Tomato with Late Blight",
    "taxonomyMatched": true,
    "alternatives": [{ "label": "Tomato with Early Blight", "confidence": 0.04 }]
  },
  "alert": {
    "triggered": true,
    "severity": "CRITICAL",
    "message": "Late Blight detected on Tomato (91.2% confidence).",
    "recommendedActions": ["Act immediately. …"]
  },
  "treatment": {
    "activeIngredients": ["chlorothalonil", "mancozeb"],
    "chemicalControlNote": null,
    "organicOptions": ["copper (preventive only)"],
    "culturalControls": ["…"],
    "disclaimer": "General guidance only …"
  },
  "meta": { "cached": false, "latencyMs": 340, "imageFingerprint": "a3239354…" }
}
```

### About the treatment advice

Recommendations come from a curated static catalogue covering the default
model's 26 disease/pest labels — no API, no cost. Three things are deliberate:

- **Cultural controls are listed first.** They are cheaper, carry no residue
  risk, and are frequently sufficient alone.
- **`activeIngredients: []` means no effective chemical control exists** — true
  for the viruses, esca and citrus greening. The response says so plainly
  instead of naming a chemical, because spraying a virus wastes money, delays
  what actually works, and puts residue on food for no benefit.
- **Every treatment carries a `disclaimer`.** There is intentionally no
  pre-harvest-interval field: a PHI belongs to a specific registered product at
  a specific rate, not to a disease, so attaching one to a condition would be
  confident-sounding and wrong.

This is decision support, not agronomic authority. Confirm with a local
extension service before applying anything.

---

## Switching on real inference

The stub is for getting started. For real predictions:

1. Create a free token at
   [huggingface.co/settings/tokens](https://huggingface.co/settings/tokens) —
   *fine-grained*, with the **"Make calls to Inference Providers"** permission.
2. In `.env`:

```bash
INFERENCE_DRIVER=huggingface
HF_API_TOKEN=hf_your_token_here
```

3. Restart. The app refuses to boot if the driver is `huggingface` with no
   token, and tells you exactly that.

### Changing the model

The **destination** and **name** are both env-driven, so swapping models is a
config change, not a code change:

```bash
INFERENCE_BASE_URL=https://router.huggingface.co/hf-inference/models
INFERENCE_MODEL_NAME=linkanjarad/mobilenet_v2_1.0_224-plant-disease-identification
```

Two things worth knowing before you pick a different model:

- **The legacy `api-inference.huggingface.co` host is gone** — it no longer
  resolves in DNS. The route above is the current one. Most tutorials are stale
  on this.
- **Most models are not actually servable.** Check before committing:

```bash
curl -s https://huggingface.co/api/models/<model-id> | grep -o '"inference":"[a-z]*"'
```

  You want `"inference":"warm"`. Many popular plant-disease fine-tunes report
  nothing here and ship no ONNX weights, so they can run neither on the hosted
  API nor locally.

Swapping to a model with **different labels is safe**. Unrecognised labels fall
back to heuristic parsing (both the `Crop with Condition` and PlantVillage
`Crop___condition` conventions are handled), and the response is flagged
`taxonomyMatched: false` with no invented treatment advice. The service degrades
honestly rather than crashing or guessing.

`INFERENCE_BASE_URL` also means you can point this at a **self-hosted** endpoint
speaking the same wire format, escaping the hosted free tier entirely — again
with no code change.

> **On the free tier:** it is roughly **$0.10/month** in credits. That is why
> caching is on by default and keyed by image content hash — re-scanning an
> image the service has already seen is real money for no new information.

---

## Architecture

Hexagonal / ports-and-adapters, one bounded context (`identification`). The rule
that keeps it honest: **`domain/` imports nothing from `@nestjs/*`, `drizzle-orm`,
`ioredis` or `pino`** — it is plain TypeScript, testable with `new` and no
container. This is enforced by an ESLint rule, not by convention:

```
src/
├── shared/                    config (zod) · logging (pino) · request context (ALS)
│                              cache (redis) · database (drizzle) · error mapping
└── modules/
    ├── identification/
    │   ├── domain/            aggregates, value objects, AlertPolicy, ports
    │   ├── application/       use cases — depend only on ports
    │   ├── infrastructure/    HF client, stub, cache decorator, repository, catalogue
    │   └── presentation/      controller, DTOs, image validation
    └── health/
```

Four decisions worth flagging:

**Caching is a decorator, not a call inside the use case.** `CachedClassifier`
implements the same port and wraps the real one, so the application layer does
not know a cache exists. The key is
`sha256(image) + modelName + topK` — so changing `INFERENCE_MODEL_NAME` in `.env`
invalidates cleanly with no flush. Only raw model output is cached, never derived
advice, so improving the treatment catalogue takes effect immediately.

**Request context via `AsyncLocalStorage`, wired into pino's `mixin`.** Every log
line — including deep inside the HTTP client and the repository — carries
`requestId` with zero plumbing through call signatures. Send an
`x-request-id` header and it is honoured and echoed back; otherwise one is
generated.

**Uploads are validated by magic bytes, not `Content-Type`.** A client-supplied
MIME type is just a string. Remote `imageUrl` fetches are additionally checked
against private, loopback, link-local and cloud-metadata ranges, with redirects
refused — without that, `imageUrl` is an SSRF hole.

**Drizzle over TypeORM.** TypeORM's decorator-on-entity model pulls persistence
into the domain layer, which is exactly what this architecture exists to prevent.
`ScanMapper` translates row ↔ aggregate. Image bytes are never stored — the
fingerprint is enough to recognise a repeat upload, and not holding users' photos
is the better default.

---

## API

| Method | Route | Notes |
|---|---|---|
| `POST` | `/api/v1/scans` | multipart `image`, or JSON `{ imageBase64 }` / `{ imageUrl }` |
| `GET` | `/api/v1/scans/:id` | one scan |
| `GET` | `/api/v1/scans?limit=&cursor=` | history, newest first, keyset pagination |
| `GET` | `/health` | Postgres + Redis |
| `GET` | `/docs` | Swagger UI (`/docs/json` for the spec) |

Errors share one envelope, with `requestId` for log correlation:

```json
{
  "statusCode": 400,
  "code": "UNSUPPORTED_IMAGE_FORMAT",
  "message": "Could not recognise this file as an image.",
  "requestId": "trace-me-42",
  "timestamp": "2026-07-25T12:52:49.386Z"
}
```

---

## Configuration

Every variable is validated by a Zod schema at boot
([`src/shared/config/env.schema.ts`](src/shared/config/env.schema.ts)) — the app
fails to start on bad config with a readable message rather than surfacing
`undefined` mid-request hours later. See [`.env.example`](.env.example) for the
fully commented list.

The knobs you are most likely to touch:

| Variable | Default | Purpose |
|---|---|---|
| `INFERENCE_DRIVER` | `stub` | `huggingface` for real predictions |
| `INFERENCE_BASE_URL` | HF router | Model **destination** |
| `INFERENCE_MODEL_NAME` | mobilenet_v2 plant disease | Model **name** |
| `DETECTION_CONFIDENCE_THRESHOLD` | `0.55` | Below this → `INCONCLUSIVE` |
| `ALERT_HIGH_SEVERITY_THRESHOLD` | `0.80` | At/above this → full severity reported |
| `CACHE_TTL_SECONDS` | `86400` | Classification cache lifetime |
| `LOG_PRETTY` | `true` | Human-readable logs; set `false` in production |

---

## Development

```bash
pnpm start:dev
```

```bash
pnpm test
```

```bash
pnpm lint
```

```bash
pnpm typecheck
```

After changing a Drizzle schema:

```bash
pnpm db:generate && pnpm db:migrate
```

Reset all data (destroys the Postgres and Redis volumes):

```bash
pnpm infra:reset
```

### Tests

37 tests, no network and no containers required — they run against the stub
adapter and an in-memory repository. Coverage focuses on the logic that carries
risk: all three `AlertPolicy` branches including the inconclusive one,
`Confidence` invariants and threshold boundaries, taxonomy fallback for unknown
labels, and the "no chemical control exists" path.

---

## Brand

Brand assets and the full guidelines live in
[`assets/brand/`](assets/brand/BRAND.md).

```
assets/
├── banner.svg              README banner — the three scan outcomes
└── brand/
    ├── BRAND.md            guidelines: idea, palette, typography, usage
    ├── logo-mark.svg       mark, light surfaces
    ├── logo-mark-dark.svg  mark, dark surfaces
    ├── wordmark.svg        horizontal lockup, light
    ├── wordmark-dark.svg   horizontal lockup, dark
    ├── favicon.svg         app/browser icon
    └── social-card.svg     1280 × 640 preview
```

The mark is a leaf whose midrib breaks into an exclamation, closed by an amber
dot. The detached dot is the product's core belief made visual: an uncertain
scan still raises an alert rather than being quietly rounded up to "healthy".

[`BRAND.md`](assets/brand/BRAND.md) also defines the **canonical severity
colours** for the five values this API returns, so a dashboard, a mobile client
and this repo's own graphics agree:

| `NONE` | `LOW` | `MODERATE` | `HIGH` | `CRITICAL` |
|---|---|---|---|---|
| `#2f9e63` | `#a8b93c` | `#e8a13a` | `#dd6b33` | `#c0392b` |

Never encode severity in colour alone — the response carries the severity as a
string, so render the word too. A red/orange/green ramp is precisely the case
colour-vision deficiency struggles with.

## Troubleshooting

| Symptom | Cause and fix |
|---|---|
| `port is already allocated` on `docker compose up` | Another Postgres/Redis owns the port. Set `POSTGRES_HOST_PORT` / `REDIS_HOST_PORT` in `.env` and update `DATABASE_URL` / `REDIS_URL` to match. |
| Boot fails with `Invalid environment configuration` | Working as intended — the message names the variable. Compare against `.env.example`. |
| `401` from the inference provider | `HF_API_TOKEN` missing, expired, or lacking the "Make calls to Inference Providers" permission. |
| `404` from the inference provider | `INFERENCE_MODEL_NAME` does not exist or is not servable, or `INFERENCE_BASE_URL` still points at the retired `api-inference.huggingface.co`. |
| Health reports `redis: down` but requests still succeed | By design. A cache outage degrades to calling the model every time; it does not fail requests. Fix Redis to stop burning inference credits. |
| Diagnoses look arbitrary | You are on `INFERENCE_DRIVER=stub`. It is a deterministic fake derived from the image hash. The startup log warns about this. |

---

## Limitations

Worth being straight about:

- **The live Hugging Face path is not verified in this repo's test runs.** The
  stub path, caching, persistence, validation and error handling are all
  exercised end to end; the hosted call requires a token, so it has been built
  against the documented wire format and the endpoint's observed behaviour but
  not executed against a real inference response.
- **Model accuracy is the model's, not this service's.** The default is trained
  on PlantVillage — lab-style images of single leaves on plain backgrounds. Real
  field photos perform noticeably worse. The confidence threshold and the
  `INCONCLUSIVE` outcome exist because of this.
- The treatment catalogue is static and general, not localised to your region's
  registered products.
- No authentication or multi-tenancy — rate limiting is by IP only.
- Scan history grows unbounded; there is no retention policy yet.
