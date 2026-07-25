import { Inject, Injectable } from '@nestjs/common';

import { ResourceNotFoundError } from '../../../shared/domain/domain-error';
import {
  SCAN_REPOSITORY,
  type ScanRepository,
} from '../domain/ports/scan.repository';
import { type Scan } from '../domain/scan.aggregate';
import { ScanId } from '../domain/value-objects/scan-id';

@Injectable()
export class GetScanUseCase {
  constructor(
    @Inject(SCAN_REPOSITORY) private readonly scans: ScanRepository,
  ) {}

  async execute(id: string): Promise<Scan> {
    const scan = await this.scans.findById(ScanId.fromString(id));

    if (!scan) {
      throw new ResourceNotFoundError('Scan', id);
    }

    return scan;
  }
}
