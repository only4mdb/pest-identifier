import { Inject, Injectable } from '@nestjs/common';

import {
  SCAN_REPOSITORY,
  type ScanPage,
  type ScanRepository,
} from '../domain/ports/scan.repository';

export interface ListScansQuery {
  readonly limit?: number | undefined;
  readonly cursor?: string | undefined;
}

const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

@Injectable()
export class ListScansUseCase {
  constructor(
    @Inject(SCAN_REPOSITORY) private readonly scans: ScanRepository,
  ) {}

  execute(query: ListScansQuery = {}): Promise<ScanPage> {
    const limit = Math.min(query.limit ?? DEFAULT_LIMIT, MAX_LIMIT);
    return this.scans.list({ limit, cursor: query.cursor });
  }
}
