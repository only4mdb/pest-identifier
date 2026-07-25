"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("reflect-metadata");
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const swagger_1 = require("@nestjs/swagger");
const nestjs_pino_1 = require("nestjs-pino");
const app_module_1 = require("./app.module");
const app_config_1 = require("./shared/config/app-config");
const request_context_middleware_1 = require("./shared/context/request-context.middleware");
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule, {
        // Buffer until the pino logger is attached, so startup lines are not lost
        // and are not emitted in a different format from everything else.
        bufferLogs: true,
    });
    // Registered before Nest applies module middleware (which happens during
    // init, triggered by listen), guaranteeing the request context exists before
    // nestjs-pino logs the incoming request.
    app.use(request_context_middleware_1.requestContextMiddleware);
    const config = app.get(app_config_1.APP_CONFIG);
    const logger = app.get(nestjs_pino_1.Logger);
    app.useLogger(logger);
    app.useGlobalInterceptors(new nestjs_pino_1.LoggerErrorInterceptor());
    app.enableVersioning({ type: common_1.VersioningType.URI, defaultVersion: '1' });
    app.setGlobalPrefix('api', { exclude: ['health'] });
    app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        transformOptions: { enableImplicitConversion: false },
    }));
    app.enableShutdownHooks();
    const swagger = new swagger_1.DocumentBuilder()
        .setTitle('Pest Identifier API')
        .setDescription('Identifies pests and diseases from plant photos, raises an alert when a ' +
        'condition is detected, and returns treatment guidance. All advice is ' +
        'general and must be confirmed locally before any pesticide is applied.')
        .setVersion('1.0')
        .build();
    swagger_1.SwaggerModule.setup('docs', app, swagger_1.SwaggerModule.createDocument(app, swagger), { jsonDocumentUrl: 'docs/json' });
    await app.listen(config.http.port, config.http.host);
    logger.log(`Pest Identifier listening on http://${config.http.host}:${config.http.port} ` +
        `(docs at /docs, inference driver "${config.inference.driver}")`, 'Bootstrap');
}
void bootstrap();
//# sourceMappingURL=main.js.map