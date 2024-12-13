import { NestFactory } from '@nestjs/core';
import { loadPluginProviders } from './plugins';

declare global {
  const p: any;
}

async function bootstrap() {
  loadPluginProviders();

  const { AppModule } = await import('./module');

  const app = await NestFactory.create(AppModule, {
    cors: true,
  });
  await app.listen(8080);
}

bootstrap();
