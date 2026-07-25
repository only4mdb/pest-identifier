import 'reflect-metadata';

import { ValidationPipe, VersioningType } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { Logger, LoggerErrorInterceptor } from 'nestjs-pino';

import { AppModule } from './app.module';
import { APP_CONFIG, type AppConfig } from './shared/config/app-config';
import { requestContextMiddleware } from './shared/context/request-context.middleware';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule, {
    // Buffer until the pino logger is attached, so startup lines are not lost
    // and are not emitted in a different format from everything else.
    bufferLogs: true,
  });

  // Registered before Nest applies module middleware (which happens during
  // init, triggered by listen), guaranteeing the request context exists before
  // nestjs-pino logs the incoming request.
  app.use(requestContextMiddleware);

  const config = app.get<AppConfig>(APP_CONFIG);
  const logger = app.get(Logger);

  app.useLogger(logger);
  app.useGlobalInterceptors(new LoggerErrorInterceptor());

  app.enableVersioning({ type: VersioningType.URI, defaultVersion: '1' });
  app.setGlobalPrefix('api', { exclude: ['health'] });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: false },
    }),
  );

  app.enableShutdownHooks();

  const swagger = new DocumentBuilder()
    .setTitle('Pest Identifier API')
    .setDescription(
      'Identifies pests and diseases from plant photos, raises an alert when a ' +
        'condition is detected, and returns treatment guidance. All advice is ' +
        'general and must be confirmed locally before any pesticide is applied.',
    )
    .setVersion('1.0')
    .build();

  SwaggerModule.setup(
    'docs',
    app,
    SwaggerModule.createDocument(app, swagger),
    { jsonDocumentUrl: 'docs/json' },
  );

  await app.listen(config.http.port, config.http.host);

  logger.log(
    `Pest Identifier listening on http://${config.http.host}:${config.http.port} ` +
      `(docs at /docs, inference driver "${config.inference.driver}")`,
    'Bootstrap',
  );
}

void bootstrap();
