import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../core/prisma';

@Injectable()
export class FinanceRootRepository {
  constructor(private readonly prisma: PrismaService) {}
}
