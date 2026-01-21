import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';

import { AuthService } from './auth.service';
import { AuthController } from './controller';
import { AuthRepository } from './auth.repository';
import {
  AccessStrategy,
  AnonymousStrategy,
  ApiKeyStrategy,
  RefreshStrategy,
} from './strategy';

@Module({
  imports: [
    PassportModule.register({ session: true }),
    JwtModule.register({}),
  ],
  controllers: [AuthController],
  providers: [
    AccessStrategy,
    RefreshStrategy,
    AuthService,
    AuthRepository,
    AnonymousStrategy,
    ApiKeyStrategy,
  ],
  exports: [AuthService],
})
export class AuthModule {
}
