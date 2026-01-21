import dotenv from 'dotenv';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { VALIDATED_ENV_PROPNAME } from '@nestjs/config/dist/config.constants';
import path from 'path';
import fs from 'fs';

import { EnvironmentDto, validate } from './config.validate';
import { Logger } from '../../providers/logger';

@Injectable()
export class AppConfigService extends ConfigService<EnvironmentDto, true> {
  private static instance: AppConfigService;

  static getInstance() {
    if (!AppConfigService.instance) {
      const envPath = path.resolve(process.cwd(), '.env');
      let config;

      if (fs.existsSync(envPath)) {
        const envData = fs.readFileSync(envPath);
        config = dotenv.parse(envData);
      }

      AppConfigService.instance = new AppConfigService({
        [VALIDATED_ENV_PROPNAME]: validate({ ...config, ...process.env }),
      });
    }

    return AppConfigService.instance;
  }

  get<T extends keyof EnvironmentDto>(property: T): EnvironmentDto[T] {
    return super.get(property, { infer: true });
  }

  get appName(): string {
    return this.get('APP_NAME');
  }

  get isLocal(): boolean {
    return this.get('NODE_ENV') === 'local';
  }

  get isDevelopment(): boolean {
    return this.get('NODE_ENV') === 'development';
  }

  get isStaging(): boolean {
    return this.get('NODE_ENV') === 'staging';
  }

  get baseDomain(): string {
    return new URL(this.get('APP_BE_ORIGIN')).origin;
  }

  get isProduction(): boolean {
    return !this.isLocal && !this.isDevelopment && !this.isStaging;
  }

  get origins() {
    const origins = [];

    if (!this.isProduction) {
      origins.push(/^http(s)?:\/\/localhost(:\d+)?$/);
      origins.push(/^http(s)?:\/\/127.0.0.1(:\d+)?$/);
    }

    if (this.get('OTHER_ORIGINS')) {
      const otherUrls =
        this.get('OTHER_ORIGINS')
          ?.trim()
          .split(',')
          .filter((u) => u) || [];

      for (const otherUrl of otherUrls) {
        try {
          const origin = new URL(otherUrl).origin;
          if (origin) origins.push(origin);
        } catch (e) {
          Logger.error(AppConfigService, 'Error OTHER_ORIGIN', e);
        }
      }
    }

    if (this.get('APP_BE_ORIGIN')) {
      origins.push(new URL(this.get('APP_BE_ORIGIN')).origin);
    }

    if (this.get('APP_FE_ORIGIN')) {
      origins.push(new URL(this.get('APP_FE_ORIGIN')).origin);
    }

    if (this.get('APP_FE_ORIGIN_ADMIN')) {
      origins.push(new URL(this.get('APP_FE_ORIGIN_ADMIN')).origin);
    }

    return origins;
  }

  get redis() {
    const url = new URL(this.get('REDIS_URL'));

    const dbIndex = url.pathname.slice(1);
    return {
      port: url.port ? parseInt(url.port, 10) : 6379,
      host: url.hostname,
      password: url.password || undefined,
      username: url.username || undefined,
      db: dbIndex ? parseInt(dbIndex, 10) : 0,
      tls: url.protocol === 'rediss:',
    };
  }

  get redisUrl() {
    return this.get('REDIS_URL');
  }

  get redisCacheTtl() {
    return this.get('REDIS_CACHE_TTL');
  }

  get throttlerDisable(): boolean {
    return this.get('THROTTLER_DISABLE');
  }

  get throttlerRateLimit() {
    return this.get('THROTTLER_RATE_LIMIT');
  }

  get throttlerRateLimitTtl() {
    return this.get('THROTTLER_RATE_LIMIT_TTL');
  }
}
