import { applyDecorators } from '@nestjs/common';
import { Request } from 'express';
import { ApiExtraModels, ApiOkResponse, ApiProperty, ApiPropertyOptional, getSchemaPath } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsISO8601, IsOptional, Max, Min } from 'class-validator';

export class QueryPaginatedDto {
  @ApiProperty({ required: false, default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page: number = 1;

  @ApiProperty({ required: false, default: 20, minimum: 1, maximum: 100 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  take: number = 20;

  get skip(): number {
    return (this.page - 1) * this.take;
  }

  static getSkip(page: number, take: number): number {
    return (page - 1) * take;
  }
}

export class QueryPaginatedWithIsoDateRangeDto extends QueryPaginatedDto {
  @ApiPropertyOptional({ example: '2025-01-01T00:00:00.000Z' })
  @IsOptional()
  @IsISO8601({ strictSeparator: true, strict: true }, { message: 'startDate must be a valid ISO8601 date string' })
  startDate?: string;

  @ApiPropertyOptional({ example: '2025-01-01T00:00:00.000Z' })
  @IsOptional()
  @IsISO8601({ strictSeparator: true, strict: true }, { message: 'startDate must be a valid ISO8601 date string' })
  endDate?: string;
}

export class IsoDateRangeOptionalQueryDto {
  @ApiPropertyOptional({ example: '2025-01-01T00:00:00.000Z' })
  @IsISO8601({ strictSeparator: true, strict: true }, { message: 'startDate must be a valid ISO8601 date string' })
  @IsOptional()
  startDate?: string;

  @ApiPropertyOptional({ example: '2025-12-31T23:59:59.999Z' })
  @IsISO8601({ strictSeparator: true, strict: true }, { message: 'endDate must be a valid ISO8601 date string' })
  @IsOptional()
  endDate?: string;
}

export class PaginatedDto<T> {
  constructor(data: T[], total: number, take: number, page: number) {
    this.total = total;
    this.data = data;
    this.take = take;
    this.page = page;
    this.totalPages = Math.ceil(total / take);
  }

  total: number;
  data: T[];
  take: number;
  page: number;
  totalPages: number;
}

export const ApiPaginatedResponse = <TModel extends Function>(model: TModel) => {
  return applyDecorators(
    ApiExtraModels(model),
    ApiOkResponse({
      schema: {
        allOf: [
          {
            properties: {
              data: {
                type: 'array',
                items: { $ref: getSchemaPath(model) },
              },
              total: { type: 'number' },
              take: { type: 'number' },
              page: { type: 'number' },
              totalPages: { type: 'number' },
            },
          },
        ],
      },
    }),
  );
};

export class SuccessResponse {
  @ApiProperty()
  success!: boolean;

  @ApiProperty()
  @IsOptional()
  message?: string;
}

export type T_RequestUserAgent = {
  browser: string;
  os: string;
  device: string;
  deviceType: string;
  source: string;
};

export type T_RequestMeta = {
  ip: string;
  isLocalhost: boolean;
  userAgent: T_RequestUserAgent;
};

export type T_RequestAdminExt = Request & {
  // user: T_RequestAdmin;
  meta: T_RequestMeta;
};

export type T_RequestUserExt = Request & {
  // user: T_RequestUser;
  meta: T_RequestMeta;
};

export type T_RequestOptUserExt = Request & {
  // user?: T_RequestUser;
  meta: T_RequestMeta;
};
