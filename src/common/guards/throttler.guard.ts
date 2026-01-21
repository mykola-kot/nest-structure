import { Injectable } from '@nestjs/common';
import { ThrottlerGuard, ThrottlerRequest } from '@nestjs/throttler';
import { Request } from 'express';
import { isIP } from 'net';

@Injectable()
export class ApiThrottlerGuard extends ThrottlerGuard {
  async handleRequest(requestProps: ThrottlerRequest): Promise<boolean> {
    const { context, limit, ttl, throttler, blockDuration, generateKey } = requestProps;

    const client = context.switchToHttp().getRequest<Request>();

    const tracker = this.parseIp(client);

    if (!tracker) {
      return true;
    }

    const key = generateKey(context, tracker, throttler.name || 'noName');

    const { totalHits, timeToExpire, isBlocked, timeToBlockExpire } = await this.storageService.increment(
      key,
      ttl,
      limit,
      blockDuration,
      throttler.name || 'noName',
    );

    if (isBlocked) {
      await this.throwThrottlingException(context, {
        limit,
        ttl,
        key,
        tracker,
        totalHits,
        timeToExpire,
        isBlocked,
        timeToBlockExpire,
      });
    }

    return true;
  }

  private parseIp(req: Request): string | null {
    const ip =
      req.headers?.['cf-connecting-ip']?.toString() ||
      req.headers?.['x-forwarded-for']?.toString()?.split(',')?.[0] ||
      req.ips?.[0] ||
      req.ip;

    if (!ip || !isIP(ip)) {
      return null;
    }

    return ip || null;
  }
}
