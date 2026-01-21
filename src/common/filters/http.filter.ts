import { ArgumentsHost, Catch } from '@nestjs/common';
import { BaseExceptionFilter } from '@nestjs/core';
import { ApiCode, ApiException, LockException } from '../exceptions';

@Catch(LockException)
export class LockExceptionFilter extends BaseExceptionFilter {
  catch(_exception: Error, host: ArgumentsHost) {
    super.catch(new ApiException(ApiCode.SYSTEM_RATE_LIMIT, 'Too many requests'), host);
  }
}
