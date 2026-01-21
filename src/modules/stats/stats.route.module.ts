import { Module } from '@nestjs/common';
import { FinanceRouteModule } from './finance/finance.route.module';

@Module({
  imports: [FinanceRouteModule],
})
export class StatsRouteModule {}
