import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { Injectable } from '@nestjs/common';
import { AppConfigService } from '../../../../core/config';

@Injectable()
export class AccessStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(
    readonly config: AppConfigService,
  ) {
    const secretOrKey = config.get('JWT_SECRET');

    super({
      jwtFromRequest: ExtractJwt.fromExtractors([]),
      ignoreExpiration: false,
      secretOrKey,
      passReqToCallback: true,
    });
  }

  async validate() {
    return true;
  }
}
