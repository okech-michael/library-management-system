import "reflect-metadata";
import { ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  const apiGlobalPrefix = process.env.API_GLOBAL_PREFIX
    ?.trim()
    .replace(/^\/+|\/+$/g, "");
  if (apiGlobalPrefix) {
    app.setGlobalPrefix(apiGlobalPrefix);
  }
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  const corsOrigins = process.env.CORS_ORIGINS
    ?.split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
  if (corsOrigins?.length) {
    app.enableCors({ origin: corsOrigins });
  } else {
    app.enableCors();
  }
  await app.listen(Number(process.env.PORT ?? 3000));
}

void bootstrap();
