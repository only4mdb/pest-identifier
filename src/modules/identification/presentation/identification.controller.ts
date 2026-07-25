import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBody,
  ApiConsumes,
  ApiExtraModels,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  getSchemaPath,
} from '@nestjs/swagger';

import { InvalidInputError } from '../../../shared/domain/domain-error';
import { GetScanUseCase } from '../application/get-scan.use-case';
import { IdentifyPestUseCase } from '../application/identify-pest.use-case';
import { ListScansUseCase } from '../application/list-scans.use-case';
import { CreateScanDto } from './dto/create-scan.dto';
import { ListScansDto } from './dto/list-scans.dto';
import {
  ScanListResponseDto,
  ScanResponseDto,
} from './dto/scan-response.dto';
import { ImageSourceResolver } from './image-source.resolver';

@ApiTags('scans')
// CreateScanDto is only reachable through the oneOf below, so it has to be
// registered explicitly or the $ref dangles in the generated spec.
@ApiExtraModels(CreateScanDto)
@Controller({ path: 'scans', version: '1' })
export class IdentificationController {
  constructor(
    private readonly identifyPest: IdentifyPestUseCase,
    private readonly getScan: GetScanUseCase,
    private readonly listScans: ListScansUseCase,
    private readonly images: ImageSourceResolver,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @UseInterceptors(FileInterceptor('image'))
  @ApiOperation({
    summary: 'Identify a pest or disease from a plant photo',
    description:
      'Accepts a multipart `image` file, or a JSON body with `imageBase64` or `imageUrl`. ' +
      'Returns a diagnosis, an alert when a condition is detected, and treatment guidance. ' +
      'A result below the confidence threshold is reported as INCONCLUSIVE — never as healthy.',
  })
  @ApiConsumes('multipart/form-data', 'application/json')
  @ApiBody({
    schema: {
      oneOf: [
        {
          type: 'object',
          properties: { image: { type: 'string', format: 'binary' } },
        },
        { $ref: getSchemaPath(CreateScanDto) },
      ],
    },
  })
  @ApiOkResponse({ type: ScanResponseDto })
  async create(
    @UploadedFile() file: Express.Multer.File | undefined,
    @Body() body: CreateScanDto,
  ): Promise<ScanResponseDto> {
    const image = await this.resolveImage(file, body);

    const result = await this.identifyPest.execute({
      bytes: image.bytes,
      mimeType: image.mimeType,
    });

    return ScanResponseDto.from(result.scan, {
      cached: result.fromCache,
      latencyMs: result.latencyMs,
    });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Fetch a previous scan by id' })
  @ApiOkResponse({ type: ScanResponseDto })
  async findOne(@Param('id') id: string): Promise<ScanResponseDto> {
    return ScanResponseDto.from(await this.getScan.execute(id));
  }

  @Get()
  @ApiOperation({ summary: 'List scan history, newest first' })
  @ApiOkResponse({ type: ScanListResponseDto })
  async findAll(@Query() query: ListScansDto): Promise<ScanListResponseDto> {
    const page = await this.listScans.execute({
      limit: query.limit,
      cursor: query.cursor,
    });

    return {
      items: page.items.map((scan) => ScanResponseDto.from(scan)),
      nextCursor: page.nextCursor,
    };
  }

  private async resolveImage(
    file: Express.Multer.File | undefined,
    body: CreateScanDto,
  ) {
    const supplied = [
      file ? 'file' : null,
      body.imageBase64 ? 'imageBase64' : null,
      body.imageUrl ? 'imageUrl' : null,
    ].filter(Boolean);

    if (supplied.length === 0) {
      throw new InvalidInputError(
        'NO_IMAGE_SUPPLIED',
        'Provide an image: a multipart `image` file, or `imageBase64`, or `imageUrl`.',
      );
    }

    if (supplied.length > 1) {
      throw new InvalidInputError(
        'AMBIGUOUS_IMAGE_SOURCE',
        `Provide exactly one image source; received ${supplied.join(' and ')}.`,
      );
    }

    if (file) return this.images.fromBytes(file.buffer);
    if (body.imageBase64) return this.images.fromBase64(body.imageBase64);
    return this.images.fromUrl(body.imageUrl!);
  }
}
