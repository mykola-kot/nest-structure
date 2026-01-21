import { RootController } from '../../../../common/decorators';
import { FinanceRootService } from '../service';
import { Get, Query } from '@nestjs/common';
import { ApiPaginatedResponse } from '../../../../common/types';
import { GetManyFinanceRootQueryDto, ModelRootDto } from '../dto';
import { PermissionGuardAndApiOperation } from '../../../../common/guards';

@RootController('finances', 'Finances stats')
export class FinanceRootController {
  constructor(private service: FinanceRootService) {
  }

  @Get()
  @PermissionGuardAndApiOperation('finances.view')
  @ApiPaginatedResponse(ModelRootDto)
  getMany(@Query() query: GetManyFinanceRootQueryDto) {
    return this.service.getMany(query);
  }
}
