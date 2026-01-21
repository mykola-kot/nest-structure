import { ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class RefreshGuard extends AuthGuard('refresh') {
  handleRequest(err: any, user: any, info: any, context: ExecutionContext, status: any) {
    if (!user) {
      throw new UnauthorizedException();
    }

    return super.handleRequest(err, user, info, context, status);
  }
}
