import { Module } from '@nestjs/common';
import { FinanceController, FinanceRootController } from './controller';
import { FinanceRepository, FinanceRootRepository } from './repository';
import { FinanceRootService, FinanceService } from './service';
import { FinanceProcessor, FinanceProducer } from './queue';
import { BullModule } from '@nestjs/bullmq';
import { FINANCE_QUEUE } from './finance.const';

@Module({
  imports: [
    BullModule.registerQueue({
      name: FINANCE_QUEUE,
    }),
  ],
  controllers: [FinanceController, FinanceRootController],
  providers: [
    FinanceRepository,
    FinanceRootRepository,
    FinanceRootService,
    FinanceService,
    FinanceProcessor,
    FinanceProducer,
  ],
  exports: [FinanceRootService, FinanceService, FinanceProducer],
})
export class FinanceRouteModule {}
