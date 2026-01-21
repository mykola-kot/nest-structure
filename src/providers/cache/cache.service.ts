import { Injectable, Inject } from '@nestjs/common';
import { CACHE_MANAGER, Cache } from '@nestjs/cache-manager';
import { InjectRedis } from '@nestjs-modules/ioredis';
import cacheManager, { CacheManagerOptions } from '@type-cacheable/core';
import { useAdapter } from '@type-cacheable/ioredis-adapter';
import Redis from 'ioredis';
import { ApiCode, ApiException } from '../../common/exceptions';
import { cacheDeserialize, cacheSerialize } from './cashe.utils';

@Injectable()
export class AppCacheService {
  constructor(
    @Inject(CACHE_MANAGER) private readonly cache: Cache,
    @InjectRedis() private readonly redis: Redis,
  ) {
    const redisClient = useAdapter(this.redis);

    cacheManager.setOptions(<CacheManagerOptions>{
      excludeContext: false,
      ttlSeconds: 0,
    });

    cacheManager.setClient(redisClient);
  }

  async get<T = any>(key: string): Promise<T> {
    const result = await this.redis.get(key);

    if (!result) {
      return null!;
    }

    return this.deserialize<T>(result);
  }

  async set(key: string, value: any, ttlSeconds?: number): Promise<any> {
    const usableValue = this.serialize(value);
    await this.redis.set(key, usableValue);

    if (ttlSeconds) {
      await this.redis.expire(key, ttlSeconds);
    }
  }

  async del(key: string): Promise<boolean> {
    return this.cache.del(key);
  }

  setpx(key: string, value: any, ttlMilliseconds: number): Promise<any> {
    return this.redis.set(key, this.serialize(value), 'PX', ttlMilliseconds);
  }

  async zrembypredicate(key: string, score: number, predicate: (a: any, b: any) => boolean): Promise<void> {
    const messages = await this.redis.zrangebyscore(key, score, score);
    const message = messages.map((p) => this.deserialize(p)).find(predicate);
    if (message) {
      await this.redis.zrem(key, this.serialize(message));
    }
  }

  async zremrangebyscore(key: string, min: string | number, max: string | number): Promise<void> {
    await this.redis.zremrangebyscore(key, min, max);
  }

  async zrangebyscore<T>(key: string, min: string | number, max: string | number): Promise<T[]> {
    const values = await this.redis.zrangebyscore(key, min, max);
    return values.map((p) => this.deserialize(p));
  }

  async zkeeplast(key: string, count: number = 50): Promise<void> {
    const length = await this.redis.zcard(key);
    if (length > count) {
      const keysToRemove = await this.redis.zrange(key, 0, length - count - 1);
      await this.redis.zrem(key, keysToRemove);
    }
  }

  async zrange(key: string, min: number, max: number) {
    return this.redis.zrange(key, min, max);
  }

  async zrem(key: string, values: any[]): Promise<void> {
    await this.redis.zrem(
      key,
      values.map((p) => this.serialize(p)),
    );
  }

  async zadd(key: string, score: number, value: any): Promise<void> {
    await this.redis.zadd(key, score, this.serialize(value));
  }

  async zcard(key: string): Promise<number> {
    return this.redis.zcard(key);
  }

  async zrevrange<T = any>(key: string, limit: number = 50): Promise<T[]> {
    const values = await this.redis.zrevrange(key, 0, limit - 1);
    return values.map((p) => this.deserialize(p));
  }

  async zscore<T = any>(key: string, member: T): Promise<string | null> {
    const score = await this.redis.zscore(key, this.serialize(member));
    return score;
  }

  async lrange(key: string, start: number, stop: number): Promise<string[]> {
    const values = await this.redis.lrange(key, start, stop);
    return values.map((p) => this.deserialize(p));
  }

  async lpush(key: string, values: any[] | any): Promise<void> {
    const val = Array.isArray(values) ? values.map((p) => this.serialize(p)) : [this.serialize(values)];
    await this.redis.lpush(key, ...val);
  }

  async lpop(key: string): Promise<string | null> {
    const value = await this.redis.lpop(key);
    return value ? this.deserialize(value) : null;
  }

  async ltrim(key: string, start: number, stop: number): Promise<void> {
    await this.redis.ltrim(key, start, stop);
  }

  async sadd(key: string, values: any[] | any): Promise<void> {
    const val = Array.isArray(values) ? values.map((p) => this.serialize(p)) : [this.serialize(values)];
    await this.redis.sadd(key, val);
  }

  async srem(key: string, values: any[] | any): Promise<void> {
    const val = Array.isArray(values) ? values.map((p) => this.serialize(p)) : [this.serialize(values)];
    await this.redis.srem(key, val);
  }

  async smembers(key: string): Promise<string[]> {
    return (await this.redis.smembers(key)).map((p) => this.deserialize(p));
  }

  async setnx(key: string, value: any, ttl?: number): Promise<1> {
    const serialized = this.serialize(value);

    const isSet = ttl
      ? await this.redis.set(key, serialized, 'PX', ttl, 'NX')
      : await this.redis.setnx(key, serialized);

    const isSuccess = ttl ? isSet !== null : isSet === 1;

    if (!isSuccess) {
      throw new ApiException(ApiCode.KEY_EXISTS(key));
    }

    return 1;
  }

  async acquireLock(key: string, ttl: number): Promise<boolean> {
    const isLockAcquired = await this.redis.set(key, 'locked', 'EX', ttl, 'NX');

    return isLockAcquired !== 'OK';
  }

  private serialize(value: unknown): string {
    return cacheSerialize(value);
  }

  private deserialize<T = unknown>(value: string): T {
    return cacheDeserialize(value);
  }
}
