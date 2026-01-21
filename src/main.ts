import { config } from 'dotenv';

config();

import { RedisStore } from 'connect-redis';
import { createClient } from 'redis';
import { NestExpressApplication } from '@nestjs/platform-express';
import passport from 'passport';
import cookieParser from 'cookie-parser';
import { HttpAdapterHost, NestFactory } from '@nestjs/core';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ValidationPipe } from '@nestjs/common';
import { useContainer } from 'class-validator';
import { WINSTON_MODULE_NEST_PROVIDER } from 'nest-winston';
import session from 'express-session';
import compression from 'compression';
import helmet from 'helmet';

import { AppModule } from './app.module';
import { LockExceptionFilter } from './common/filters';
import { AppConfigService } from './core/config';
import { Logger } from './providers/logger';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    bodyParser: true,
    rawBody: true,
    forceCloseConnections: true,
  });

  const appConfig = app.get(AppConfigService);
  useContainer(app.select(AppModule), { fallbackOnErrors: true });
  app.set('trust proxy', 'loopback');

  const { httpAdapter } = app.get(HttpAdapterHost);
  app.useGlobalFilters(new LockExceptionFilter(httpAdapter));

  app.enableCors({
    origin: appConfig.origins,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  });

  app.useGlobalPipes(
    new ValidationPipe({
      enableDebugMessages: true,
      transform: true,
      whitelist: true,
    }),
  );

  const port = appConfig.get('PORT');
  const SESSION_SECRET = appConfig.get('SESSION_SECRET');

  app.enableShutdownHooks();

  const redisClient = createClient({
    socket: {
      host: appConfig.redis.host,
      port: appConfig.redis.port,
      tls: appConfig.redis.tls ? appConfig.redis.tls : undefined,
    },
    username: appConfig.redis.username,
    password: appConfig.redis.password,
    database: appConfig.redis.db,
  });

  redisClient.on('error', (err) => {
    Logger.error('main', 'Redis Client Error', err);
  });

  await redisClient.connect();

  app.use(cookieParser());
  app.use(
    session({
      store: new RedisStore({
        client: redisClient,
        prefix: 'session:',
      }),
      secret: SESSION_SECRET,
      resave: false,
      saveUninitialized: false,
      proxy: !appConfig.isLocal,
      cookie: {
        httpOnly: true,
        secure: !appConfig.isLocal,
        sameSite: appConfig.isLocal ? 'lax' : 'none',
        domain: appConfig.isLocal ? undefined : `.${appConfig.baseDomain}`,
        maxAge: 1000 * 60 * 10,
      },
    }),
  );

  app.use(passport.initialize());
  app.use(passport.session());

  app.use(compression());
  app.use(helmet());
  app.useLogger(app.get(WINSTON_MODULE_NEST_PROVIDER));

  if (!appConfig.isProduction) {
    const config = new DocumentBuilder()
      .setTitle(appConfig.appName)
      .setVersion('1.0')
      .addBearerAuth(
        {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Access Token',
        },
        'access-token',
      )
      .addApiKey(
        {
          type: 'apiKey',
          name: 'x-refresh-token',
          in: 'header',
          description: 'Refresh Token (only for /auth/refresh and roots/auth/refresh)',
        },
        'refresh-token',
      )
      .addApiKey(
        {
          type: 'apiKey',
          name: 'x-api-key',
          in: 'header',
        },
        'x-api-key',
      )
      .setLicense('Site', appConfig.get('APP_FE_ORIGIN'))
      .setExternalDoc('RooT panel', appConfig.get('APP_FE_ORIGIN_ADMIN'))
      .build();
    const document = SwaggerModule.createDocument(app, config, {
      operationIdFactory: (controllerKey: string, methodKey: string) => {
        return `${controllerKey.replace('Controller', '')}_${methodKey}`;
      },
    });
    SwaggerModule.setup('swagger', app, document, {
      explorer: false,
      jsonDocumentUrl: 'swagger.json',
      swaggerOptions: {
        docExpansion: 'none',
      },
    });
  }

  await app.listen(port, () => {
    Logger.log(
      'bootstrap',
      `API - http://localhost:${port} | SWAGGER - http://localhost:${port}/swagger | Process ID: ${process.pid}`,
    );
  });
}

void bootstrap();
