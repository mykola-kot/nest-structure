import { Injectable } from '@nestjs/common';
import { FinanceRepository } from '../repository';
import { GetManyFinanceQueryDto } from '../dto';

@Injectable()
export class FinanceService {
  constructor(private readonly repository: FinanceRepository) {}

  async getMany(query: GetManyFinanceQueryDto) {
    return {};
  }
}