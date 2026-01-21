import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class OptionalAccessGuard extends AuthGuard(['jwt', 'anonymous']) {
  handleRequest(err: any, user: any, info: any) {
    if (err || info) {
      return null;
    }
    return user;
  }
}
