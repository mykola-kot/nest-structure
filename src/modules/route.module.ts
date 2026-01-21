import { Module } from '@nestjs/common';
import { AdminsRouteModule } from './admins/admins.route.module';
import { UsersRouteModule } from './users/users.route.module';
import { HomeController } from './home.controller';
import { TerminusModule } from '@nestjs/terminus';
import { FinancesRouteModule } from './finances/finances.route.module';
import { StatsRouteModule } from './stats/stats.route.module';

@Module({
  imports: [
    TerminusModule,
    AdminsRouteModule,
    UsersRouteModule,
    FinancesRouteModule,
    StatsRouteModule,
  ],
  controllers: [HomeController],
})
export class RouteModule {
}
