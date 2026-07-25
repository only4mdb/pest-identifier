import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsUrl, Matches } from 'class-validator';

/**
 * Base64 payload, with an optional `data:image/png;base64,` prefix. Plain
 * `@IsBase64()` rejects that prefix, which would contradict ImageSourceResolver
 * stripping it — people paste data URIs constantly, so both layers accept them.
 */
const BASE64_WITH_OPTIONAL_DATA_URI =
  /^(data:image\/[a-zA-Z0-9.+-]+;base64,)?[A-Za-z0-9+/\r\n]+={0,2}$/;

/**
 * Body for `POST /api/v1/scans` when not sending multipart form-data.
 * Exactly one of these must be supplied; the controller enforces that, because
 * "provide one of" is not expressible in class-validator without coupling the
 * two fields together.
 */
export class CreateScanDto {
  @ApiPropertyOptional({
    description:
      'Base64-encoded image bytes. A `data:image/...;base64,` prefix is accepted and stripped.',
  })
  @IsOptional()
  @IsString()
  @Matches(BASE64_WITH_OPTIONAL_DATA_URI, {
    message: 'imageBase64 must be base64, optionally with a data-URI prefix.',
  })
  imageBase64?: string;

  @ApiPropertyOptional({
    description: 'Publicly reachable https URL of the image to classify.',
    example: 'https://example.com/leaf.jpg',
  })
  @IsOptional()
  @IsUrl({ protocols: ['http', 'https'], require_protocol: true })
  imageUrl?: string;
}
