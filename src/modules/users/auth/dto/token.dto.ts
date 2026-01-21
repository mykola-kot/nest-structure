import { ApiProperty } from '@nestjs/swagger';

export class AuthTokenDto {
  @ApiProperty()
  token: string;

  @ApiProperty()
  expirationDate: Date;
}

export class AuthTokensDto {
  @ApiProperty({ type: AuthTokenDto })
  accessToken: AuthTokenDto;

  @ApiProperty({ type: AuthTokenDto })
  refreshToken: AuthTokenDto;
}