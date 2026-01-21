import { Get, HttpCode, Post, Put, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { AuthAccessAction, PublicController } from '../../../../common/decorators';
import { RefreshGuard } from '../../../../common/guards';
import { SuccessResponse } from '../../../../common/types';
import { AuthService } from '../auth.service';
import { AuthTokensDto } from '../dto';

@PublicController('auth', 'Auth')
export class AuthController {
  constructor(private service: AuthService) {}

  @Post('sign-up')
  // @ThrottleRecaptcha()
  @HttpCode(200)
  @ApiResponse({ type: AuthTokensDto, status: 200 })
  async signUp(): Promise<AuthTokensDto> {
    return this.service.signUp();
  }

  @Post('sign-in')
  @HttpCode(200)
  @ApiResponse({ type: AuthTokensDto, status: 200 })
  async login(): Promise<AuthTokensDto> {
    return this.service.signIn();
  }

  @ApiBearerAuth('refresh-token')
  @Post('refresh')
  @Throttle({ default: { limit: 5, ttl: 10000 } })
  @UseGuards(RefreshGuard)
  @HttpCode(200)
  @ApiResponse({ type: AuthTokensDto, status: 200 })
  async refresh(): Promise<AuthTokensDto> {
    return this.service.refresh();
  }

  @Post('sign-out')
  @AuthAccessAction()
  @ApiResponse({ type: SuccessResponse })
  async logout(): Promise<SuccessResponse> {
    return this.service.signOut();
  }

  @Get('verify-email')
  @ApiResponse({ type: SuccessResponse })
  async verifyEmail(): Promise<SuccessResponse> {
    return this.service.verifyUserEmail();
  }

  @Put('confirm-password-reset')
  @ApiResponse({ type: SuccessResponse })
  async resetUserPassword(): Promise<SuccessResponse> {
    return this.service.resetUserPassword();
  }

  @Post('forgot-password')
  // @ThrottleRecaptcha()
  @ApiResponse({ type: SuccessResponse })
  async sentForgotPasswordEmail(): Promise<SuccessResponse> {
    return this.service.resendPasswordResetEmail();
  }
}
