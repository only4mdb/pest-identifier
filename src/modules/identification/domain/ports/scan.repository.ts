import { type Scan } from '../scan.aggregate';
import { type ScanId } from '../value-objects/scan-id';

export const SCAN_REPOSITORY = Symbol('ScanRepository');

export interface ScanPage {
  readonly items: readonly Scan[];
  /** Pass back as `cursor` to fetch the next page; `null` when exhausted. */
  readonly nextCursor: string | null;
}

export interface ListScansOptions {
  readonly limit: number;
  readonly cursor?: string | undefined;
}

export interface ScanRepository {
  save(scan: Scan): Promise<void>;
  findById(id: ScanId): Promise<Scan | null>;
  list(options: ListScansOptions): Promise<ScanPage>;
}
