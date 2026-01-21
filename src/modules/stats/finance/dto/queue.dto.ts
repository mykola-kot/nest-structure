import { Decimal } from '@prisma/client/runtime/library';

export type T_UpdateUserStats = {
  userId: number;
  amount: Decimal;
}