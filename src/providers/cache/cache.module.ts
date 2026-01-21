import { Module, Global } from '@nestjs/common';
import { CacheModule } from '@nestjs/cache-manager';
import { AppCacheService } from './cache.service';
import { AppConfigService } from '../../core/config';
import { createKeyv, Keyv } from '@keyv/redis';
import { CacheableMemory } from 'cacheable';
import { RedisModule } from '@nestjs-modules/ioredis';
import { cacheDeserialize, cacheSerialize } from './cashe.utils';

@Global()
@Module({
  imports: [
    RedisModule.forRootAsync({
      inject: [AppConfigService],
      useFactory: (config: AppConfigService) => ({
        type: 'single',
        options: {
          host: config.redis.host,
          port: config.redis.port,
          username: config.redis.username,
          password: config.redis.password,
          db: config.redis.db,
          maxRetriesPerRequest: 2,
          connectTimeout: 5000,
          enableAutoPipelining: true,
          retryStrategy(times) {
            return Math.min(times * 200, 2000);
          },
          ...(config.redis.tls ? { tls: {} } : {}),
        },
      }),
    }),
    CacheModule.registerAsync({
      inject: [AppConfigService],
      isGlobal: true,
      useFactory: async (config: AppConfigService) => {
        return {
          stores: [
            new Keyv({
              store: new CacheableMemory({ ttl: config.redisCacheTtl * 1000, lruSize: 5000 }),
            }),
            createKeyv({
              socket: {
                host: config.redis.host,
                port: config.redis.port,
                tls: config.redis.tls || undefined,
              },
              username: config.redis.username,
              password: config.redis.password,
              database: config.redis.db,
              async set(key: string, value: any, options?: any) {
                const serialized = cacheSerialize(value);
                return this.set(key, serialized, options);
              },
              async get(key: string) {
                const raw = await this.get(key);
                if (!raw) return null;

                try {
                  return cacheDeserialize(raw);
                } catch {
                  return raw;
                }
              },
            }),
          ],
        };
      },
    }),
  ],
  providers: [AppCacheService],
  exports: [AppCacheService, CacheModule],
})
export class AppCacheModule {}
