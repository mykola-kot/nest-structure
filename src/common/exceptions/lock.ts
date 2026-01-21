import { HttpException, HttpStatus } from '@nestjs/common';

export class LockException extends HttpException {
  constructor(
    public readonly key: string,
    message: string = 'Resource is busy. Try again later.',
    status: HttpStatus = HttpStatus.TOO_MANY_REQUESTS,
  ) {
    super(message, status);
  }
}
