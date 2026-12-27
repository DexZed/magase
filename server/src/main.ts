import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { NestExpressApplication } from '@nestjs/platform-express';
async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    bodyParser: false,
  });
  app.enableCors({
    origin: ["http://localhost:3000", "https://*.vercel.app", "https://*.onrender.com"],
    credentials: true,
  });
  app.enableCors({
    origin: ["http://localhost:3000", "https://*.vercel.app", "https://*.onrender.com"],
    credentials: true,
  });
  app.setGlobalPrefix('api');
  await app.listen(process.env.PORT ?? 3001);
}
await bootstrap();
