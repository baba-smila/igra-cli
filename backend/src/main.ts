import { NestFactory } from '@nestjs/core';
import { AppModule } from './module';

declare global {
  const p: any;
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    cors: true,
  });
  await app.listen(8080);
}
bootstrap();
