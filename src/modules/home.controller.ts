import { Controller, Get } from '@nestjs/common';
import {
  DiskHealthIndicator,
  HealthCheck,
  HealthCheckService,
  HttpHealthIndicator,
  MemoryHealthIndicator,
  MicroserviceHealthIndicator,
  PrismaHealthIndicator,
} from '@nestjs/terminus';
import { Transport } from '@nestjs/microservices';
import { PrismaService } from '../core/prisma';
import { ApiTags } from '@nestjs/swagger';
import { SuccessResponse } from '../common/types';
import { AppConfigService } from '../core/config';

@ApiTags('Home')
@Controller()
export class HomeController {
  constructor(
    private readonly health: HealthCheckService,
    private readonly prismaHC: PrismaHealthIndicator,
    private readonly memoryHC: MemoryHealthIndicator,
    private readonly httpHC: HttpHealthIndicator,
    private readonly diskHC: DiskHealthIndicator,
    private readonly prisma: PrismaService,
    private readonly microserviceHS: MicroserviceHealthIndicator,
    private readonly config: AppConfigService,
  ) {}

  @Get()
  getHome(): SuccessResponse {
    return {
      success: true,
    };
  }

  @Get('health')
  @HealthCheck()
  check() {
    return this.health.check([
      () => this.prismaHC.pingCheck('prisma', this.prisma),
      () => this.memoryHC.checkHeap('memory', 500 * 1024 * 1024),
      () => this.httpHC.pingCheck('http', 'https://google.com'),
      () => this.diskHC.checkStorage('storage', { path: '/', thresholdPercent: 0.8 }),
      () =>
        this.microserviceHS.pingCheck('redis', {
          transport: Transport.REDIS,
          options: {
            ...this.config.redis,
            ...(this.config.redis.tls ? { tls: {} } : {}),
          },
        }),
    ]);
  }
}
