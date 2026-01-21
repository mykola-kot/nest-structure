import { IsInt, IsNumber, IsOptional, IsString, IsUrl, validateSync } from 'class-validator';
import { plainToInstance } from 'class-transformer';
import { IsBooleanLike } from '../../common/validatiors';

export class EnvironmentDto {
  @IsString()
  APP_BE_ORIGIN!: string;

  @IsString()
  APP_FE_ORIGIN!: string;

  @IsString()
  APP_FE_ORIGIN_ADMIN!: string;

  @IsString()
  APP_NAME!: string;

  @IsString()
  NODE_ENV!: string;

  @IsOptional()
  @IsInt()
  PORT: number = 4000;

  @IsOptional()
  @IsString()
  SESSION_SECRET: string = '0727856789ABjjnjkmnknkbbvuMNOPQRSTUVWXYZabcdkmknkbj';

  @IsString()
  JWT_SECRET!: string;

  @IsString()
  JWT_REFRESH_SECRET!: string;

  @IsString()
  JWT_EXPIRES_IN!: string;

  @IsString()
  DATABASE_URL!: string;

  @IsString()
  REDIS_URL!: string;

  @IsInt()
  @IsOptional()
  REDIS_CACHE_TTL: number = 3600; // seconds

  @IsOptional()
  @IsString()
  OTHER_ORIGINS?: string;

  @IsString()
  GOOGLE_BUCKET_NAME!: string;

  @IsOptional()
  @IsBooleanLike()
  THROTTLER_DISABLE: boolean = false;

  @IsNumber()
  @IsOptional()
  THROTTLER_RATE_LIMIT_TTL: number = 100;

  @IsNumber()
  @IsOptional()
  THROTTLER_RATE_LIMIT: number = 500;

  @IsOptional()
  @IsString()
  @IsUrl({ require_tld: !(process.env.NODE_ENV === 'local' || process.env.NODE_ENV === 'development') })
  IMG_DOMAIN: string;
}

export const validate = (config: Record<string, unknown>): EnvironmentDto => {
  const validatedConfig = plainToInstance(EnvironmentDto, config, {
    enableImplicitConversion: true,
  });
  const errors = validateSync(validatedConfig, {
    whitelist: true,
    forbidUnknownValues: true,
    validationError: {
      target: false,
    },
  });

  if (errors.length > 0) {
    throw new Error(String(errors));
  }

  return validatedConfig;
};
