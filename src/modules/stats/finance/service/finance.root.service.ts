import { GetManyFinanceRootQueryDto, T_UpdateUserStats } from '../dto';
import { Injectable } from '@nestjs/common';
import { FinanceRootRepository } from '../repository';

@Injectable()
export class FinanceRootService {
  constructor(private readonly repository: FinanceRootRepository) {}

  async jobUpdateUserStats(data: T_UpdateUserStats) {
    //update logic
  }

  async croneUpdateStats() {
    //crone logic
  }

  async getMany(query: GetManyFinanceRootQueryDto) {

    return {

    }
  }
}