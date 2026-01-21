import { Request } from 'express';
import { ClsModule } from 'nestjs-cls';
import { APP_GUARD } from '@nestjs/core';
import { randomUUID } from 'node:crypto';
import { BullModule } from '@nestjs/bullmq';
import { ScheduleModule } from '@nestjs/schedule';
import { ExecutionContext, Module } from '@nestjs/common';
import { seconds, ThrottlerModule } from '@nestjs/throttler';
import { ThrottlerStorageRedisService } from '@nest-lab/throttler-storage-redis';

import { CoreModule } from './core/core.module';
import { AppConfigService } from './core/config';
import { RouteModule } from './modules/route.module';
import { MulterModule } from '@nestjs/platform-express';
import multer from 'multer';
import { LoggerModule } from './providers/logger';
import { ApiThrottlerGuard } from './common/guards';
import { isDevelopment, isLocal, isProduction, isStaging } from './common/utils';

@Module({
  imports: [
    CoreModule,
    LoggerModule.forRoot({
      injectRequestContext: {
        enabled: true,
        http: {
          metaMapFn: (req: any) => ({
            userId: req?.user?.id,
            username: req?.user?.username,
          }),
          middlewareSetup: (cls, req) => {
            cls.set('ip', req.ip);
          },
        },
      },
      winston: {
        serviceName: 'Nest Structure API',
        extendedMeta: !isLocal,
        timestamp: isLocal || isDevelopment,
        colors: !(isProduction || isStaging),
        level: !isProduction ? 'debug' : 'info',
        logFormat: isProduction || isStaging ? 'gcp' : 'console',
      },
    }),
    ThrottlerModule.forRootAsync({
      imports: [CoreModule],
      inject: [AppConfigService],
      useFactory: (config: AppConfigService) => ({
        skipIf: () => config.throttlerDisable,
        throttlers: [
          {
            ttl: seconds(config.throttlerRateLimitTtl),
            limit: config.throttlerRateLimit,
          },
        ],
        storage: new ThrottlerStorageRedisService({
          host: config.redis.host,
          port: config.redis.port,
          username: config.redis.username,
          password: config.redis.password,
          db: config.redis.db,
          ...(config.redis.tls ? { tls: {} } : {}),
          keyPrefix: 'rate-limit:',
        }),
      }),
    }),
    ClsModule.forRoot({
      global: true,
      guard: {
        mount: true,
        generateId: true,
        idGenerator: (context: ExecutionContext) =>
          context.switchToHttp()?.getRequest()?.headers['x-request-id']?.toString() ?? randomUUID(),
      },
      middleware: {
        mount: true,
        generateId: true,
        idGenerator: (req: Request) => req.headers['x-request-id']?.toString() ?? randomUUID(),
      },
    }),
    BullModule.forRootAsync({
      inject: [AppConfigService],
      useFactory: (config: AppConfigService) => ({
        connection: {
          ...config.redis,
          ...(config.redis.tls ? { tls: {} } : {}),
          autoResubscribe: true,
        },
      }),
    }),
    RouteModule,
    ScheduleModule.forRoot(),
    MulterModule.register({
      storage: multer.memoryStorage(),
      limits: { fileSize: 10 * 1024 * 1024 },
    }),
  ],
  providers: [{ provide: APP_GUARD, useClass: ApiThrottlerGuard }],
  exports: [MulterModule],
})
export class AppModule {}
