import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ApiExceptionFilter } from './http/api-exception.filter.js';
import { requestIdMiddleware } from './http/request-id.js';
import { assertHostedPilotEnvironment } from './hosting/pilot-environment.js';
import type { AppModule } from './app.module.js';
import type { PilotHttpModule } from './hosting/pilot-http.module.js';

const hostedPilot = process.env.VERCEL === '1' || process.env.RENDER === 'true';

async function bootstrap(): Promise<void> {
  let rootModule:
    | typeof AppModule
    | typeof PilotHttpModule;

  if (hostedPilot) {
    assertHostedPilotEnvironment();
    ({ PilotHttpModule: rootModule } = await import('./hosting/pilot-http.module.js'));
  } else {
    ({ AppModule: rootModule } = await import('./app.module.js'));
  }

  const app = await NestFactory.create(rootModule, { bufferLogs: true });
  app.setGlobalPrefix('api/v1');
  app.enableShutdownHooks();
  app.use(requestIdMiddleware);
  app.use((_request: unknown, response: { setHeader(name: string, value: string): void }, next: () => void) => {
    response.setHeader('X-Content-Type-Options', 'nosniff');
    response.setHeader('X-Frame-Options', 'DENY');
    response.setHeader('Referrer-Policy', 'no-referrer');
    response.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
    if (hostedPilot) response.setHeader('Cache-Control', 'no-store');
    next();
  });
  app.useGlobalFilters(new ApiExceptionFilter());
  app.enableCors({
    origin: (process.env.APP_ORIGIN ?? 'http://localhost:3000')
      .split(',')
      .map((origin) => origin.trim())
      .filter(Boolean),
    credentials: true
  });

  const openApiConfig = new DocumentBuilder()
    .setTitle('DevLeague API')
    .setDescription('Contrato HTTP da alpha fechada V0.1.')
    .setVersion('0.1.0')
    .addBearerAuth()
    .build();
  const openApi = SwaggerModule.createDocument(app, openApiConfig);
  SwaggerModule.setup('api/docs', app, openApi, {
    jsonDocumentUrl: 'api/docs-json'
  });

  const port = Number.parseInt(process.env.PORT ?? '3001', 10);
  await app.listen(Number.isNaN(port) ? 3001 : port, '0.0.0.0');
}

void bootstrap();
