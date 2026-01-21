import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-custom';

export class ApiKeyStrategy extends PassportStrategy(Strategy, 'api-key') {
  async validate() {
    return true;
  }
}
