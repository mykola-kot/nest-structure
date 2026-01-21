import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';

import { PrismaClient } from 'prisma/.generated/client';
import { LogOptions } from 'prisma/.generated/internal/class';
import { PrismaClientOptions } from 'prisma/.generated/internal/prismaNamespace';
import { AppConfigService } from '../config';

@Injectable()
export class PrismaService
  extends PrismaClient<PrismaClientOptions, LogOptions<PrismaClientOptions>>
  implements OnModuleDestroy, OnModuleInit
{
  constructor(configService: AppConfigService) {
    super({
      adapter: new PrismaPg({
        min: 15,
        max: 15,
        idle_in_transaction_session_timeout: 60 * 1000,
        connectionString: configService.get('DATABASE_URL'),
        ssl: configService.isProduction ? { rejectUnauthorized: false } : undefined,
        options: '-c random_page_cost=1.1 -c seq_page_cost=1.0 -c work_mem=64MB -c temp_buffers=16MB',
      }),
      // log: configService.isProduction ? ['warn', 'error'] : ['info', 'warn', 'error', 'query'],
      omit: { user: { password: true } },
      transactionOptions: { maxWait: 2_000, timeout: 10_000 },
    });

    return this;
  }

  async onModuleInit() {
    await this.$connect();
  }

  public async onModuleDestroy() {
    await super.$disconnect();
  }
}
