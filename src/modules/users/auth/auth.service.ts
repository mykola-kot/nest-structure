import { Injectable } from '@nestjs/common';

import { AuthTokensDto } from './dto';

@Injectable()
export class AuthService {
  async signUp(): Promise<AuthTokensDto> {
    return {
      accessToken: {
        token: '',
        expirationDate: new Date(),
      },
      refreshToken: {
        token: '',
        expirationDate: new Date(),
      },
    };
  }

  async signIn(): Promise<AuthTokensDto> {
    return {
      accessToken: {
        token: '',
        expirationDate: new Date(),
      },
      refreshToken: {
        token: '',
        expirationDate: new Date(),
      },
    };
  }

  async refresh(): Promise<AuthTokensDto> {
    return {
      accessToken: {
        token: '',
        expirationDate: new Date(),
      },
      refreshToken: {
        token: '',
        expirationDate: new Date(),
      },
    };
  }

  async signOut() {
    return {
      success: true,
    };
  }

  async verifyUserEmail() {
    return {
      success: true,
    };
  }

  async resetUserPassword() {
    return {
      success: true,
    };
  }

  async resendPasswordResetEmail() {
    return {
      success: true,
    };
  }
}