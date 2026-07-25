import { type ImageFingerprint } from '../value-objects/image-fingerprint';

export const PEST_CLASSIFIER = Symbol('PestClassifierPort');

export interface ImageInput {
  readonly bytes: Buffer;
  readonly mimeType: string;
  readonly fingerprint: ImageFingerprint;
}

export interface ClassificationCandidate {
  readonly label: string;
  readonly score: number;
}

export interface ClassificationResult {
  readonly modelName: string;
  /** Ordered by descending score; the first entry is the diagnosis. */
  readonly candidates: readonly ClassificationCandidate[];
  readonly fromCache: boolean;
  readonly latencyMs: number;
}

/**
 * The domain's view of "something that can look at an image and name what it
 * sees". Implemented by the Hugging Face adapter, a deterministic stub, and a
 * caching decorator — none of which the domain or use cases know about.
 */
export interface PestClassifierPort {
  classify(image: ImageInput): Promise<ClassificationResult>;
  /** Whether the configured model is currently reachable. */
  isAvailable(): Promise<boolean>;
}
