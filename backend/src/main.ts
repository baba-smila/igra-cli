import { NestFactory } from '@nestjs/core';
// import { loadPluginProviders } from './internal/types/plugins.js';

declare global {
  const p: any;
}

async function bootstrap() {
  // loadPluginProviders();

  const { AppModule } = await import('./module.js');

  const app = await NestFactory.create(AppModule, {
    cors: true,
  });
  await app.listen(8080);
}

bootstrap();
