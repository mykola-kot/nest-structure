import { Global, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { HttpModule } from '@nestjs/axios';
import { AppConfigService, validate } from './config';
import { PrismaService } from './prisma';
import { AppCacheModule } from '../providers/cache';
import { MurLockModule, MurLockModuleOptions } from 'murlock';

@Global()
@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, cache: true, validate }),
    MurLockModule.forRootAsync({
      imports: [ConfigModule],
      inject: [AppConfigService],
      useFactory: async (config: AppConfigService): Promise<MurLockModuleOptions> => {
        return {
          wait: 1000,
          maxAttempts: 3,
          blocking: false,
          logLevel: 'log',
          lockKeyPrefix: 'custom',
          ignoreUnlockFail: false,
          failFastOnRedisError: false,
          redisOptions: {
            url: config.redisUrl,
          },
        };
      },
    }),
    HttpModule,
    AppCacheModule,
  ],
  providers: [AppConfigService, PrismaService],
  exports: [AppConfigService, PrismaService],
})
export class CoreModule {}
