import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../core/prisma';

@Injectable()
export class FinanceRepository {
  constructor(private readonly prisma: PrismaService) {}
}