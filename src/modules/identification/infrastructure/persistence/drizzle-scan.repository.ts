import { Inject, Injectable } from '@nestjs/common';
import { and, desc, eq, lt, or, sql } from 'drizzle-orm';

import { InvalidInputError } from '../../../../shared/domain/domain-error';
import { type Database, DRIZZLE } from '../../../../shared/database/database.module';
import {
  type ListScansOptions,
  type ScanPage,
  type ScanRepository,
} from '../../domain/ports/scan.repository';
import { type Scan } from '../../domain/scan.aggregate';
import { type ScanId } from '../../domain/value-objects/scan-id';
import { ScanMapper } from './scan.mapper';
import { scans } from './scan.schema';

interface Cursor {
  createdAt: string;
  id: string;
}

@Injectable()
export class DrizzleScanRepository implements ScanRepository {
  constructor(@Inject(DRIZZLE) private readonly db: Database) {}

  async save(scan: Scan): Promise<void> {
    await this.db.insert(scans).values(ScanMapper.toRow(scan));
  }

  async findById(id: ScanId): Promise<Scan | null> {
    const [row] = await this.db
      .select()
      .from(scans)
      .where(eq(scans.id, id.value))
      .limit(1);

    return row ? ScanMapper.toDomain(row) : null;
  }

  /**
   * Keyset (not offset) pagination on `(created_at, id) DESC`. Offset paging
   * would skip or repeat rows as new scans arrive mid-listing, which is exactly
   * what happens on an endpoint whose newest rows are being written constantly.
   */
  async list(options: ListScansOptions): Promise<ScanPage> {
    const cursor = options.cursor ? decodeCursor(options.cursor) : null;

    const where = cursor
      ? or(
          lt(scans.createdAt, new Date(cursor.createdAt)),
          and(
            eq(scans.createdAt, new Date(cursor.createdAt)),
            lt(scans.id, sql`${cursor.id}::uuid`),
          ),
        )
      : undefined;

    // Fetch one extra row to learn whether another page exists, without a
    // second COUNT query.
    const rows = await this.db
      .select()
      .from(scans)
      .where(where)
      .orderBy(desc(scans.createdAt), desc(scans.id))
      .limit(options.limit + 1);

    const hasMore = rows.length > options.limit;
    const page = hasMore ? rows.slice(0, options.limit) : rows;
    const last = page.at(-1);

    return {
      items: page.map(ScanMapper.toDomain),
      nextCursor:
        hasMore && last
          ? encodeCursor({ createdAt: last.createdAt.toISOString(), id: last.id })
          : null,
    };
  }
}

function encodeCursor(cursor: Cursor): string {
  return Buffer.from(JSON.stringify(cursor)).toString('base64url');
}

function decodeCursor(raw: string): Cursor {
  try {
    const parsed: unknown = JSON.parse(
      Buffer.from(raw, 'base64url').toString('utf8'),
    );

    if (
      typeof parsed !== 'object' ||
      parsed === null ||
      typeof (parsed as Cursor).createdAt !== 'string' ||
      typeof (parsed as Cursor).id !== 'string' ||
      Number.isNaN(Date.parse((parsed as Cursor).createdAt))
    ) {
      throw new Error('malformed cursor payload');
    }

    return parsed as Cursor;
  } catch {
    throw new InvalidInputError(
      'INVALID_CURSOR',
      'The pagination cursor is not valid. Omit it to start from the first page.',
    );
  }
}
