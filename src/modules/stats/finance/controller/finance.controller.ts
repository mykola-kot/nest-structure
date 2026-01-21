import { AuthAccessController, PublicController } from '../../../../common/decorators';
import { FinanceService } from '../service';
import { GetManyFinanceQueryDto, ModelPublicDto } from '../dto';
import { Get, Query } from '@nestjs/common';
import { ApiPaginatedResponse } from '../../../../common/types';

@AuthAccessController()
@PublicController('finances', 'Finances stats')
export class FinanceController {
  constructor(private service: FinanceService) {}

  @Get()
  // @PermissionGuardAndApiOperation('users.view')
  @ApiPaginatedResponse(ModelPublicDto)
  getMany(@Query() query: GetManyFinanceQueryDto) {
    return this.service.getMany(query);
  }
}
